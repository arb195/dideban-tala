import Image from "next/image";
import { cn } from "@/lib/utils";

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="flex items-center gap-3" aria-label="دیدبان طلا">
      <div
        className={cn(
          "relative shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-black",
          compact ? "size-11" : "size-11 sm:size-12"
        )}
      >
        <Image
          src="/branding/mark.png"
          alt=""
          fill
          sizes={compact ? "48px" : "64px"}
          className="object-cover"
          priority
        />
      </div>
      {!compact ? (
        <div>
          <p className="text-base font-black tracking-tight sm:text-lg">دیدبان طلا</p>
          <p className="mt-0.5 text-[12.5px] text-[var(--muted)]">رصد بازار و تحلیل فرصت</p>
        </div>
      ) : null}
    </div>
  );
}
