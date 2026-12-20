"use client";

import { Minus, Plus } from "lucide-react";

type Props = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max: number;
  size?: "md" | "lg";
  disabled?: boolean;
};

/* − 1 + control. Buttons stay at least 40px for touch */
export function QtyStepper({ value, onChange, min = 1, max, size = "md", disabled }: Props) {
  const btn = [
    "flex items-center justify-center rounded-full text-ink cursor-pointer transition-colors",
    "hover:bg-brand-soft hover:text-brand disabled:cursor-not-allowed disabled:text-subtle/40 disabled:hover:bg-transparent",
    size === "lg" ? "size-12" : "size-10",
  ].join(" ");
  return (
    <div
      role="group"
      aria-label="Quantity"
      className="inline-flex items-center shrink-0 bg-white border border-line rounded-full p-0.5"
    >
      <button
        type="button"
        className={btn}
        onClick={() => onChange(Math.max(min, value - 1))}
        disabled={disabled || value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="size-4" strokeWidth={2.25} aria-hidden />
      </button>
      <output aria-live="polite" className="min-w-8 text-center font-bold text-ink text-[16px] leading-6 tabular-nums">
        {value}
      </output>
      <button
        type="button"
        className={btn}
        onClick={() => onChange(Math.min(max, value + 1))}
        disabled={disabled || value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="size-4" strokeWidth={2.25} aria-hidden />
      </button>
    </div>
  );
}
