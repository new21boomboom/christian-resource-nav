"use client";

/* eslint-disable @next/next/no-img-element */
import { useCallback, useState } from "react";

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
        <img ref={checkImage} src={path ?? undefined} alt="" loading={eager ? "eager" : "lazy"}
          decoding="async" onError={() => setFailedPath(path ?? null)} />
      ) : <span>{Array.from(name.trim())[0] ?? "?"}</span>}
    </div>
  );
}
