"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale, usePublicText } from "@/lib/i18n/context";
import { localePath } from "@/lib/i18n/locales";
import { brandName } from "@/lib/i18n/messages";
import { defaultSiteName } from "@/lib/constants";

export function BrandMark({ name = defaultSiteName, compact = false, heading = false }: { name?: string; compact?: boolean; heading?: boolean }) {
  const locale = useLocale();
  const t = usePublicText();
  const Copy = heading ? "h1" : "span";
  const display = brandName(name, locale);
  return (
    <Link href={localePath("/", locale)} className="brand-mark" aria-label={`${display} · ${t("首页")}`}>
      <span className={compact ? "brand-icon compact" : "brand-icon"} aria-hidden="true">
        <Image src="/brand/gracemap-folded-map.svg" alt={display} width={48} height={48} priority unoptimized />
      </span>
      <Copy className="brand-copy">
        <strong className={name === defaultSiteName && locale !== "en" ? "brand-name-rounded" : undefined}>{display}</strong>
        {!compact && <small>{t("基督教资源导航")}</small>}
      </Copy>
    </Link>
  );
}
