"use client";

import Link from "next/link";
import { ArrowUpLeft, ArrowLeftRight, ShieldCheck } from "lucide-react";
import { MarketLayout } from "@/components/layout/MarketLayout";
import { MarketConverter } from "@/components/converter/MarketConverter";
import { PageIntro } from "@/components/layout/PageIntro";
import { CONVERSION_CATALOG, CONVERSION_GROUP_NAMES, quoteInToman, type ConversionGroup } from "@/lib/conversion/catalog";
import type { MarketSnapshot } from "@/lib/market/types";

export function ConvertPageClient({ initialData }: { initialData?: MarketSnapshot }) {
  return <MarketLayout initialData={initialData}>{data => <>
    <PageIntro kicker="ابزارهای دیدبان · مبدل واحدها" title="مبدل قیمت و ارزش" description="هر نماد را بر پایه نرخ معتبر بازار به نماد دیگر تبدیل کنید؛ از تومان و ارز تا طلا، سکه و رمزارز." icon={ArrowLeftRight}/>
    <section className="calculator-section" aria-label="ماشین حساب تبدیل واحد">
      {/* <div className="calculator-section-header"><div>
        <p className="text-xs text-[var(--gold)]">ماشین‌حساب</p>
        <h2>محاسبه و تبدیل واحدها</h2>
        <p>مقدار، نماد مبدأ و مقصد را مشخص کنید. نتیجه به‌صورت لحظه‌ای با آخرین داده موجود محاسبه می‌شود.</p>
        </div>
        </div> */}
        <MarketConverter snapshot={data} initialFrom="IRT" initialTo="USD" /></section>
    <div className="stagger mt-5 grid gap-4 lg:grid-cols-[1.35fr_.65fr]">
      <section className="surface p-5 sm:p-6"><div className="section-head"><h2>نمادهای قابل تبدیل</h2><span className="text-[12.5px] text-[var(--muted)]">{CONVERSION_CATALOG.length} نماد</span></div><div className="mt-4 divide-y divide-[var(--border-soft)]">{(["money","gold","coin","crypto"] as ConversionGroup[]).map(group => <div className="py-4 first:pt-0 last:pb-0" key={group}><h3 className="mb-3 text-xs font-bold text-[var(--gold-soft)]">{CONVERSION_GROUP_NAMES[group]}</h3><div className="flex flex-wrap gap-2">{CONVERSION_CATALOG.filter(item=>item.group===group).map(item=>{const available = item.id==="IRT" || quoteInToman(data,item.id).priceInToman!==null; return <span key={item.id} title={available?item.label:`${item.label} — نرخ نامعتبر یا ناموجود`} className={`rounded-lg border px-3 py-2 text-xs ${available?"border-[var(--border)] bg-[var(--surface-2)] text-[var(--text)]":"border-[var(--border-soft)] text-[var(--muted)] opacity-50"}`}>{item.short}</span>})}</div></div>)}</div></section>
      <section className="surface p-5 sm:p-6"><div className="section-head"><h2><ShieldCheck size={16} className="text-[var(--gold)]"/>روش محاسبه</h2></div><div className="mt-6 divide-y divide-[var(--border-soft)] text-xs leading-8"><p className="pb-4 text-[var(--muted)]"><strong className="block text-[var(--text)]">نرخ تومانی</strong>قیمت‌های تومانی از منبع دریافت می‌شوند و با اندازه هر واحد نرمال می‌شوند.</p><p className="py-4 text-[var(--muted)]"><strong className="block text-[var(--text)]">نمادهای دلاری</strong>رمزارزها و انس جهانی از نرخ دلار آزاد برای برآورد ارزش تومانی استفاده می‌کنند.</p><p className="pt-4 text-[var(--muted)]"><strong className="block text-[var(--text)]">کنترل اعتبار</strong>اگر نرخ نامعتبر، قدیمی یا بدون واحد مشخص باشد، نتیجه محاسبه نمی‌شود.</p></div><Link href="/" className="section-link mt-6 inline-flex">بازگشت به بازار طلا <ArrowUpLeft size={14}/></Link></section>
    </div>
  </>}</MarketLayout>;
}
