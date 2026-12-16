"use client";

import { useLocale, usePublicText } from "@/lib/i18n/context";
import { defaultLocale, localePath } from "@/lib/i18n/locales";
import { LanguageSwitcher } from "@/components/language-switcher";
import { aboutIntroductions, verses } from "@/lib/i18n/messages";
import { ArrowLeft, ExternalLink, HeartHandshake, SearchCheck, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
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
        <Link href={localePath("/", locale)} className="back-link">
          <ArrowLeft size={17} aria-hidden="true" />{t("返回导航")}
        </Link>
        <LanguageSwitcher />
      </div>
    </header>
  );
}

export function AboutContent({ settings }: { settings: SiteSettings }) {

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
          <SearchCheck aria-hidden="true" />
          <h2>{t("找到需要的资源")}</h2>
          <p>{t("按分类浏览，或搜索经文、课程和诗歌。")}</p>
        </article>
        <article>
          <ShieldCheck aria-hidden="true" />
          <h2>{t("出发前看一眼")}</h2>
          <p>{t("查看网站在线状态和大陆直连标注；实际访问情况因网络而异。")}</p>
        </article>
        <article>
          <ExternalLink aria-hidden="true" />
          <h2>{t("前往兄弟网站")}</h2>
          <p>{t("先看资源介绍，再前往兄弟网站浏览课程、文章或下载内容。")}</p>
        </article>
        <article>
          <HeartHandshake aria-hidden="true" />
          <h2>{t("把有帮助的资源分享出去")}</h2>
          <p>{t("我们持续整理链接，愿你找到所需，也把有帮助的资源分享出去。")}</p>
        </article>
      </section>
      <section className="about-note">
        <h2>{t("愿我们彼此扶持")}</h2>
        <p>{t("前方的道路依旧艰难险阻，我们没有为战损的弟兄过多的停留，也没有忘记为他们祷告。“我差你们去，如同羊进入狼群，所以你们要灵巧像蛇，驯良像鸽子。”——马太福音 10:16")}</p>
        <Scripture reference={scripture.encourage[1]}>{scripture.encourage[0]}</Scripture>
      </section>
    </main>
  );
}
