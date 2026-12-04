"use client";

/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { mainlandAccessLabels } from "@/lib/site-status";
import type { MainlandAccessStatus, Category, SiteDetail, TagGroup } from "@/lib/types";

interface FormState {
  nameZh: string;
  nameOriginal: string;
  slug: string;
  url: string;
  shortDescription: string;
  description: string;
  logoPath: string;
  imagePath: string;
  categoryId: number;
  extraCategoryIds: number[];
  googlePlayUrl: string;
  appStoreUrl: string;
  tagIds: number[];
  mainlandAccessStatus: MainlandAccessStatus;
  mainlandAccessNote: string;
  featured: boolean;
  published: boolean;
}

function initialState(categories: Category[], site?: SiteDetail | null): FormState {
  return {
    nameZh: site?.nameZh || "",
    nameOriginal: site?.nameOriginal || "",
    slug: site?.slug || "",
    url: site?.url || "https://",
    shortDescription: site?.shortDescription || "",
    description: site?.description || "",
    logoPath: site?.logoPath || "",
    imagePath: site?.imagePath || "",
    categoryId: site?.category.id || categories[0]?.id || 0,
    extraCategoryIds: site?.categories.slice(1).map(({ id }) => id) ?? [],
    googlePlayUrl: site?.googlePlayUrl ?? "",
    appStoreUrl: site?.appStoreUrl ?? "",
    tagIds: site?.tags.map((tag) => tag.id) || [],
    mainlandAccessStatus: site?.mainlandAccessStatus || "UNTESTED",
    mainlandAccessNote: site?.mainlandAccessNote || "",
    featured: site?.featured || false,
    published: site?.published ?? true,
  };
}

export function SiteFormModal({ site, categories, tagGroups, onClose, onSaved }: {
  site: SiteDetail | null;
  categories: Category[];
  tagGroups: TagGroup[];
  onClose: () => void;
  onSaved: () => void | Promise<void>;
}) {
  const [form, setForm] = useState(() => initialState(categories, site));
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<"logoPath" | "imagePath" | null>(null);
  const [error, setError] = useState("");
  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function upload(file: File, field: "logoPath" | "imagePath") {
    setUploading(field);
    setError("");
    try {
      const body = new FormData();
      body.set("file", file);
      const response = await fetch("/api/admin/upload", { method: "POST", body });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error?.message || "上传失败");
      set(field, result.data.path);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "上传失败");
    } finally {
      setUploading(null);
    }
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const payload = {
        ...form,
        nameOriginal: form.nameOriginal || null,
        logoPath: form.logoPath || null,
        imagePath: form.imagePath || null,
        googlePlayUrl: form.googlePlayUrl.trim() || null,
        appStoreUrl: form.appStoreUrl.trim() || null,
        slug: form.slug || undefined,
      };
      const response = await fetch(site ? `/api/admin/sites/${site.id}` : "/api/admin/sites", {
        method: site ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result = await response.json();
      if (!response.ok || !result.ok) throw new Error(result.error?.message || "保存失败");
      await onSaved();
      onClose();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "保存失败");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="modal-layer" role="dialog" aria-modal="true" aria-label={site ? "编辑网站" : "新增网站"}>
      <button className="modal-backdrop" type="button" onClick={onClose} aria-label="关闭" />
      <form className="site-form-modal" onSubmit={submit}>
        <header><div><span>SITE EDITOR</span><h2>{site ? "编辑网站" : "新增网站"}</h2></div><button type="button" aria-label="关闭网站编辑" onClick={onClose}><X /></button></header>
        <div className="form-scroll">
          <div className="form-grid two">
            <label><span>中文名称 *</span><input value={form.nameZh} onChange={(event) => set("nameZh", event.target.value)} required /></label>
            <label><span>英文或原文名称</span><input value={form.nameOriginal} onChange={(event) => set("nameOriginal", event.target.value)} /></label>
          </div>
          <div className="form-grid two">
            <label><span>官方网址 *</span><input type="url" value={form.url} onChange={(event) => set("url", event.target.value)} required /></label>
            <label><span>固定 Slug</span><input value={form.slug} onChange={(event) => set("slug", event.target.value)} placeholder="留空则自动生成" /></label>
          </div>
          <label><span>一句话简介 *</span><input maxLength={180} value={form.shortDescription} onChange={(event) => set("shortDescription", event.target.value)} required /></label>
          <label><span>详细介绍 *</span><textarea rows={5} value={form.description} onChange={(event) => set("description", event.target.value)} required /></label>
          <div className="form-grid two">
            <label><span>主分类 *</span><select value={form.categoryId} onChange={(event) => {
              const categoryId = Number(event.target.value);
              setForm((current) => ({ ...current, categoryId, extraCategoryIds: current.extraCategoryIds.filter((id) => id !== categoryId) }));
            }}>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
            <label><span>可否直连</span><select value={form.mainlandAccessStatus} onChange={(event) => set("mainlandAccessStatus", event.target.value as MainlandAccessStatus)}>{Object.entries(mainlandAccessLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
          </div>
          <div className="form-grid two">
            <label><span>直连说明</span><input value={form.mainlandAccessNote} onChange={(event) => set("mainlandAccessNote", event.target.value)} placeholder="例如：首页可打开，视频未验证" /></label>
          </div>
          <fieldset className="extra-category-picker">
            <legend>其他分类（可多选）</legend>
            {categories.filter(({ id }) => id !== form.categoryId).map(({ id, name }) => (
              <label key={id}>
                <input type="checkbox" checked={form.extraCategoryIds.includes(id)} onChange={(event) => {
                  set("extraCategoryIds", event.target.checked ? [...form.extraCategoryIds, id] : form.extraCategoryIds.filter((item) => item !== id));
                }} />
                {name}
              </label>
            ))}
          </fieldset>
          <div className="form-grid two">
            <label><span>Google Play 链接</span><input type="url" value={form.googlePlayUrl} onChange={(event) => set("googlePlayUrl", event.target.value)} /></label>
            <label><span>App Store 链接</span><input type="url" value={form.appStoreUrl} onChange={(event) => set("appStoreUrl", event.target.value)} /></label>
          </div>
          <section className="logo-upload"><div className="logo-preview">{form.logoPath ? <img src={form.logoPath} alt="Logo预览" /> : <ImagePlus />}</div><div><strong>网站 Logo</strong><p>PNG、JPEG、WebP 或 ICO，最大 2MB。</p><label className="file-button">{uploading === "logoPath" ? "上传中…" : "选择图片"}<input type="file" accept="image/png,image/jpeg,image/webp,image/x-icon" disabled={Boolean(uploading)} onChange={(event) => event.target.files?.[0] && void upload(event.target.files[0], "logoPath")} /></label></div></section>
          <section className="logo-upload resource-image-upload">
            <div className="logo-preview">
              {form.imagePath ? <img src={form.imagePath} alt="介绍配图预览" /> : <ImagePlus />}
            </div>
            <div>
              <strong>资源介绍配图</strong>
              <p>PNG、JPEG 或 WebP，最大 2MB。</p>
              <label className="file-button">
                {uploading === "imagePath" ? "上传中…" : form.imagePath ? "更换配图" : "上传配图"}
                <input type="file" accept="image/png,image/jpeg,image/webp" disabled={Boolean(uploading)} onChange={(event) => {
                  const file = event.currentTarget.files?.[0];
                  if (file) void upload(file, "imagePath");
                  event.currentTarget.value = "";
                }} />
              </label>
              {form.imagePath && (
                <button type="button" className="remove-resource-image" disabled={Boolean(uploading)} onClick={() => set("imagePath", "")}>移除配图</button>
              )}
            </div>
          </section>
          <section className="tag-editor"><h3>标签</h3>{tagGroups.map((group) => <div className="tag-editor-group" key={group.id}><strong>{group.name}</strong><div>{group.tags.map((tag) => <label key={tag.id} className={form.tagIds.includes(tag.id) ? "tag-checkbox checked" : "tag-checkbox"}><input type="checkbox" checked={form.tagIds.includes(tag.id)} onChange={() => set("tagIds", form.tagIds.includes(tag.id) ? form.tagIds.filter((id) => id !== tag.id) : [...form.tagIds, tag.id])} />{tag.name}</label>)}</div></div>)}</section>
          <div className="toggle-row"><label><input type="checkbox" checked={form.featured} onChange={(event) => set("featured", event.target.checked)} />编辑推荐</label><label><input type="checkbox" checked={form.published} onChange={(event) => set("published", event.target.checked)} />公开发布</label></div>
          {error && <p className="form-error">{error}</p>}
        </div>
        <footer><button type="button" className="secondary" onClick={onClose}>取消</button><button type="submit" disabled={busy || Boolean(uploading)}>{busy && <LoaderCircle className="spin" />}保存网站</button></footer>
      </form>
    </div>
  );
}
