"use client";

import { useSyncExternalStore } from "react";
import { useLocale, usePublicText } from "@/lib/i18n/context";
import { formatStatusTime, healthDisplayTime, healthLabels } from "@/lib/site-status";
import type { SiteSummary } from "@/lib/types";

const subscribe = () => () => {};
const clientSnapshot = () => true;
const serverSnapshot = () => false;

export function StatusTime({ value, compact = false, showTooltip = false }: {
  value: string;
  compact?: boolean;
  showTooltip?: boolean;
}) {
  // Use the same time zone in server HTML and during hydration, then display local time.
  const locale = useLocale();
  const t = usePublicText();
  const local = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const timeZone = local ? undefined : "Asia/Shanghai";
  return (
    <time dateTime={value} title={showTooltip ? `${t("探测时间")} ${formatStatusTime(value, false, timeZone, locale)}` : undefined}>
      {formatStatusTime(value, compact, timeZone, locale)}
    </time>
  );
}

export function HealthIndicator({ site, compact = false, showTime = true }: {
  site: Pick<SiteSummary, "healthStatus" | "healthCheckedAt" | "healthLastSuccessAt">;
  compact?: boolean;
  showTime?: boolean;
}) {
  const t = usePublicText();
  const pending = site.healthStatus === "UNKNOWN" && !!site.healthCheckedAt;
  const checkedAt = showTime ? healthDisplayTime(site) : null;
  return (
    <span className="health-indicator" data-health={pending ? "RETRY" : site.healthStatus}>
      <i aria-hidden="true" />
      <span>{t(pending ? "待复测" : healthLabels[site.healthStatus])}</span>
      {checkedAt && <StatusTime value={checkedAt} compact={compact} showTooltip />}
    </span>
  );
}
