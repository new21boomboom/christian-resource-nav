"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { StatusTime } from "@/components/health-indicator";
import { commentApi, CommentRequestError } from "@/lib/comment-client";
import { commentBodyLimit, commentNameLimit, type CommentChallenge, type CommentPage, type PublicComment } from "@/lib/comment-types";

export function SiteComments({ slug }: { slug: string }) {
  const endpoint = `/api/v1/sites/${encodeURIComponent(slug)}/comments`;
  const [comments, setComments] = useState<CommentPage<PublicComment> | null>(null);
  const [listError, setListError] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [challenge, setChallenge] = useState<CommentChallenge | null>(null);
  const [loadingChallenge, setLoadingChallenge] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [challengeError, setChallengeError] = useState("");
  const submitLock = useRef(false);
  const challengeLock = useRef(false);
  const answerField = useRef<HTMLInputElement>(null);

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
      setChallengeError(reason instanceof CommentRequestError ? reason.message : "验证码加载失败，请重试");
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
    if (!name || !body) {
      setError("请填写名字和留言正文");
      return;
    }
    submitLock.current = true;
    setSubmitting(true);
    setError("");
    try {
      await commentApi(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name, body, contactWebsite: fields.get("contactWebsite"),
          challengeToken: challenge.token, challengeAnswer: fields.get("challengeAnswer"),
        }),
      });
      form.reset();
      setChallenge(null);
      setNotice("留言已提交，审核通过后会在这里显示");
    } catch (reason) {
      if (reason instanceof CommentRequestError) {
        const minutes = reason.retryAfter ? Math.ceil(reason.retryAfter / 60) : null;
        setError(minutes ? `每小时最多留言 3 次，请约 ${minutes} 分钟后重试` : reason.message);
        if (["INVALID_CHALLENGE", "DUPLICATE_COMMENT"].includes(reason.code)) void loadChallenge();
      } else setError("留言提交失败，请稍后再试");
    } finally {
      setSubmitting(false);
      submitLock.current = false;
    }
  }

  return (
    <section className="site-comments" aria-labelledby="site-comments-heading">
      <h2 id="site-comments-heading">留言</h2>
      <form className="comment-form" onSubmit={submit}>
        <label>名字<input name="name" autoComplete="nickname" maxLength={commentNameLimit} required onFocus={prepareChallenge} /></label>
        <label>留言<textarea name="body" maxLength={commentBodyLimit} rows={3} required onFocus={prepareChallenge} /></label>
        <div hidden aria-hidden="true"><input name="contactWebsite" autoComplete="off" tabIndex={-1} /></div>
        <div className="comment-captcha">
          <label>人机验证<input ref={answerField} name="challengeAnswer" inputMode="numeric" autoComplete="off" pattern="[0-9]{6}" maxLength={6} placeholder="请输入图中 6 位数字" required disabled={!challenge} /></label>
          {challenge && <Image src={challenge.image} alt="六位数字验证码" width={180} height={54} unoptimized />}
          <button className="comment-secondary" type="button" disabled={loadingChallenge || submitting} onClick={() => void loadChallenge()}>
            {loadingChallenge ? "加载验证码…" : challenge ? "换一张" : "获取验证码"}
          </button>
        </div>
        {challengeError && <p role="alert" className="comment-error">{challengeError}</p>}
        <button type="submit" className="primary-button" disabled={submitting || !challenge}>{submitting ? "正在提交…" : "提交留言"}</button>
        {notice && <p role="status" className="comment-notice">{notice}</p>}
        {error && <p role="alert" className="comment-error">{error}</p>}
      </form>
      {comments?.items.length ? <ul className="comment-list" aria-label="已公开留言">
        {comments.items.map((item) => <li key={item.id}>
          <div className="comment-byline"><strong>{item.name}</strong><StatusTime value={item.publishedAt} /></div>
          <p className="comment-text">{item.body}</p>
        </li>)}
      </ul> : comments && !listError ? <p className="comment-empty">还没有公开留言。</p> : null}
      {!comments && !listError && <p className="comment-empty" role="status">正在加载留言…</p>}
      {listError && <p className="comment-error" role="alert">留言加载失败。</p>}
      {(listError || comments?.nextCursor) && <button className="comment-secondary" type="button" disabled={loadingMore} onClick={() => void loadComments(comments?.nextCursor ?? undefined)}>
        {loadingMore ? "加载中…" : listError ? "重试" : "查看更多留言"}
      </button>}
    </section>
  );
}
