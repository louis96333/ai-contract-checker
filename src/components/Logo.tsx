import Link from "next/link";
import { BRAND } from "@/lib/brand";

/** 印章風格的品牌標誌 */
export function Seal({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`relative grid shrink-0 place-items-center rounded-[7px] bg-forest font-serif text-[15px] font-bold text-paper ${className}`}
    >
      <span className="absolute inset-[3px] rounded-[4px] border border-paper/35" />
      約
    </span>
  );
}

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="group flex items-center gap-2.5">
      <Seal />
      <span className="flex items-baseline gap-1.5">
        <span className="font-serif text-lg font-semibold tracking-wide text-ink">{BRAND.name}</span>
        <span className="text-xs font-medium tracking-[0.18em] text-muted uppercase">{BRAND.latin}</span>
      </span>
    </Link>
  );
}
