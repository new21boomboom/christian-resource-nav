import { ArrowLeft, ExternalLink, HeartHandshake, SearchCheck, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { BrandMark } from "@/components/brand-mark";
import type { SiteSettings } from "@/lib/types";

function Scripture({ children, reference }: { children: string; reference: string }) {
  return (
    <figure className="about-verse">
      <blockquote>{children}</blockquote>
      <figcaption>——{reference}（和合本）</figcaption>
    </figure>
  );
}

export function AboutContent({ settings }: { settings: SiteSettings }) {

  return (
    <main className="about-page">
      <header>
        <BrandMark name={settings.siteName} />
        <Link href="/" className="back-link"><ArrowLeft size={17} aria-hidden="true" />返回导航</Link>
      </header>
      <section className="about-hero">
        <h1>关于本站</h1>
        <Scripture reference="诗篇 119:105">你的话是我脚前的灯，是我路上的光。</Scripture>
        {settings.aboutText.split(/\r?\n\s*\r?\n/).map((paragraph, index) => (
          <p key={index}>{paragraph}</p>
        ))}
      </section>
      <section className="principle-grid" aria-label="在爱之家可以做什么">
        <article>
          <SearchCheck aria-hidden="true" />
          <h2>找到需要的资源</h2>
          <p>你可以按分类和语言慢慢浏览，也可以直接搜索。想查一段经文、为小组找一门课程，或找一首熟悉的诗歌，都可以从这里开始。</p>
        </article>
        <article>
          <ShieldCheck aria-hidden="true" />
          <h2>出发前看一眼</h2>
          <p>资源卡片标有最近一次探测的结果和时间，并单独标注可否直连。探测反映当时的网络，实际体验会因你所在的地方和网络而异。</p>
        </article>
        <article>
          <ExternalLink aria-hidden="true" />
          <h2>到资源方的网站继续</h2>
          <p>点进详情页，可以先读一读介绍，再前往资源方的网站。课程、文章、音视频和软件下载均由各资源方提供。</p>
        </article>
        <article>
          <HeartHandshake aria-hidden="true" />
          <h2>把有帮助的资源分享出去</h2>
          <p>我们会继续整理和维护链接。愿你在这里找到一点帮助，也愿你把用得上的资源分享给有需要的人。</p>
          <Scripture reference="彼得前书 4:10">各人要照所得的恩赐彼此服事，作　神百般恩赐的好管家。</Scripture>
        </article>
      </section>
      <section className="about-note">
        <h2>愿我们彼此扶持</h2>
        <p>这些链接来自不同的教会、机构和作者。愿你带着分辨的心阅读，按自己的需要选用，也把领受的鼓励带给身边的人。</p>
        <Scripture reference="帖撒罗尼迦前书 5:11">所以，你们该彼此劝慰，互相建立，正如你们素常所行的。</Scripture>
      </section>
    </main>
  );
}
