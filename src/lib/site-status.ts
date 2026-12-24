import { mainlandAccessStatuses, type AvailabilityStatus, type HealthStatus, type MainlandAccessStatus, type MainlandAccessFilter } from "./types";

export const mainlandAccessLabels: Record<MainlandAccessStatus, string> = {
  ACCESSIBLE: "大陆可直连",
  PARTIAL: "大陆部分直连",
  INACCESSIBLE: "大陆不可直连",
  UNTESTED: "未测试",
};

export const healthLabels: Record<HealthStatus, string> = {
  UNKNOWN: "尚未探测",
  UP: "在线",
  DOWN: "不可用",
};

export function pendingAccessLabel(state?: "RETRY" | "INCONCLUSIVE" | null) {
  return state === "INCONCLUSIVE" ? "暂无法判断" : state === "RETRY" ? "待复测" : null;
}

export function mainlandFromLegacy(status: unknown): MainlandAccessStatus {
  if (status === "DIRECT") return "ACCESSIBLE";
  if (status === "PARTIAL") return "PARTIAL";
  if (status === "BLOCKED") return "INACCESSIBLE";
  return "UNTESTED";
}

export function legacyFromMainland(status: MainlandAccessStatus): AvailabilityStatus {
  if (status === "ACCESSIBLE") return "DIRECT";
  if (status === "PARTIAL") return "PARTIAL";
  if (status === "INACCESSIBLE") return "BLOCKED";
  return "UNTESTED";
}

export function isMainlandFilter(value: string | null): value is MainlandAccessFilter {
  return value === "OTHER" || mainlandAccessStatuses.some((status) => status === value);
}

const timeFormatters = new Map<string, Intl.DateTimeFormat>();

export function formatStatusTime(value: string, compact = false, timeZone?: string, locale = "zh-CN") {
  const date = new Date(value.includes("T") ? value : value.replace(" ", "T") + "Z");
  const key = `${locale}:${compact}:${timeZone ?? "local"}`;
  let formatter = timeFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, {
      ...(compact ? {} : { year: "numeric" }),
      month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone,
    });
    timeFormatters.set(key, formatter);
  }
  // ICU punctuation/spacing can differ between Node and browsers (especially zh-Hant).
  // Keep the order and separators explicit so the pre-rendered time hydrates exactly.
  const parts = Object.fromEntries(formatter.formatToParts(date).map(({ type, value }) => [type, value]));
  const { year, month, day, hour, minute } = parts;
  const dayLabel = locale === "en" ? `${month}/${day}${year ? `/${year}` : ""},` : `${year ? `${year}/` : ""}${month}/${day}`;
  return `${dayLabel} ${hour}:${minute}`;
}

export function healthDisplayTime(site: { healthStatus: HealthStatus; healthCheckedAt: string | null; healthLastSuccessAt: string | null }) {
  if (site.healthStatus === "UP") return site.healthLastSuccessAt;
  return site.healthCheckedAt;
}
