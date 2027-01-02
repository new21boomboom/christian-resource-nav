import { useState, type ReactNode } from "react";
import { DndContext, KeyboardSensor, PointerSensor, closestCenter, pointerWithin, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

type Orders = Record<string, string[]>;

export function useAnalyticsLayout(page: string) {
  const key = "gracemap.analytics.layout." + page;
  const [editing, setEditing] = useState(false);
  const [failed, setFailed] = useState(false);
  const [orders, setOrders] = useState<Orders>(() => {
    try {
      const parsed = JSON.parse(localStorage.getItem(key) || "{}");
      if (parsed && typeof parsed === "object" && Object.values(parsed).every(Array.isArray)) return parsed;
    } catch { /* Storage may be disabled. */ }
    return {};
  });
  function save(next: Orders) {
    setOrders(next);
    try {
      localStorage.setItem(key, JSON.stringify(next));
      setFailed(false);
    } catch { setFailed(true); }
  }
  const controls = <div className="analytics-switch">
    {failed && <span role="alert">布局仅本次有效</span>}
    {editing && <button type="button" onClick={() => save({})}>恢复默认布局</button>}
    <button type="button" aria-pressed={editing} onClick={() => setEditing(!editing)}>{editing ? "完成" : "调整布局"}</button>
  </div>;
  return { editing, orders, controls, save };
}

function Card({ id, editing, wide, children }: { id: string; editing: boolean; wide: boolean; children: ReactNode }) {
  const { setNodeRef, setActivatorNodeRef, attributes, listeners, transform, isDragging, isOver } =
    useSortable({ id, disabled: !editing });
  return <div ref={setNodeRef} className={"analytics-slot" + (wide ? " analytics-wide" : "")}
    data-moving={isDragging || undefined} data-target={isOver && !isDragging || undefined}
    style={{ transform: isDragging ? CSS.Translate.toString(transform) : undefined }}>
    {editing && <button type="button" className="analytics-grip" ref={setActivatorNodeRef} {...attributes} {...listeners}
      aria-label={"拖动" + id} title="拖动调整位置，或按空格后用方向键移动"><GripVertical size={18} /></button>}
    {children}
  </div>;
}

export function CardGrid({ layout, group, cards, wide = [] }: {
  layout: ReturnType<typeof useAnalyticsLayout>; group: string; cards: Record<string, ReactNode>; wide?: string[];
}) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }));
  const keys = Object.keys(cards);
  const order = [...new Set([...(layout.orders[group] ?? []).filter(id => keys.includes(id)), ...keys])];
  const visible = order.filter(id => cards[id]);
  // Stretch an unpaired chart before a full-width table, without changing reading order.
  const full = new Set(wide);
  if (group !== "metrics") {
    for (let i = 0; i < visible.length; i++) {
      if (full.has(visible[i])) continue;
      if (!visible[i + 1] || full.has(visible[i + 1])) full.add(visible[i]);
      else i++;
    }
  }
  return <DndContext sensors={sensors} collisionDetection={args => args.pointerCoordinates ? pointerWithin(args) : closestCenter(args)}
    onDragEnd={({ active, over }) => {
      if (!over || active.id === over.id) return;
      layout.save({ ...layout.orders, [group]: arrayMove(order, order.indexOf(String(active.id)), order.indexOf(String(over.id))) });
    }}>
    <SortableContext items={visible} strategy={() => null}>
      <div className={group === "metrics" ? "analytics-kpis" : "analytics-grid"}>
        {visible.map(id => <Card key={id} id={id} editing={layout.editing} wide={full.has(id)}>{cards[id]}</Card>)}
      </div>
    </SortableContext>
  </DndContext>;
}
