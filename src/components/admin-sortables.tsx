"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  DndContext, PointerSensor, closestCenter, useDroppable, useSensor, useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext, arrayMove, useSortable, verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { ArrowDown, ArrowUp, Edit3, GripVertical, Link2, RotateCcw, Trash2, Wifi } from "lucide-react";
import { HealthIndicator } from "@/components/health-indicator";
import type { Category, AdminSite } from "@/lib/types";

function useOrderSaving() {
  const pending = useRef(false);
  const [saving, setSaving] = useState(false);

  async function save(change: () => Promise<void>) {
    if (pending.current) return;
    pending.current = true;
    setSaving(true);
    try {
      await change();
    } catch {
      // The console displays the error and keeps the last saved order.
    } finally {
      pending.current = false;
      setSaving(false);
    }
  }

  return { saving, save };
}

function OrderButtons({ name, index, count, saving, onMove }: {
  name: string;
  index: number;
  count: number;
  saving: boolean;
  onMove: (index: number) => void;
}) {
  const canMoveUp = !saving && index > 0;
  const canMoveDown = !saving && index < count - 1;
  return (
    <div className="row-actions order-buttons">
      <button type="button" aria-label={`上移 ${name}`} title="上移" aria-disabled={!canMoveUp} onClick={() => canMoveUp && onMove(index - 1)}><ArrowUp aria-hidden="true" /></button>
      <button type="button" aria-label={`下移 ${name}`} title="下移" aria-disabled={!canMoveDown} onClick={() => canMoveDown && onMove(index + 1)}><ArrowDown aria-hidden="true" /></button>
    </div>
  );
}

export function SortableAdminList<T extends { id: number; name: string }>({
  items,
  render,
  onChange,
  editablePositions = false,
}: {
  items: T[];
  render: (item: T) => React.ReactNode;
  onChange: (items: T[]) => Promise<void>;
  editablePositions?: boolean;
}) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const { saving, save } = useOrderSaving();
  const dndId = useId();
  const jumpRow = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (saving || !jumpRow.current) return;
    jumpRow.current.scrollIntoView({ block: "nearest" });
    jumpRow.current = null;
  }, [saving, items]);

  function move(from: number, to: number) {
    if (from < 0 || to < 0 || from === to) return;
    void save(() => onChange(arrayMove(items, from, to)));
  }

  function onDragEnd(event: DragEndEvent) {
    if (!event.over || event.active.id === event.over.id) return;
    const oldIndex = items.findIndex((item) => item.id === Number(event.active.id));
    const newIndex = items.findIndex((item) => item.id === Number(event.over?.id));
    move(oldIndex, newIndex);
  }
  return (
    <DndContext id={dndId} sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={items.map((item) => item.id)} strategy={verticalListSortingStrategy}>
        <div className="sortable-admin-list" aria-busy={saving}>
          {items.map((item, index) => (
            <SortableAdminRow key={item.id} id={item.id} saving={saving}>
              {editablePositions && <input key={index} className="order-position" inputMode="numeric" enterKeyHint="done"
                aria-label={`${item.name}的序号`} title={`输入序号 1–${items.length}，回车保存`}
                defaultValue={index + 1} disabled={saving} onFocus={e => e.currentTarget.select()}
                onChange={({ currentTarget: input }) => {
                  const n = Number(input.value);
                  input.setCustomValidity(/^\d+$/.test(input.value) && n >= 1 && n <= items.length ? "" : `请输入 1 到 ${items.length} 之间的整数`);
                }}
                onKeyDown={e => {
                  if (e.nativeEvent.isComposing) return;
                  if (e.key === "Escape") e.currentTarget.value = String(index + 1);
                  else if (e.key !== "Enter" || !e.currentTarget.reportValidity()) return;
                  e.preventDefault();
                  e.currentTarget.blur();
                }}
                onBlur={({ currentTarget: input, relatedTarget }) => {
                  const to = input.validity.valid ? Number(input.value) - 1 : index;
                  input.value = String(index + 1);
                  input.setCustomValidity("");
                  if (to === index || saving) return;
                  if (!relatedTarget) jumpRow.current = input.closest(".sortable-admin-row");
                  move(index, to);
                }} />}
              {render(item)}
              <OrderButtons name={item.name} index={index} count={items.length} saving={saving} onMove={(to) => move(index, to)} />
            </SortableAdminRow>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  );
}

function SortableAdminRow({ id, children, saving }: { id: number; children: React.ReactNode; saving: boolean }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled: saving });
  return (
    <div ref={setNodeRef} className={`sortable-admin-row${isDragging ? " dragging" : ""}`} style={{ transform: CSS.Transform.toString(transform), transition }}>
      <button className="drag-handle" type="button" {...attributes} {...listeners} aria-label="拖动排序"><GripVertical /></button>
      {children}
    </div>
  );
}

function SortableSite({ site, checking, onEdit, onCheck, onDelete, onRestore, moveControls, saving = false }: {
  site: AdminSite;
  checking?: boolean;
  saving?: boolean;
  moveControls?: React.ReactNode;
  onEdit: (site: AdminSite) => void;
  onCheck: (site: AdminSite) => void;
  onDelete: (site: AdminSite, permanent?: boolean) => void;
  onRestore: (site: AdminSite) => void;
}) {
  const id = `site-${site.id}`;
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, disabled: saving || Boolean(site.deletedAt), data: { type: "site", siteId: site.id, categoryId: site.category.id } });
  return (
    <article ref={setNodeRef} className={`admin-site-row${isDragging ? " dragging" : ""}${site.deletedAt ? " deleted" : ""}`} style={{ transform: CSS.Transform.toString(transform), transition }}>
      {site.deletedAt ? <span /> : <button className="drag-handle" type="button" {...attributes} {...listeners} aria-label="拖动网站"><GripVertical /></button>}
      <div className="admin-site-logo">{site.nameZh.slice(0, 1)}</div>
      <div className="admin-site-copy"><strong>{site.nameZh}</strong><span>{site.url}</span><small>{site.published ? "已发布" : "未发布"} · {site.featured ? "推荐" : "普通"}</small>{site.categories.length > 1 && <small>亦收录于 {site.categories.slice(1).map(({ name }) => name).join("、")}</small>}{!site.deletedAt && <div className="admin-site-health"><HealthIndicator site={site} compact /><small>连续自动失败 {site.healthConsecutiveFailures} 次</small></div>}</div>
      <div className="row-actions">
        {!site.deletedAt && <><button type="button" title="手动探测" aria-label="手动探测" disabled={checking} onClick={() => onCheck(site)}><Wifi /></button><button type="button" title="编辑" aria-label="编辑" onClick={() => onEdit(site)}><Edit3 /></button></>}
        {site.deletedAt ? <><button type="button" title="恢复" aria-label="恢复" onClick={() => onRestore(site)}><RotateCcw /></button><button type="button" title="永久删除" aria-label="永久删除" className="danger" onClick={() => onDelete(site, true)}><Trash2 /></button></> : <button type="button" title="移入回收站" aria-label="移入回收站" className="danger" onClick={() => onDelete(site)}><Trash2 /></button>}
      </div>
      {moveControls}
    </article>
  );
}

function CategoryDropZone({ category, sites, children }: { category: Category; sites: AdminSite[]; children: React.ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: `cat-${category.id}`, data: { type: "category", categoryId: category.id } });
  return (
    <section ref={setNodeRef} className={`site-board-column${isOver ? " over" : ""}`}>
      <header style={{ borderColor: category.color }}><div><strong>{category.name}</strong><span>{sites.length} 个</span></div><Link2 size={17} /></header>
      <SortableContext items={sites.map((site) => `site-${site.id}`)} strategy={verticalListSortingStrategy}><div className="site-column-list">{children}</div></SortableContext>
    </section>
  );
}

export function SiteBoard({ categories, sites, checkingIds, onChange, onEdit, onCheck, onDelete, onRestore }: {
  categories: Category[];
  checkingIds: number[];
  sites: AdminSite[];
  onChange: (groups: Array<{ categoryId: number; siteIds: number[] }>, movedSites: AdminSite[]) => Promise<void>;
  onEdit: (site: AdminSite) => void;
  onCheck: (site: AdminSite) => void;
  onDelete: (site: AdminSite, permanent?: boolean) => void;
  onRestore: (site: AdminSite) => void;
}) {
  const { saving, save } = useOrderSaving();
  const dndId = useId();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const byCategory = useMemo(() => new Map(categories.map((category) => [category.id, sites.filter((site) => site.category.id === category.id && !site.deletedAt).sort((a, b) => a.position - b.position)])), [categories, sites]);
  const trash = sites.filter((site) => site.deletedAt);
  const board = useRef<HTMLDivElement>(null);
  const movedFocus = useRef<{ siteId: number; categoryId: number } | null>(null);

  useEffect(() => {
    const target = movedFocus.current;
    if (!target || !sites.some((site) => site.id === target.siteId && site.category.id === target.categoryId)) return;
    movedFocus.current = null;
    if (document.activeElement === document.body) {
      board.current?.querySelector<HTMLSelectElement>(`[data-move-site="${target.siteId}"]`)?.focus();
    }
  }, [sites]);

  function moveSite(site: AdminSite, destination: Category, to: number, restoreFocus = false) {
    const source = byCategory.get(site.category.id) ?? [];
    const from = source.findIndex(({ id }) => id === site.id);
    if (from < 0) return;

    const nextLists = new Map<number, AdminSite[]>();
    if (site.category.id === destination.id) {
      const index = Math.min(to, source.length - 1);
      if (index === from) return;
      nextLists.set(destination.id, arrayMove(source, from, index));
    } else {
      const destinationSites = [...(byCategory.get(destination.id) ?? [])];
      const extraCategories = site.categories.slice(1).filter(({ id }) => id !== destination.id);
      destinationSites.splice(to, 0, { ...site, category: destination, categories: [destination, ...extraCategories] });
      nextLists.set(site.category.id, source.filter(({ id }) => id !== site.id));
      nextLists.set(destination.id, destinationSites);
    }

    const groups = Array.from(nextLists, ([categoryId, list]) => ({ categoryId, siteIds: list.map(({ id }) => id) }));
    const movedSites = Array.from(nextLists.values()).flatMap((list) => list.map((item, position) => ({ ...item, position })));
    void save(async () => {
      if (restoreFocus) movedFocus.current = { siteId: site.id, categoryId: destination.id };
      try {
        await onChange(groups, movedSites);
      } catch (error) {
        movedFocus.current = null;
        throw error;
      }
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    const active = event.active.data.current;
    const target = event.over?.data.current;
    const site = sites.find(({ id }) => id === active?.siteId);
    const destination = categories.find(({ id }) => id === target?.categoryId);
    if (!site || !destination) return;
    const destinationSites = byCategory.get(destination.id) ?? [];
    const index = target?.type === "site" ? destinationSites.findIndex(({ id }) => id === target.siteId) : destinationSites.length;
    if (index >= 0) moveSite(site, destination, index);
  }

  return (
    <>
      <DndContext id={dndId} sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <div ref={board} className="site-board" aria-busy={saving}>{categories.map((category) => {
          const categorySites = byCategory.get(category.id) ?? [];
          return (
            <CategoryDropZone key={category.id} category={category} sites={categorySites}>
              {categorySites.map((site, index) => (
                <SortableSite key={site.id} site={site} checking={checkingIds.includes(site.id)} saving={saving} onEdit={onEdit} onCheck={onCheck} onDelete={onDelete} onRestore={onRestore}
                  moveControls={(
                    <div className="site-order-controls">
                      <OrderButtons name={site.nameZh} index={index} count={categorySites.length} saving={saving} onMove={(to) => moveSite(site, category, to)} />
                      <select data-move-site={site.id} aria-label={`移动 ${site.nameZh} 到分类`} value="" disabled={categories.length < 2} aria-disabled={saving} onChange={(event) => {
                        const destination = categories.find(({ id }) => id === Number(event.currentTarget.value));
                        if (destination && !saving) moveSite(site, destination, byCategory.get(destination.id)?.length ?? 0, event.currentTarget === document.activeElement);
                      }}>
                        <option value="">移动到分类</option>
                        {categories.filter(({ id }) => id !== category.id).map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
                      </select>
                    </div>
                  )}
                />
              ))}
            </CategoryDropZone>
          );
        })}</div>
      </DndContext>
      {trash.length > 0 && <section className="trash-section"><h3>回收站 · {trash.length}</h3>{trash.map((site) => <SortableSite key={site.id} site={site} onEdit={onEdit} onCheck={onCheck} onDelete={onDelete} onRestore={onRestore} />)}</section>}
    </>
  );
}
