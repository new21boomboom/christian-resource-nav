"use client";

/* eslint-disable @next/next/no-img-element */

import { useState } from "react";
import { ImagePlus, LoaderCircle, X } from "lucide-react";
import { mainlandAccessLabels } from "@/lib/site-status";
import type { MainlandAccessStatus, Category, AdminSite, TagGroup } from "@/lib/types";
import "./site-form-modal.css";

type ImageField = "imagePaths" | "imagePathsEn";
type UploadField = ImageField | "logoPath";

interface FormState {
  nameZh: string;
  nameOriginal: string;
  slug: string;
  url: string;
  urlEn: string;
  shortDescription: string;
  description: string;
  logoPath: string;
  imagePaths: string[];
  imagePathsEn: string[];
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

function initialState(categories: Category[], site?: AdminSite | null): FormState {
  return {
    nameZh: site?.nameZh || "",
    nameOriginal: site?.nameOriginal || "",
    slug: site?.slug || "",
    url: site?.url || "https://",
    urlEn: site?.urlEn ?? "",
    shortDescription: site?.shortDescription || "",
    description: site?.description || "",
    logoPath: site?.logoPath || "",
    imagePaths: site?.imagePaths?.length ? [...site.imagePaths] : site?.imagePath ? [site.imagePath] : [],
    imagePathsEn: [...(site?.imagePathsEn ?? [])],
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
  site: AdminSite | null;
  categories: Category[];
  tagGroups: TagGroup[];
  onClose: () => void;
  onSaved: () => void | Promise<void>;
}) {
  const [form, setForm] = useState(() => initialState(categories, site));
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState<UploadField | null>(null);
  const [imageField, setImageField] = useState<ImageField>("imagePaths");
  const currentImages = form[imageField];
  const [autoCompress, setAutoCompress] = useState(true);
  const [error, setError] = useState("");
  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function asWebp(file: File, forceWebp = false) {
    if (!forceWebp && file.type === "image/webp") return file;
    const bitmap = await createImageBitmap(file);
    if (bitmap.width * bitmap.height > 40_000_000) {
      bitmap.close();
      throw new Error("图片尺寸过大，请先缩小后再上传");
    }
    const scale = Math.min(1, 2400 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")?.drawImage(bitmap, 0, 0);
    bitmap.close();
    const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob((value) => value
      ? resolve(value) : reject(new Error("图片压缩失败")), "image/webp", 0.8));
    const converted = new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.webp`, { type: "image/webp" });
    return converted.size < file.size ? converted : file;
  }

  async function saveImage(file: File, field: UploadField, replacePath?: string, forceWebp = false) {
    const uploadFile = autoCompress || forceWebp ? await asWebp(file, forceWebp) : file;
    const body = new FormData();
    body.set("file", uploadFile);
    const response = await fetch("/api/admin/upload", { method: "POST", body });
    const result = await response.json();
    if (!response.ok || !result.ok) throw new Error(result.error?.message || "上传失败");
    const path = String(result.data.path);
    if (field === "logoPath") set(field, path);
    else setForm((current) => ({
      ...current,
      [field]: [...new Set(replacePath
        ? current[field].map((item) => item === replacePath ? path : item)
        : [...current[field], path])],
    }));
  }

  async function withUpload(field: UploadField, action: () => Promise<void>) {
    setUploading(field);
    setError("");
    try {
      await action();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "上传失败");
    } finally {
      setUploading(null);
    }
  }

  function compressExisting(path: string, field: UploadField) {
    return withUpload(field, async () => {
      const response = await fetch(path);
      if (!response.ok) throw new Error("读取图片失败");
      const blob = await response.blob();
      await saveImage(new File([blob], path.split("/").pop() || "image", { type: blob.type }), field, path, true);
    });
  }

  async function uploadImages(files: File[]) {
    if (!files.length) return;
    if (files.length + currentImages.length > 10) {
      setError("最多上传 10 张介绍配图");
      return;
    }
    await withUpload(imageField, async () => {
      for (const file of files) await saveImage(file, imageField);
    });
  }

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (uploading || busy) return;
    setBusy(true);
    setError("");
    try {
      const payload = {
        ...form,
        nameOriginal: form.nameOriginal || null,
        logoPath: form.logoPath || null,
        imagePath: form.imagePaths[0] || null,
        urlEn: form.urlEn.trim() || null,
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
          <label><span>英文官方网址</span><input type="url" value={form.urlEn} onChange={(event) => set("urlEn", event.target.value)} placeholder="留空时使用上面的官方网址" /></label>
          <label><span>一句话简介 *</span><input maxLength={180} value={form.shortDescription} onChange={(event) => set("shortDescription", event.target.value)} required /></label>
          <label><span>详细介绍 *</span><textarea rows={5} value={form.description} onChange={(event) => set("description", event.target.value)} required /></label>
          <div className="form-grid two">
            <label><span>主分类 *</span><select value={form.categoryId} onChange={(event) => {
              const categoryId = Number(event.target.value);
              setForm((current) => ({ ...current, categoryId, extraCategoryIds: current.extraCategoryIds.filter((id) => id !== categoryId) }));
            }}>{categories.map((category) => <option value={category.id} key={category.id}>{category.name}</option>)}</select></label>
            <label><span>可否直连</span><select value={form.mainlandAccessStatus} onChange={(event) => set("mainlandAccessStatus", event.target.value as MainlandAccessStatus)}>{Object.entries(mainlandAccessLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select></label>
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
          <label className="image-compress-toggle"><input type="checkbox" checked={autoCompress} onChange={(event) => setAutoCompress(event.target.checked)} />上传图片时自动压缩为 WebP</label>
          <section className="logo-upload logo-upload-tools">
            <div className="logo-preview">{form.logoPath ? <img src={form.logoPath} alt="Logo预览" /> : <ImagePlus />}</div>
            <div><strong>网站 Logo</strong><p>PNG、JPEG、WebP 或 ICO，最大 2MB。</p>
              <label className="file-button">{uploading === "logoPath" ? "处理中…" : "选择图片"}<input type="file" accept="image/png,image/jpeg,image/webp,image/x-icon" disabled={Boolean(uploading)} onChange={(event) => { const file = event.target.files?.[0]; if (file) void withUpload("logoPath", () => saveImage(file, "logoPath")); event.currentTarget.value = ""; }} /></label>
              {form.logoPath && !form.logoPath.toLowerCase().endsWith(".webp") && <button type="button" className="remove-resource-image" disabled={Boolean(uploading)} onClick={() => void compressExisting(form.logoPath, "logoPath")}>压缩为 WebP</button>}
            </div>
          </section>
          <section className="resource-image-editor">
            <strong>资源介绍配图</strong>
            <div className="resource-image-language" role="group" aria-label="配图语言">
              <button type="button" aria-pressed={imageField === "imagePaths"} onClick={() => setImageField("imagePaths")}>中文版（{form.imagePaths.length}）</button>
              <button type="button" aria-pressed={imageField === "imagePathsEn"} onClick={() => setImageField("imagePathsEn")}>英文版（{form.imagePathsEn.length}）</button>
            </div>
            <div className="resource-image-heading"><div>
              <p>{imageField === "imagePaths" ? "简体和繁体中文页面共用。" : "英文页面优先使用这里的配图，留空时沿用中文版配图。"}</p>
              <p>最多 10 张，每张最大 2 MB。</p>
            </div>
              <label className="file-button">{uploading === imageField ? "处理中…" : "添加图片"}<input type="file" multiple accept="image/png,image/jpeg,image/webp" disabled={Boolean(uploading) || currentImages.length >= 10} onChange={(event) => {
                const files = [...(event.currentTarget.files ?? [])];
                void uploadImages(files);
                event.currentTarget.value = "";
              }} /></label>
            </div>
            {currentImages.length > 0 && <div className="resource-image-list">{currentImages.map((path, index) => (
              <div className="resource-image-item" key={`${path}-${index}`}>
                <img src={path} alt={`介绍配图 ${index + 1}`} />
                <span>图片 {index + 1}</span>
                <div>
                  {!path.toLowerCase().endsWith(".webp") && <button type="button" disabled={Boolean(uploading)} onClick={() => void compressExisting(path, imageField)}>压缩为 WebP</button>}
                  <button type="button" disabled={Boolean(uploading)} onClick={() => set(imageField, currentImages.filter((_, itemIndex) => itemIndex !== index))}>移除</button>
                </div>
              </div>
            ))}</div>}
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
