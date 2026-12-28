"use client";

import { useRef, type ChangeEvent, type InputHTMLAttributes } from "react";
import { formatAmountInput } from "@/lib/conversion/catalog";

type Props = Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & {
  value: string;
  onValueChange: (value: string) => void;
};

/** Text field that groups digits while typing and keeps the caret after the same digit. */
export function AmountInput({ value, onValueChange, ...rest }: Props) {
  const ref = useRef<HTMLInputElement>(null);

  const onChange = (event: ChangeEvent<HTMLInputElement>) => {
    const raw = event.target.value;
    const caret = event.target.selectionStart ?? raw.length;
    const digitsBefore = formatAmountInput(raw.slice(0, caret)).replace(/,/g, "").length;
    const next = formatAmountInput(raw);
    onValueChange(next);
    requestAnimationFrame(() => {
      const input = ref.current;
      if (!input || document.activeElement !== input) return;
      let seen = 0;
      let position = 0;
      while (position < next.length && seen < digitsBefore) {
        if (next[position] !== ",") seen++;
        position++;
      }
      input.setSelectionRange(position, position);
    });
  };

  return (
    <input
      {...rest}
      ref={ref}
      type="text"
      inputMode="decimal"
      dir="ltr"
      autoComplete="off"
      spellCheck={false}
      value={value}
      onChange={onChange}
    />
  );
}
