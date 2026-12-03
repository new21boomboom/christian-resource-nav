"use client";

import { useEffect, useMemo, useState } from "react";
import {
  DndContext, PointerSensor, closestCenter, useDroppable, useSensor, useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext, arrayMove, useSortable, verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Edit3, GripVertical, Link2, RotateCcw, Trash2, Wifi } from "lucide-react";
import { HealthIndicator } from "@/components/health-indicator";
import type { Category, AdminSite } from "@/lib/types";

export function SortableAdminList<T extends { id: number }>({
  items,
  render,
  onChange,
}: {
  items: T[];
  render: (item: T) => React.ReactNode;
  onChange: (items: T[]) => void | Promise<void>;
}) {
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  function onDragEnd(event: DragEndEvent) {
    if (!event.over || event.active.id === event.over.id) return;
    const oldIndex = items.findIndex((item) => item.id === Number(event.active.id));
    const newIndex = items.findIndex((item) => item.id === Number(event.over?.id));
    if (oldIndex >= 0 && newIndex >= 0) void onChange(arrayMove(items, oldIndex, newIndex));
  }
  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={items.map((item) => item.id)} strategy={verticalListSortingStrategy}>
        <div className="sortable-admin-list">{items.map((item) => <SortableAdminRow key={item.id} id={item.id}>{render(item)}</SortableAdminRow>)}</div>
      </SortableContext>
    </DndContext>
  );
}

function SortableAdminRow({ id, children }: { id: number; children: React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <div ref={setNodeRef} className={`sortable-admin-row${isDragging ? " dragging" : ""}`} style={{ transform: CSS.Transform.toString(transform), transition }}>
      <button className="drag-handle" type="button" {...attributes} {...listeners} aria-label="拖动排序"><GripVertical /></button>
      {children}
    </div>
  );
}

function SortableSite({ site, checking, onEdit, onCheck, onDelete, onRestore }: {
  site: AdminSite;
  checking?: boolean;
  onEdit: (site: AdminSite) => void;
  onCheck: (site: AdminSite) => void;
  onDelete: (site: AdminSite, permanent?: boolean) => void;
  onRestore: (site: AdminSite) => void;
}) {
  const id = `site-${site.id}`;
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id, data: { type: "site", siteId: site.id, categoryId: site.category.id } });
  return (
    <article ref={setNodeRef} className={`admin-site-row${isDragging ? " dragging" : ""}${site.deletedAt ? " deleted" : ""}`} style={{ transform: CSS.Transform.toString(transform), transition }}>
      <button className="drag-handle" type="button" {...attributes} {...listeners} aria-label="拖动网站"><GripVertical /></button>
      <div className="admin-site-logo">{site.nameZh.slice(0, 1)}</div>
      <div className="admin-site-copy"><strong>{site.nameZh}</strong><span>{site.url}</span><small>{site.published ? "已发布" : "未发布"} · {site.featured ? "推荐" : "普通"}</small>{site.categories.length > 1 && <small>亦收录于 {site.categories.slice(1).map(({ name }) => name).join("、")}</small>}{!site.deletedAt && <div className="admin-site-health"><HealthIndicator site={site} compact /><small>连续自动失败 {site.healthConsecutiveFailures} 次</small></div>}</div>
      <div className="row-actions">
        {!site.deletedAt && <><button type="button" title="手动探测" aria-label="手动探测" disabled={checking} onClick={() => onCheck(site)}><Wifi /></button><button type="button" title="编辑" onClick={() => onEdit(site)}><Edit3 /></button></>}
        {site.deletedAt ? <><button type="button" title="恢复" onClick={() => onRestore(site)}><RotateCcw /></button><button type="button" title="永久删除" className="danger" onClick={() => onDelete(site, true)}><Trash2 /></button></> : <button type="button" title="移入回收站" className="danger" onClick={() => onDelete(site)}><Trash2 /></button>}
      </div>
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
  onChange: (groups: Array<{ categoryId: number; siteIds: number[] }>, movedSites: AdminSite[]) => void | Promise<void>;
  onEdit: (site: AdminSite) => void;
  onCheck: (site: AdminSite) => void;
  onDelete: (site: AdminSite, permanent?: boolean) => void;
  onRestore: (site: AdminSite) => void;
}) {
  const [localSites, setLocalSites] = useState(sites);
  // Keep optimistic drag state aligned with the latest server snapshot.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setLocalSites(sites), [sites]);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));
  const byCategory = useMemo(() => new Map(categories.map((category) => [category.id, localSites.filter((site) => site.category.id === category.id && !site.deletedAt).sort((a, b) => a.position - b.position)])), [categories, localSites]);
  const trash = localSites.filter((site) => site.deletedAt);

  function handleDragEnd(event: DragEndEvent) {
    const activeId = Number(String(event.active.id).replace("site-", ""));
    if (!event.over || !activeId) return;
    const sourceSite = localSites.find((site) => site.id === activeId);
    if (!sourceSite) return;
    const overText = String(event.over.id);
    const overSite = overText.startsWith("site-") ? localSites.find((site) => site.id === Number(overText.replace("site-", ""))) : null;
    const destinationId = overSite?.category.id ?? Number(overText.replace("cat-", ""));
    if (!destinationId) return;
    const sourceList = [...(byCategory.get(sourceSite.category.id) ?? [])];
    const destinationList = sourceSite.category.id === destinationId ? sourceList : [...(byCategory.get(destinationId) ?? [])];
    const sourceIndex = sourceList.findIndex((site) => site.id === activeId);
    const destinationIndex = overSite ? Math.max(destinationList.findIndex((site) => site.id === overSite.id), 0) : destinationList.length;
    const nextLists = new Map(byCategory);
    if (sourceSite.category.id === destinationId) {
      nextLists.set(destinationId, arrayMove(sourceList, sourceIndex, destinationIndex));
    } else {
      sourceList.splice(sourceIndex, 1);
      const destinationCategory = categories.find((category) => category.id === destinationId)!;
      destinationList.splice(destinationIndex, 0, { ...sourceSite, category: destinationCategory, categories: [destinationCategory, ...sourceSite.categories.slice(1).filter(({ id }) => id !== destinationCategory.id)] });
      nextLists.set(sourceSite.category.id, sourceList);
      nextLists.set(destinationId, destinationList);
    }
    const reordered = categories.flatMap((category) => (nextLists.get(category.id) ?? []).map((site, position) => ({ ...site, category, position })));
    setLocalSites([...reordered, ...trash]);
    const groups = categories.map((category) => ({ categoryId: category.id, siteIds: (nextLists.get(category.id) ?? []).map((site) => site.id) }));
    void onChange(groups, [...reordered, ...trash]);
  }

  return (
    <>
      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <div className="site-board">{categories.map((category) => {
          const categorySites = byCategory.get(category.id) ?? [];
          return <CategoryDropZone key={category.id} category={category} sites={categorySites}>{categorySites.map((site) => <SortableSite key={site.id} site={site} checking={checkingIds.includes(site.id)} onEdit={onEdit} onCheck={onCheck} onDelete={onDelete} onRestore={onRestore} />)}</CategoryDropZone>;
        })}</div>
      </DndContext>
      {trash.length > 0 && <section className="trash-section"><h3>回收站 · {trash.length}</h3>{trash.map((site) => <SortableSite key={site.id} site={site} onEdit={onEdit} onCheck={onCheck} onDelete={onDelete} onRestore={onRestore} />)}</section>}
    </>
  );
}
