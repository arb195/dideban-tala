"use client";

import Link from "next/link";
import { useMemo, useRef, useState, type ChangeEvent } from "react";
import { AlertTriangle, ArrowLeftRight, ArrowUpLeft, Check, Copy, Info } from "lucide-react";
import { CONVERSION_CATALOG, CONVERSION_GROUP_NAMES, convertMarketAmount, formatAmountInput, getConversionOption, parsePersianAmount, quoteInToman, type ConversionGroup, type ConversionId } from "@/lib/conversion/catalog";
import type { MarketSnapshot } from "@/lib/market/types";
import { formatMarketTime } from "@/lib/formatters";

const groups: ConversionGroup[] = ["money", "gold", "coin", "crypto"];
const presets: {label:string;from:ConversionId;to:ConversionId;amount:string}[] = [
  {label:"۱۰ میلیون تومان به دلار",from:"IRT",to:"USD",amount:"10000000"},
  {label:"یک گرم طلای ۱۸",from:"GOLD18",to:"IRT",amount:"1"},
  {label:"یک یورو به دلار",from:"EUR",to:"USD",amount:"1"},
  {label:"یک سکه امامی به طلا",from:"EMAMI",to:"GOLD18",amount:"1"}
];

export function displayConversionNumber(value: number | null, id: ConversionId) {
  if (value === null || !Number.isFinite(value)) return "—";
  const max = id === "IRT" ? 2 : id === "BTC" || id === "ETH" ? 10 : 6;
  if (value > 0 && value < 10 ** -max) return `< ${new Intl.NumberFormat("en-US", { maximumFractionDigits: max }).format(10 ** -max)}`;
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: max }).format(value);
}

function SymbolSelect({ id, label, value, onChange }: {id:string;label:string;value:ConversionId;onChange:(id:ConversionId)=>void}) {
  return <div className="min-w-0 flex-1"><label className="converter-label" htmlFor={id}>{label}</label><select className="converter-field" id={id} value={value} onChange={e=>onChange(e.target.value as ConversionId)}>{groups.map(group=><optgroup key={group} label={CONVERSION_GROUP_NAMES[group]}>{CONVERSION_CATALOG.filter(item=>item.group===group).map(item=><option key={item.id} value={item.id}>{item.label} ({item.unit})</option>)}</optgroup>)}</select></div>;
}

export function MarketConverter({snapshot,initialFrom="GOLD18",initialTo="IRT",compact=false}: {snapshot:MarketSnapshot;initialFrom?:ConversionId;initialTo?:ConversionId;compact?:boolean}) {
  const [from,setFrom] = useState<ConversionId>(initialFrom);
  const [to,setTo] = useState<ConversionId>(initialTo);
  const [amount,setAmount] = useState("1");
  const inputRef = useRef<HTMLInputElement>(null);
  // Re-group digits as the user types while keeping the caret after the same digit.
  const onAmountChange = (event: ChangeEvent<HTMLInputElement>) => {
    const input = event.target;
    const raw = input.value;
    const caret = input.selectionStart ?? raw.length;
    const significantBefore = formatAmountInput(raw.slice(0, caret)).replace(/,/g, "").length;
    const next = formatAmountInput(raw);
    setAmount(next);
    setCopied(false);
    requestAnimationFrame(() => {
      const el = inputRef.current;
      if (!el || document.activeElement !== el) return;
      let seen = 0, pos = 0;
      while (pos < next.length && seen < significantBefore) { if (next[pos] !== ",") seen++; pos++; }
      el.setSelectionRange(pos, pos);
    });
  };
  const [copied,setCopied] = useState(false);
  const [turned,setTurned] = useState(false);
  const parsed = useMemo(()=>parsePersianAmount(amount),[amount]);
  const calc = useMemo(()=>parsed===null?null:convertMarketAmount(snapshot,parsed,from,to),[snapshot,parsed,from,to]);
  const source=getConversionOption(from),target=getConversionOption(to);
  const fromQuote=quoteInToman(snapshot,from),toQuote=quoteInToman(snapshot,to);
  const error = parsed===null?"مقدار عددی معتبر و نامنفی وارد کنید.":calc?.reason??null;
  const result=displayConversionNumber(calc?.value??null,to);
  const rate=displayConversionNumber(calc?.rate??null,to);
  const swap=()=>{if(calc?.value!==null && calc?.value!==undefined && Number.isFinite(calc.value)){setAmount(formatAmountInput(Number(calc.value.toPrecision(12)).toLocaleString("en-US",{useGrouping:false,maximumFractionDigits:16})));}setFrom(to);setTo(from);setCopied(false);setTurned(t=>!t);};
  const copy=async()=>{if(calc?.value===null||calc?.value===undefined) return;try{await navigator.clipboard.writeText(String(calc.value));setCopied(true);}catch{setCopied(false);}};
  return <section className="converter-panel" aria-label="مبدل قیمت بازار">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-soft)] pb-5"><div><h3 className="text-base font-black">تبدیل با نرخ بازار</h3><p className="mt-1 text-[12.5px] text-[var(--muted)]">مقدارها تقریبی‌اند و به تومان مبنا محاسبه می‌شوند.</p></div>{compact && <Link href="/convert" className="section-link">همه نمادها <ArrowUpLeft size={14}/></Link>}</div>
    <div className="mt-5 flex flex-col items-end gap-3 sm:flex-row sm:items-end">
      <SymbolSelect id={`from-${compact?"short":"full"}`} label="واحد مبدأ" value={from} onChange={next=>{setFrom(next);setCopied(false);}}/>
      <button type="button" onClick={swap} aria-label="جابجایی واحد مبدأ و مقصد" title="جابجایی مبدأ و مقصد" className="converter-swap" data-turned={turned}><ArrowLeftRight size={17} strokeWidth={2} aria-hidden="true"/></button>
      <SymbolSelect id={`to-${compact?"short":"full"}`} label="واحد مقصد" value={to} onChange={next=>{setTo(next);setCopied(false);}}/>
    </div>
    <div className="mt-4 grid gap-3 sm:grid-cols-2">
      <div className="converter-input-box"><label htmlFor={`amount-${compact?"short":"full"}`} className="converter-label">مقدار ({source.unit})</label><input id={`amount-${compact?"short":"full"}`} type="text" inputMode="decimal" dir="ltr" autoComplete="off" spellCheck={false} ref={inputRef} value={amount} onChange={onAmountChange} placeholder="0" className="converter-number-input" aria-invalid={parsed===null} aria-describedby={error?"conversion-error":undefined}/><p className="mt-2 text-[11.5px] text-[var(--muted)]">{source.label}</p></div>
      <div className="converter-output-box" role="status" aria-live="polite"><p className="converter-label">معادل تقریبی ({target.unit})</p><div className="mt-2 flex items-center gap-2"><output key={result} className="converter-result numeric min-w-0 flex-1 break-all text-left text-2xl font-black text-[var(--gold-soft)]" dir="ltr">{result}</output><button type="button" onClick={()=>{void copy();}} disabled={calc?.value===null||calc?.value===undefined} className="converter-copy" aria-label={copied?"کپی شد":"کپی نتیجه"} title={copied?"کپی شد":"کپی نتیجه"}>{copied?<Check size={17} className="text-[var(--positive)] [animation:pop-in_.3s_var(--ease-out)]"/>:<Copy size={17}/>}</button></div><p className="mt-2 text-[11.5px] text-[var(--muted)]">{target.label}</p></div>
    </div>
    {error?<p id="conversion-error" role="alert" className="mt-4 flex items-center gap-2 text-xs leading-7 text-[var(--warning)]"><AlertTriangle size={16} className="shrink-0" />{error}</p>:<p className="mt-4 text-xs text-[var(--muted)]">۱ {source.short} ≈ <strong className="numeric text-[var(--text)]">{rate}</strong> {target.short}</p>}
    {!compact && <div className="mt-6 border-t border-[var(--border-soft)] pt-5"><p className="mb-3 text-xs font-bold">تبدیل‌های پرکاربرد</p><div className="flex flex-wrap gap-2">{presets.map(p=><button type="button" key={p.label} onClick={()=>{setFrom(p.from);setTo(p.to);setAmount(formatAmountInput(p.amount));setCopied(false);}} className="converter-preset">{p.label}</button>)}</div></div>}
    <div className="mt-6 flex flex-wrap items-start justify-between gap-3 border-t border-[var(--border-soft)] pt-4 text-[11.5px] leading-6 text-[var(--muted)]"><span className="inline-flex items-start gap-1.5"><Info size={13} className="mt-1 shrink-0"/>کارمزد، اجرت، مالیات و اختلاف خرید و فروش لحاظ نشده‌اند.</span>{fromQuote.timestamp||toQuote.timestamp?<span>زمان مرجع: <span className="numeric">{formatMarketTime(null,fromQuote.timestamp??toQuote.timestamp)}</span></span>:null}</div>
  </section>;
}
