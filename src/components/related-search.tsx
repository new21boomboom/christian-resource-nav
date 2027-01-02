"use client";

import { useEffect, useState } from "react";
import { useLocale } from "@/lib/i18n/context";
import type { SiteCardData } from "@/lib/types";
import { SiteCard } from "./site-card";
import "./related-search.css";

export default function RelatedSearch({ params, onOpen }: { params: string; onOpen: (href: string) => void }) {
  const locale = useLocale();
  const t = (zh: string, tw: string, en: string) => locale === "en" ? en : locale === "zh-Hant" ? tw : zh;
  const [sites, setSites] = useState<SiteCardData[]>([]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch("/api/v1/search-related", {
          method: "POST", signal: controller.signal, headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ params, ai: true }),
        });
        if (!response.ok) return;
        const body = await response.json();
        if (body.ok && !controller.signal.aborted) setSites(body.data.sites);
      } catch {
        // Suggestions are optional; leave the regular empty state intact.
      }
    }, 350);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [params]);

  if (!sites.length) return null;
  return <section className="search-help" aria-live="polite">
    <p>{t("以下是相关网站，不代表站内一定有你要找的内容。","以下是相關網站，不代表站內一定有你要找的內容。","These sites cover related topics. They may not have the exact item.")}</p>
    <div className="card-grid">{sites.map(site =>
      <SiteCard key={site.id} site={site} onOpen={onOpen} />)}</div>
  </section>;
}
