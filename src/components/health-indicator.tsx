"use client";

import { useSyncExternalStore } from "react";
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
  const local = useSyncExternalStore(subscribe, clientSnapshot, serverSnapshot);
  const timeZone = local ? undefined : "Asia/Shanghai";
  return (
    <time dateTime={value} title={showTooltip ? `探测时间 ${formatStatusTime(value, false, timeZone)}` : undefined}>
      {formatStatusTime(value, compact, timeZone)}
    </time>
  );
}

export function HealthIndicator({ site, compact = false }: {
  site: Pick<SiteSummary, "healthStatus" | "healthCheckedAt" | "healthLastSuccessAt">;
  compact?: boolean;
}) {
  const checkedAt = healthDisplayTime(site);
  return (
    <span className="health-indicator" data-health={site.healthStatus}>
      <i aria-hidden="true" />
      <span>{healthLabels[site.healthStatus]}</span>
      {checkedAt && <StatusTime value={checkedAt} compact={compact} showTooltip />}
    </span>
  );
}
