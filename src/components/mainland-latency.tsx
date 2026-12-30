import type { MainlandTiming } from "@/lib/types";

export function MainlandLatency({ averageMs, httpError }: MainlandTiming) {
  const hint = averageMs == null ? "暂无同一轮的完整三网耗时" : "电信、联通、移动的 HTTP 请求平均耗时，非整页加载时间";
  return <span className="mainland-latency" title={hint}>
    {averageMs == null ? "—" : `${averageMs} ms`}
    {httpError && <small>含 HTTP {httpError}</small>}
  </span>;
}
