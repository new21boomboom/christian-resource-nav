export function slugify(value: string) {
  const normalized = value
    .normalize("NFKD")
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9\u4e00-\u9fff-]/g, "")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
  return normalized || `site-${Date.now()}`;
}

export function toBoolean(value: unknown) {
  return value === true || value === 1 || value === "1";
}

export function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

export function safeFileName(value: string) {
  return value.replace(/[^a-zA-Z0-9._-]/g, "-");
}
