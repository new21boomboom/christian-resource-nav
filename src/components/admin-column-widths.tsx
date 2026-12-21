import { useLayoutEffect, useRef, useState, type RefObject } from "react";

const specs = {
  name: ["网站名称", 188, 120],
  category: ["所属分类", 125, 102],
  published: ["发布状态", 82, 74],
  featured: ["推荐", 70, 62],
  health: ["在线状态", 94, 92],
  access: ["大陆直连", 100, 92],
  checked: ["最近探测", 116, 100],
  actions: ["操作", 154, 148],
} as const;
type Key = keyof typeof specs;
const keys = Object.keys(specs) as Key[];
const storageKey = "gracemap.admin.site-widths.v1";
type Widths = Partial<Record<Key, number>>;
function clamp(key: Key, value: number) {
  return Math.round(Math.max(specs[key][2], Math.min(key === "actions" ? 320 : 600, value)));
}
function readWidths(): Widths {
  const widths: Widths = {};
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    for (const key of keys) if (Number.isFinite(saved[key])) widths[key] = clamp(key, saved[key]);
  } catch {
    /* Storage may be disabled. */
  }
  return widths;
}

export function useColumnWidths(scroll: RefObject<HTMLDivElement | null>) {
  const [custom, setCustom] = useState(readWidths);
  const [available, setAvailable] = useState(0);
  const drag = useRef<{ key: Key; x: number; start: number; initial: Widths } | null>(null);
  useLayoutEffect(() => {
    const node = scroll.current!;
    const observer = new ResizeObserver(() => {
      if (node.clientWidth) setAvailable(node.clientWidth);
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [scroll]);
  // The name and sticky action columns never absorb unused space.
  const widths = keys.map((k) => custom[k] ?? specs[k][1]);
  const extra = Math.max(0, available - widths.reduce((sum, n) => sum + n, 0));
  const flexible = keys.filter((k) => k !== "name" && k !== "actions" && custom[k] === undefined);
  if (flexible.length) for (const key of flexible) widths[keys.indexOf(key)] += extra / flexible.length;
  const total = widths.reduce((sum, n) => sum + n, 0);
  function save(next: Widths) {
    setCustom(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* Keep in memory. */
    }
  }
  function handle(key: Key) {
    const value = Math.round(widths[keys.indexOf(key)]);
    const sign = key === "actions" ? -1 : 1;
    const label = specs[key][0];
    const reset = () => {
      const next = { ...custom };
      delete next[key];
      save(next);
    };
    return (
      <span
        className="ledger-grip"
        role="separator"
        aria-orientation="vertical"
        aria-label={label + "列宽"}
        title={"左右拖动调整" + label + "列宽，双击恢复默认"}
        tabIndex={0}
        aria-valuenow={value}
        aria-valuemin={specs[key][2]}
        onKeyDown={(e) => {
          if (e.key === "Enter") reset();
          if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
            e.preventDefault();
            save({ ...custom, [key]: clamp(key, value + sign * (e.key === "ArrowRight" ? 8 : -8)) });
          }
        }}
        onDoubleClick={reset}
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { key, x: e.clientX, start: value, initial: custom };
        }}
        onPointerMove={(e) => {
          const d = drag.current;
          if (!d || d.key !== key || !e.currentTarget.hasPointerCapture(e.pointerId)) return;
          setCustom({ ...d.initial, [key]: clamp(key, d.start + (e.clientX - d.x) * sign) });
        }}
        onPointerUp={(e) => {
          const d = drag.current;
          if (d?.key !== key) return;
          drag.current = null;
          if (e.clientX !== d.x) save({ ...d.initial, [key]: clamp(key, d.start + (e.clientX - d.x) * sign) });
          else setCustom(d.initial);
        }}
        onLostPointerCapture={() => {
          if (drag.current?.key === key) {
            setCustom(drag.current.initial);
            drag.current = null;
          }
        }}
      />
    );
  }
  return {
    handle,
    total,
    group: (
      <colgroup>
        {keys.map((key, i) => (
          <col key={key} style={{ width: widths[i] }} />
        ))}
      </colgroup>
    ),
    reset: () => save({}),
    changed: Object.keys(custom).length > 0,
  };
}
