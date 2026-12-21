"use client";

import { useLocale, usePublicText } from "@/lib/i18n/context";
import { Plus } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { StatusTime } from "@/components/health-indicator";
import { commentApi, CommentRequestError } from "@/lib/comment-client";
import { commentBodyLimit, commentNameLimit, type CommentChallenge, type CommentPage, type PublicComment } from "@/lib/comment-types";

export function SiteComments({ slug }: { slug: string }) {
  const t = usePublicText();
  const endpoint = `/api/v1/sites/${encodeURIComponent(slug)}/comments`;
  const [comments, setComments] = useState<CommentPage<PublicComment> | null>(null);
  const [listError, setListError] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    void commentApi<CommentPage<PublicComment>>(endpoint, { signal: controller.signal }).then(
      setComments, () => { if (!controller.signal.aborted) setListError(true); },
    );
    return () => controller.abort();
  }, [endpoint]);

  async function loadComments(cursor?: string) {
    setLoadingMore(true);
    setListError(false);
    try {
      const data = await commentApi<CommentPage<PublicComment>>(cursor ? `${endpoint}?cursor=${encodeURIComponent(cursor)}` : endpoint);
      setComments((current) => ({ items: cursor ? [...(current?.items ?? []), ...data.items] : data.items, nextCursor: data.nextCursor }));
    } catch {
      setListError(true);
    } finally {
      setLoadingMore(false);
    }
  }

  return (
    <section className="site-comments" aria-labelledby="site-comments-heading">
      <h2 id="site-comments-heading">{t("留言")}</h2>
      <VisitorForm endpoint={endpoint} />
      {comments?.items.length ? <ul className="comment-list" aria-label={t("已公开留言")}>
        {comments.items.map((item) => <li key={item.id}>
          <div className="comment-byline"><strong>{item.name}</strong><StatusTime value={item.publishedAt} /></div>
          <p className="comment-text">{item.body}</p>
        </li>)}
      </ul> : comments && !listError ? <p className="comment-empty">{t("还没有公开留言。")}</p> : null}
      {!comments && !listError && <p className="comment-empty" role="status">{t("正在加载留言…")}</p>}
      {listError && <p className="comment-error" role="alert">{t("留言加载失败。")}</p>}
      {(listError || comments?.nextCursor) && <button className="comment-secondary" type="button" disabled={loadingMore} onClick={() => void loadComments(comments?.nextCursor ?? undefined)}>
        {t(loadingMore ? "加载中…" : listError ? "重试" : "查看更多留言")}
      </button>}
    </section>
  );
}

export function VisitorForm({ endpoint, suggestion = false }: { endpoint: string; suggestion?: boolean }) {
  const locale = useLocale();
  const t = usePublicText();
  const [challenge, setChallenge] = useState<CommentChallenge | null>(null);
  const [loadingChallenge, setLoadingChallenge] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [challengeError, setChallengeError] = useState("");
  const submitLock = useRef(false);
  const challengeLock = useRef(false);
  const [rows, setRows] = useState([0]);
  const nextRow = useRef(1);
  const pendingFocus = useRef<number | null>(null);
  const answerField = useRef<HTMLInputElement>(null);

  async function loadChallenge() {
    if (challengeLock.current) return;
    challengeLock.current = true;
    setLoadingChallenge(true);
    setChallenge(null);
    setChallengeError("");
    if (answerField.current) answerField.current.value = "";
    try {
      setChallenge(await commentApi<CommentChallenge>(`${endpoint}/challenge`));
    } catch (reason) {
      const code = reason instanceof CommentRequestError ? reason.code : "";
      setChallengeError(t(code === "SITE_NOT_FOUND" ? "没有找到这个网站" : code === "CHALLENGE_RATE_LIMIT"
        ? "验证码请求过于频繁，请稍后再试" : "验证码加载失败，请重试"));
    } finally {
      setLoadingChallenge(false);
      challengeLock.current = false;
    }
  }

  function prepareChallenge() {
    if (!challenge && !challengeError) void loadChallenge();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitLock.current || !challenge) return;
    const form = event.currentTarget;
    const fields = new FormData(form);
    const name = String(fields.get("name") ?? "").trim();
    const body = String(fields.get("body") ?? "").trim();
    setNotice("");
    const names = fields.getAll("name");
    const reasons = fields.getAll("body");
    const items = fields.getAll("url").map((url, i) => ({ url, name: String(names[i]).trim(), body: String(reasons[i]).trim() }));
    if (!name || !body || items.some(item => !item.name || !item.body)) {
      setError(t(suggestion ? "请填写完整的投稿信息" : "请填写名字和留言正文"));
      return;
    }
    submitLock.current = true;
    setSubmitting(true);
    setError("");
    try {
      const result = await commentApi<{ accepted: number; skipped: number }>(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(suggestion ? { items } : { name, body }), contactWebsite: fields.get("contactWebsite"),
          challengeToken: challenge.token, challengeAnswer: fields.get("challengeAnswer"),
        }),
      });
      form.reset();
      setChallenge(null);
      if (suggestion) {
        setRows([0]);
        setNotice(t("已收到 {n} 个网站，感谢你的推荐！").replace("{n}", String(result.accepted)) +
          (result.skipped ? " " + t("已跳过 {n} 个重复网址。").replace("{n}", String(result.skipped)) : ""));
      } else setNotice(t("留言已提交，审核通过后会在这里显示"));
    } catch (reason) {
      if (suggestion) {
        const code = reason instanceof CommentRequestError ? reason.code : "";
        if (reason instanceof CommentRequestError && reason.retryAfter) {
          setError(t("提交过于频繁，请在 {n} 秒后重试").replace("{n}", String(reason.retryAfter)));
        } else {
          setError(t(code === "INVALID_CHALLENGE" ? "验证失败或已过期，请换一张验证码" :
            code === "DUPLICATE_SUGGESTION" ? "该网址正在审核中，请勿重复投稿" :
            code === "COMMENT_TOO_LARGE" ? "内容过长，请分批提交" :
            code === "VALIDATION_ERROR" ? "请检查网址和投稿信息" : "投稿失败，请稍后再试"));
          if (code !== "VALIDATION_ERROR") void loadChallenge();
        }
      } else if (reason instanceof CommentRequestError) {
        const minutes = reason.code === "COMMENT_RATE_LIMIT" && reason.retryAfter ? Math.ceil(reason.retryAfter / 60) : null;
        const messages: Record<string, string> = {
          INVALID_CHALLENGE: "验证失败或已过期，请换一张验证码",
          DUPLICATE_COMMENT: "你已提交过相同留言",
          VALIDATION_ERROR: "请检查留言内容和验证码",
          COMMENT_TOO_LARGE: "请检查留言内容和验证码",
          SITE_NOT_FOUND: "没有找到这个网站",
        };
        setError(minutes ? (locale === "en" ? `You can post 3 comments per hour. Try again in about ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`
          : locale === "zh-Hant" ? `每小時最多留言 3 次，請約 ${minutes} 分鐘後重試` : `每小时最多留言 3 次，请约 ${minutes} 分钟后重试`)
          : t(messages[reason.code] ?? "留言提交失败，请稍后再试"));
        if (["INVALID_CHALLENGE", "DUPLICATE_COMMENT"].includes(reason.code)) void loadChallenge();
      } else setError(t("留言提交失败，请稍后再试"));
    } finally {
      setSubmitting(false);
      submitLock.current = false;
    }
  }

  return (
      <form className="comment-form" onSubmit={submit}>
        {suggestion ? <>
          {rows.map((id, index) => <fieldset className="suggest-resource" key={id} disabled={submitting}>
            <legend>{t("网站 {n}").replace("{n}", String(index + 1))}</legend>
            {rows.length > 1 && <button type="button" className="comment-secondary remove-site"
              aria-label={`${t("移除")} ${index + 1}`} onClick={() => setRows(rows.filter(row => row !== id))}>{t("移除")}</button>}
            <label>{t("资源名称")}<input name="name" maxLength={80} required onFocus={prepareChallenge} ref={(field) => {
              if (field && pendingFocus.current === id) {
                pendingFocus.current = null;
                field.focus();
              }
            }} /></label>
            <label>{t("官网地址")}<input type="url" name="url" placeholder="https://" autoCapitalize="none" maxLength={1024} required onFocus={prepareChallenge} /></label>
            <label className="suggest-reason">{t("推荐理由")}<textarea placeholder={t("这个资源适合谁？有什么值得推荐的地方？")} name="body" maxLength={commentBodyLimit} rows={3} required onFocus={prepareChallenge} /></label>
          </fieldset>)}
          <button type="button" className="comment-secondary add-site" disabled={submitting} onClick={() => {
            const id = nextRow.current++;
            pendingFocus.current = id;
            setRows((current) => [...current, id]);
            setNotice("");
          }}><Plus size={17} aria-hidden="true" />{t("再添加一个网站")}</button>
        </> : <>
          <label>{t("名字")}<input name="name" autoComplete="nickname" maxLength={commentNameLimit} required onFocus={prepareChallenge} /></label>
          <label>{t("留言正文")}<textarea name="body" maxLength={commentBodyLimit} rows={3} required onFocus={prepareChallenge} /></label>
        </>}
        <div hidden aria-hidden="true"><input name="contactWebsite" autoComplete="off" tabIndex={-1} /></div>
        <div className="comment-captcha">
          <label>{t("人机验证")}<input ref={answerField} name="challengeAnswer" inputMode="numeric" autoComplete="off" pattern="[0-9]{6}" maxLength={6} placeholder={t("请输入图中 6 位数字")} required disabled={!challenge} /></label>
          {challenge && <Image src={challenge.image} alt={t("六位数字验证码")} width={180} height={54} unoptimized />}
          <button className="comment-secondary" type="button" disabled={loadingChallenge || submitting} onClick={() => void loadChallenge()}>
            {t(loadingChallenge ? "加载验证码…" : challenge ? "换一张" : "获取验证码")}
          </button>
        </div>
        {challengeError && <p role="alert" className="comment-error">{challengeError}</p>}
        <button type="submit" className="primary-button" disabled={submitting || !challenge || loadingChallenge}>{t(submitting ? "正在提交…" : suggestion ? "提交投稿" : "提交留言")}</button>
        {notice && <p role="status" className="comment-notice">{notice}</p>}
        {error && <p role="alert" className="comment-error">{error}</p>}
      </form>
  );
}
