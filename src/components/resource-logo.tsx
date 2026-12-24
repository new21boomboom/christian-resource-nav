"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useState } from "react";

declare const __CARD_THUMBNAILS__: boolean;

// Only Vite builds generate 108px variants for the 54px catalog cards.
function cardSources(path: string) {
  if (typeof __CARD_THUMBNAILS__ === "undefined" || !__CARD_THUMBNAILS__ ||
    !/^\/site-logos\/[\w-]+-[a-f0-9]{12}\.webp$/.test(path)) return;
  const small = path.replace("/site-logos/", "/site-logos/card-v1/");
  return small + " 1x, " + small + " 2x, " + path + " 3x";
}

export function ResourceLogo({ name, path, className, eager = false }: {
  name: string;
  path?: string | null;
  className: string;
  eager?: boolean;
}) {
  const [failedPath, setFailedPath] = useState<string | null>(null);
  const checkImage = useCallback((image: HTMLImageElement | null) => {
    if (path && image?.complete && !image.naturalWidth) setFailedPath(path);
  }, [path]);
  const hasImage = Boolean(path && path !== failedPath);

  return (
    <div className={`resource-logo ${className}`} data-fallback={!hasImage || undefined} aria-hidden="true">
      {hasImage ? (
        <img ref={checkImage} src={path ?? undefined} srcSet={path && className === "site-logo" ? cardSources(path) : undefined} alt={name} loading={eager ? "eager" : "lazy"}
          decoding="async" onError={() => setFailedPath(path ?? null)} />
      ) : <span>{Array.from(name.trim())[0] ?? "?"}</span>}
    </div>
  );
}
