import type { AvailabilityStatus } from "@/lib/types";

export const availabilityLabels: Record<AvailabilityStatus, string> = {
  DIRECT: "可直接访问",
  UNSTABLE: "访问不稳定",
  PARTIAL: "部分功能不可用",
  BLOCKED: "暂时无法访问",
  UNTESTED: "尚未测试",
};

export const availabilityColors: Record<AvailabilityStatus, string> = {
  DIRECT: "#168760",
  UNSTABLE: "#b67809",
  PARTIAL: "#d46a32",
  BLOCKED: "#c7475a",
  UNTESTED: "#738094",
};

export const defaultSiteName = "AiFamily-爱之家";
export const defaultPageSize = 24;
export const maxPageSize = 100;
export const sessionCookieName = "christian_nav_session";
