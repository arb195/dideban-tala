import Link from "next/link";
import { Coins, ArrowUpLeft } from "lucide-react";
import { Amount } from "@/components/ui/Amount";
import { Hint } from "@/components/ui/Hint";
import { calculateCoinPremium } from "@/lib/analysis/market-insights";
import { formatSignedPercent } from "@/lib/formatters";
import type { MarketAsset, MarketSnapshot } from "@/lib/market/types";

function CoinItem({ title, asset, bubble }: { title: string; asset: MarketAsset | null | undefined; bubble: MarketAsset | null | undefined }) {
  const premium = calculateCoinPremium(asset, bubble);
  return <Link href="/coins" className="coin-tile" aria-label={`${title}، مشاهده در تابلوی سکه`}>
    <p className="text-xs font-bold">{title}</p>
    <Amount value={asset?.price} className="mt-2 flex text-sm font-black sm:text-base"/>
    <p className="mt-2 flex flex-wrap items-baseline gap-1.5 text-[12.5px] text-[var(--muted)]">حباب: <Amount value={bubble?.price} signed className={bubble?.price == null ? "text-[var(--text)]" : bubble.price > 0 ? "text-[var(--sell)]" : "text-[var(--buy)]"}/></p>
    <p className="mt-1 text-[12.5px] font-semibold text-[var(--gold-soft)]">{premium ? <span className="numeric">{formatSignedPercent(premium.percent)}</span> : <span className="text-[var(--muted)]">درصد نامشخص</span>}</p>
  </Link>;
}

export function CoinGrid({ coins }: { coins: MarketSnapshot["coins"] }) {
  return <section className="surface p-4 sm:p-5" aria-labelledby="coins-title">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-center gap-2"><Coins className="size-4 text-[var(--gold)]" aria-hidden="true"/><h2 id="coins-title" className="text-sm font-bold">سکه و حباب سکه</h2><Hint text="حباب یعنی اختلاف قیمت بازار سکه با ارزش طلای به‌کاررفته در آن. حباب مثبت بالا یعنی سکه گران‌تر از ارزش ذاتی‌اش معامله می‌شود." /></div>
      <Link href="/coins" className="section-link">تحلیل کامل <ArrowUpLeft className="size-3.5" aria-hidden="true"/></Link>
    </div>
    <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
      <CoinItem title="سکه امامی" asset={coins.emami} bubble={coins.emamiBubble}/>
      <CoinItem title="بهار آزادی" asset={coins.bahar} bubble={coins.baharBubble}/>
      <CoinItem title="نیم سکه" asset={coins.half} bubble={coins.halfBubble}/>
      <CoinItem title="ربع سکه" asset={coins.quarter} bubble={coins.quarterBubble}/>
      <CoinItem title="سکه گرمی" asset={coins.gerami} bubble={coins.geramiBubble}/>
    </div>
    <p className="mt-3 text-[11.5px] text-[var(--muted)]">درصد حباب فقط برای داده‌های قابل اتکا محاسبه می‌شود.</p>
  </section>;
}
