"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/lib/i18n/context";
import type { SiteCardData } from "@/lib/types";
import { SiteCard } from "./site-card";
import "./related-search.css";

interface Results { sites: SiteCardData[]; available: boolean; ai: boolean }

export default function RelatedSearch({ params, onOpen }: { params: string; onOpen: (href: string) => void }) {
  const locale = useLocale();
  const t = (zh: string, tw: string, en: string) => locale === "en" ? en : locale === "zh-Hant" ? tw : zh;
  const [results, setResults] = useState<Results>();
  const [state, setState] = useState<"local" | "loading" | "done" | "error">("local");
  const controller = useRef<AbortController | null>(null);

  async function load(ai: boolean) {
    const current = new AbortController();
    controller.current = current;
    if (ai) setState("loading");
    try {
      const response = await fetch("/api/v1/search-related", {
        method: "POST", signal: current.signal, headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ params, ai }),
      });
      const body = await response.json();
      if (!response.ok || !body.ok) throw Error();
      if (current.signal.aborted) return;
      if (!ai || body.data.sites.length) setResults(body.data);
      if (ai) setState(body.data.ai && body.data.sites.length ? "done" : "error");
    } catch { if (ai && !current.signal.aborted) setState("error"); }
  }

  useEffect(() => {
    const timer = setTimeout(() => void load(false), 350);
    return () => { clearTimeout(timer); controller.current?.abort(); };
  }, [params]);

  if (!results || (!results.available && !results.sites.length)) return null;
  return <section className="search-help" aria-live="polite">
    <div className="search-help-intro">
      <div>
        <h3>{state === "done" ? t("AI 推荐的相关网站","AI 推薦的相關網站","AI suggestions") :
          t("可以试试这些网站","可以試試這些網站","Other sites to try")}</h3>
        <p>{t("以下是相关网站，不代表站内一定有你要找的内容。","以下是相關網站，不代表站內一定有你要找的內容。","These sites cover related topics. They may not have the exact item.")}</p>
      </div>
      {results.available && state !== "done" && <button className="comment-secondary" type="button" disabled={state === "loading"}
        onClick={() => void load(true)}>{state === "loading" ? t("正在查找…","正在查找…","Searching…") :
          t("用 AI 找相关网站","用 AI 找相關網站","Find sites with AI")}</button>}
    </div>
    {results.available && state === "local" && <p>{t("点击后仅将搜索词发送给 AI 服务，请勿输入个人信息。","點擊後僅將搜尋詞傳送給 AI 服務，請勿輸入個人資訊。","Only your query is sent to the AI service when you click. Avoid personal information.")}</p>}
    {state === "error" && <p>{t("AI 暂时没有找到更多线索，试试作者名或主题。","AI 暫時沒有找到更多線索，試試作者名或主題。","No further AI suggestions. Try the author or topic.")}</p>}
    {!!results.sites.length && <div className="card-grid">{results.sites.map(site =>
      <SiteCard key={site.id} site={site} onOpen={onOpen} />)}</div>}
  </section>;
}
