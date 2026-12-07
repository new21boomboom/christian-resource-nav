import { ApiError } from "@/lib/api-error";
import { all, one, sql, type Statement } from "@/lib/data";

type PageRequest = number | "last";

export function readAdminPage(params: URLSearchParams): PageRequest | undefined {
  const value = params.get("page");
  if (value === null) return undefined;
  if (value === "last") return value;
  if (!/^[1-9]\d{0,8}$/.test(value)) throw new ApiError(400, "VALIDATION_ERROR", "分页参数无效");
  return Number(value);
}

export async function readAdminPageRows<T>(query: Statement, size: number, request: PageRequest = 1, order: "ASC" | "DESC" = "ASC") {
  let page: number;
  if (request === "last") {
    const result = await one<{ total: number }>(sql(`SELECT COUNT(*) AS total FROM (${query.sql})`, ...query.values));
    page = Math.max(1, Math.ceil((result?.total ?? 0) / size));
  } else {
    page = request;
  }
  const rows = await all<T>(sql(`SELECT * FROM (${query.sql}) ORDER BY id ${order} LIMIT ? OFFSET ?`,
    ...query.values, size + 1, (page - 1) * size));
  return { rows, page };
}
