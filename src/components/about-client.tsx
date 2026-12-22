"use client";

import { useLocale, usePublicText } from "@/lib/i18n/context";
import { defaultLocale, localePath } from "@/lib/i18n/locales";
import { LanguageSwitcher } from "@/components/language-switcher";
import { aboutIntroductions, verses } from "@/lib/i18n/messages";
import { ArrowLeft, ExternalLink, HeartHandshake, Mail, SearchCheck, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import { useEffect, useState } from "react";
import { StatusTime } from "@/components/health-indicator";
import { publicHostname } from "@/lib/public-origin";
import type { SiteSettings } from "@/lib/types";

function Scripture({ children, reference }: { children: string; reference: string }) {
  return (
    <figure className="about-verse">
      <blockquote>{children}</blockquote>
      <figcaption>——{reference}</figcaption>
    </figure>
  );
}

export function AboutHeader({ siteName }: { siteName: string }) {
  const locale = useLocale();
  const t = usePublicText();
  return (
    <header>
      <BrandMark name={siteName} />
      <div className="about-header-actions">
        <Link href={localePath("/", locale)} prefetch={false} className="back-link" onNavigate={(event) => {
          if (window.history.length <= 1) return;
          event.preventDefault();
          window.history.back();
        }}>
          <ArrowLeft size={17} aria-hidden="true" />{t("返回导航")}
        </Link>
        <LanguageSwitcher />
      </div>
    </header>
  );
}

function MainlandConnectivity() {
  const t = usePublicText();
  const [checkedAt, setCheckedAt] = useState<string | null>();
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/v1/mainland-connectivity", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const { data } = await response.json();
        setCheckedAt(data.checkedAt);
      })
      .catch(() => { if (!controller.signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, []);

  return (
    <section aria-labelledby="about-connectivity-heading">
      <div className="about-connectivity-row">
        <h2 id="about-connectivity-heading" className="detail-side-card-title">
          <ShieldCheck size={18} aria-hidden="true" />{t("本站大陆直连探测")}
        </h2>
        <div className="about-connectivity-result" aria-live="polite">
          {checkedAt ? (
            <span className="detail-access-label">
              <i className="mainland-access-dot" data-access="ACCESSIBLE" aria-hidden="true" />{t("大陆可直连")}
            </span>
          ) : t(failed ? "暂时无法读取探测结果" : checkedAt === null ? "暂无有效探测结果" : "正在读取探测结果")}
        </div>
      </div>
      <div className="about-connectivity-meta">
        <p>{publicHostname}</p>
        {checkedAt && <span className="about-connectivity-time"><StatusTime value={checkedAt} /></span>}
      </div>
    </section>
  );
}

export function AboutContent({ settings, analytics }: { settings: SiteSettings; analytics?: boolean }) {

  const locale = useLocale();
  const t = usePublicText();
  const scripture = verses[locale];
  const aboutText = locale === defaultLocale ? settings.aboutText : aboutIntroductions[locale];
  return (
    <main className="about-page">
      <AboutHeader siteName={settings.siteName} />
      <section className="about-hero">
        <h1>{t("关于本站")}</h1>
        <Scripture reference={scripture.light[1]}>{scripture.light[0]}</Scripture>
        {aboutText.split(/\r?\n\s*\r?\n/).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </section>
      <section className="principle-grid" aria-label={t("在恩典导航可以做什么")}>
        <article>
          <h2><SearchCheck aria-hidden="true" />{t("找到需要的资源")}</h2>
          <p>{t("按分类浏览，或搜索经文、课程和诗歌。")}</p>
        </article>
        <article>
          <h2><ShieldCheck aria-hidden="true" />{t("出发前看一眼")}</h2>
          <p>{t("查看网站在线状态和大陆直连标注；实际访问情况因网络而异。")}</p>
        </article>
        <article>
          <h2><ExternalLink aria-hidden="true" />{t("前往兄弟网站")}</h2>
          <p>{t("先看资源介绍，再前往兄弟网站浏览课程、文章或下载内容。")}</p>
        </article>
        <article>
          <h2><HeartHandshake aria-hidden="true" />{t("把有帮助的资源分享出去")}</h2>
          <p>{t("我们持续整理链接，愿你找到所需，也把有帮助的资源分享出去。")}</p>
        </article>
      </section>
      <section className="about-note">
        <h2>{t("愿我们彼此扶持")}</h2>
        <p>{t("前方的道路依旧艰难，我们没有为战损的弟兄过多的停留，也没有忘记为他们祷告。“我差你们去，如同羊进入狼群，所以你们要灵巧像蛇，驯良像鸽子。”——马太福音 10:16")}</p>
        <Scripture reference={scripture.encourage[1]}>{scripture.encourage[0]}</Scripture>
      </section>
      <div className="about-connectivity detail-side-card">
        <MainlandConnectivity />
        <section className="about-contact" aria-labelledby="about-contact-heading">
          <h2 id="about-contact-heading" className="detail-side-card-title">
            <Mail size={18} aria-hidden="true" />{t("联系我们")}
          </h2>
          <a href="mailto:contact@gracemap.link">contact@gracemap.link</a>
        </section>
      </div>
      {analytics && <p className="about-analytics-note">{{
        "zh-Hans": "本站使用自建的访问统计，以了解资源的使用情况。访客数按天估算，无需追踪 Cookie。IP 地址仅在服务器上临时用于地区识别和每日去重，不保留原始 IP。",
        "zh-Hant": "本站使用自建的瀏覽統計，以了解資源的使用情況。訪客數按日估算，無需追蹤 Cookie。IP 位址僅在伺服器上暫時用於地區識別及每日去重，不保留原始 IP。",
        en: "We use first-party analytics to understand how resources are used. Daily visitor counts are estimates and require no tracking cookies. The server uses IP addresses briefly for approximate location and daily deduplication, and does not retain raw addresses.",
      }[locale]}</p>}
    </main>
  );
}
