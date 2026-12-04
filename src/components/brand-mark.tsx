import Image from "next/image";
import Link from "next/link";
import { defaultSiteName } from "@/lib/constants";

export function BrandMark({ name = defaultSiteName, compact = false }: { name?: string; compact?: boolean }) {
  return (
    <Link href="/" className="brand-mark" aria-label={`${name}首页`}>
      <span className={compact ? "brand-icon compact" : "brand-icon"} aria-hidden="true">
        <Image src="/brand/aifamily-logo.svg?v=3" alt="" width={48} height={48} priority unoptimized />
      </span>
      <span className="brand-copy">
        <strong>{name}</strong>
        {!compact && <small>基督教资源导航</small>}
      </span>
    </Link>
  );
}
