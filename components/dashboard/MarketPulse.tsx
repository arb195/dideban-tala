import { Activity, ArrowDownRight, ArrowUpRight } from "lucide-react";
import { formatSignedPercent } from "@/lib/formatters";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";

/** Snapshot-only breadth: no invented multi-day history or forecast. */
export function MarketPulse({ data }: { data: MarketSnapshot }) {
  const assets: { name: string; asset: MarketAsset | null | undefined }[] = [
    { name: "طلا ۱۸ عیار", asset: data.gold18 }, { name: "طلا ۲۴ عیار", asset: data.gold24 },
    { name: "دلار", asset: data.usd }, { name: "یورو", asset: data.eur },
    { name: "سکه امامی", asset: data.coins.emami }, { name: "نیم‌سکه", asset: data.coins.half },
    { name: "ربع‌سکه", asset: data.coins.quarter }, { name: "درهم", asset: data.aed }
  ];
  const valid = assets.filter((entry): entry is {name: string; asset: MarketAsset} => !!entry.asset && !entry.asset.stale && !entry.asset.quality.length && typeof entry.asset.changePercent === "number" && Number.isFinite(entry.asset.changePercent));
  const winners = [...valid].sort((a,b) => b.asset.changePercent! - a.asset.changePercent!);
  const rise = valid.filter(item => item.asset.changePercent! > 0).length;
  const fall = valid.filter(item => item.asset.changePercent! < 0).length;
  const neutral = valid.length - rise - fall;
  const best = winners[0];
  const worst = winners[winners.length-1];
  return <section className="surface h-full p-5 sm:p-6" aria-labelledby="pulse-heading">
    <div className="section-head"><h2 id="pulse-heading"><Activity className="size-4 text-[var(--gold)]"/>نبض امروز بازار</h2><span className="text-[11.5px] text-[var(--muted)]">بر اساس تغییرات روزانه API</span></div>
    {valid.length ? <><div className="mt-5 flex items-end justify-between gap-4"><div><p className="text-[11.5px] text-[var(--muted)]">نمادهای دارای داده معتبر</p><p className="numeric mt-2 text-3xl font-black">{valid.length} <span className="text-sm font-medium text-[var(--muted)]">از {assets.length}</span></p></div><div className="text-left text-[12.5px]"><span className="text-[var(--positive)]">{rise} صعودی</span><span className="mx-2 text-[var(--border)]">|</span><span className="text-[var(--negative)]">{fall} نزولی</span>{neutral > 0 && <span className="mr-2 text-[var(--muted)]">{neutral} بدون تغییر</span>}</div></div><div className="pulse-bar mt-4" aria-label={`صعودی ${rise}، نزولی ${fall}، بدون تغییر ${neutral}`}><div className="pulse-up bar-grow" style={{width:`${rise / valid.length * 100}%`}}/><div className="pulse-down bar-grow" style={{width:`${fall / valid.length * 100}%`}}/></div><div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="pulse-leader"><ArrowUpRight size={16} className={best.asset.changePercent! >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]"}/><div><p className="text-[11.5px] text-[var(--muted)]">{best.asset.changePercent! > 0 ? "بیشترین رشد" : "کمترین افت / بدون رشد"}</p><p className="mt-1 text-xs font-bold">{best.name}</p></div><span className={`numeric mr-auto text-xs font-bold ${best.asset.changePercent! >= 0 ? "text-[var(--positive)]" : "text-[var(--negative)]"}`}>{formatSignedPercent(best.asset.changePercent)}</span></div><div className="pulse-leader"><ArrowDownRight size={16} className={worst.asset.changePercent! < 0 ? "text-[var(--negative)]" : "text-[var(--positive)]"}/><div><p className="text-[11.5px] text-[var(--muted)]">{worst.asset.changePercent! < 0 ? "بیشترین افت" : "کمترین رشد / بدون افت"}</p><p className="mt-1 text-xs font-bold">{worst.name}</p></div><span className={`numeric mr-auto text-xs font-bold ${worst.asset.changePercent! < 0 ? "text-[var(--negative)]" : "text-[var(--positive)]"}`}>{formatSignedPercent(worst.asset.changePercent)}</span></div></div></> : <p className="mt-5 text-xs leading-7 text-[var(--warning)]">داده قابل اتکایی برای خلاصه تغییرات روز در دسترس نیست.</p>}
    <p className="mt-4 text-[11.5px] leading-6 text-[var(--muted)]">این شاخص، تعداد نمادهای منتخب با رشد یا افت روزانه را نشان می‌دهد؛ پیش‌بینی روند آینده نیست.</p>
  </section>;
}
