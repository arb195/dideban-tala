"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Search, X } from "lucide-react";
import { Medallion } from "@/components/tiles/TileArt";
import {
  CONVERSION_GROUP_NAMES,
  displayConversionNumber,
  quoteInToman,
  type ConversionGroup,
  type ConversionId
} from "@/lib/conversion/catalog";
import { searchAssets } from "@/lib/conversion/search";
import { ASSET_VISUALS } from "@/lib/market/asset-visuals";
import type { MarketSnapshot } from "@/lib/market/types";

export const ASSET_GROUPS: ConversionGroup[] = ["money", "gold", "coin", "crypto"];

/** Mount it to open it. A native dialog gives the focus trap, Esc and focus return. */
export function AssetPicker({
  title,
  snapshot,
  value,
  onSelect,
  onClose
}: {
  title: string;
  snapshot: MarketSnapshot;
  value: ConversionId;
  onSelect: (id: ConversionId) => void;
  onClose: () => void;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const matches = searchAssets(query);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || dialog.open) return;
    dialog.showModal();
    // On a phone the keyboard would cover the list, so only focus the search with a mouse.
    if (window.matchMedia("(pointer: fine)").matches) searchRef.current?.focus();
    else dialog.focus();
  }, []);

  const choose = (id: ConversionId) => {
    onSelect(id);
    dialogRef.current?.close();
  };

  return (
    <dialog
      ref={dialogRef}
      className="picker"
      aria-labelledby="picker-title"
      tabIndex={-1}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialogRef.current?.close();
      }}
    >
      <div className="picker-body">
        <div className="picker-head">
          <h2 id="picker-title">{title}</h2>
          <button type="button" className="picker-close" aria-label="بستن" onClick={() => dialogRef.current?.close()}>
            <X size={20} aria-hidden="true" />
          </button>
          <label className="picker-search">
            <Search size={18} aria-hidden="true" />
            <span className="sr-only">جست‌وجوی دارایی</span>
            <input
              ref={searchRef}
              type="search"
              value={query}
              placeholder="مثلاً دلار، سکه یا BTC"
              autoComplete="off"
              onChange={(event) => setQuery(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && matches.length) {
                  event.preventDefault();
                  choose(matches[0].id);
                }
              }}
            />
          </label>
        </div>
        <div className="picker-list">
          {ASSET_GROUPS.map((group) => {
            const items = matches.filter((item) => item.group === group);
            if (!items.length) return null;
            return (
              <section key={group} aria-label={CONVERSION_GROUP_NAMES[group]}>
                <h3>{CONVERSION_GROUP_NAMES[group]}</h3>
                {items.map(({ id, label }) => {
                  const price = quoteInToman(snapshot, id).priceInToman;
                  return (
                    <button
                      key={id}
                      type="button"
                      className="picker-item"
                      aria-current={id === value ? "true" : undefined}
                      onClick={() => choose(id)}
                    >
                      <Medallion visual={ASSET_VISUALS[id]} />
                      <span className="picker-name">{label}</span>
                      {id === "IRT" ? null : (
                        <span className="picker-price">
                          {price === null ? "نرخ معتبر ندارد" : <><b className="numeric">{displayConversionNumber(price, "IRT")}</b> تومان</>}
                        </span>
                      )}
                      {id === value ? <Check size={18} aria-hidden="true" /> : null}
                    </button>
                  );
                })}
              </section>
            );
          })}
          {matches.length ? null : (
            <p className="picker-empty">چیزی با این نام پیدا نشد. نام دیگری یا نماد انگلیسی را امتحان کنید.</p>
          )}
        </div>
      </div>
    </dialog>
  );
}
