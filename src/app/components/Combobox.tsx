"use client";

import { useEffect, useRef, useState } from "react";
import * as Popover from "@radix-ui/react-popover";
import { Command } from "cmdk";
import { Check, ChevronDown, Search } from "lucide-react";

export type ComboOption = { value: string; label: string; hint?: string; keywords?: string[] };

type Props = {
  id: string;
  /* id of the visible <label>, so the field is announced as "Country, India" */
  labelId: string;
  value: string;
  onChange: (value: string) => void;
  options: ComboOption[];
  placeholder: string;
  searchPlaceholder: string;
  emptyText?: string;
  invalid?: boolean;
  describedBy?: string;
  className: string;
  /* Set inside a dialog: the dialog locks page scrolling, and a modal list takes over that lock so its own wheel scrolling works */
  modal?: boolean;
};

/* Searchable select: a button that opens a filterable list */
export function Combobox({
  id, labelId, value, onChange, options, placeholder, searchPlaceholder,
  emptyText = "No matches", invalid, describedBy, className, modal = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const selected = options.find((o) => o.value === value);

  /* Centre the current choice in the list once the popover has its final size.
     Scrolls the list only, never the page */
  useEffect(() => {
    if (!open) return;
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        const list = listRef.current;
        const item = list?.querySelector<HTMLElement>('[cmdk-item][aria-selected="true"]');
        if (!list || !item) return;
        const l = list.getBoundingClientRect();
        const r = item.getBoundingClientRect();
        list.scrollTop += r.top - l.top - (l.height - r.height) / 2;
      });
    });
    return () => cancelAnimationFrame(raf);
  }, [open]);

  return (
    <Popover.Root open={open} onOpenChange={setOpen} modal={modal}>
      <Popover.Trigger asChild>
        <button
          id={id}
          type="button"
          role="combobox"
          aria-expanded={open}
          aria-labelledby={`${labelId} ${id}-value`}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          className={`${className} flex items-center justify-between gap-2 text-left cursor-pointer`}
        >
          <span id={`${id}-value`} className={`truncate ${selected ? "" : "text-subtle"}`}>
            {selected?.label ?? placeholder}
          </span>
          <ChevronDown
            className={`size-[18px] shrink-0 text-subtle transition-transform duration-200 ${open ? "rotate-180" : ""}`}
            aria-hidden
          />
        </button>
      </Popover.Trigger>

      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={6}
          collisionPadding={12}
          className="z-[80] w-(--radix-popover-trigger-width) min-w-[260px] bg-white border border-line rounded-[14px] shadow-[0_20px_48px_-16px_rgba(12,35,80,0.28)] overflow-hidden data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:zoom-in-95 motion-reduce:animate-none"
        >
          {/* defaultValue highlights the current choice and scrolls it into view */}
          <Command loop defaultValue={selected?.label} label={searchPlaceholder}>
            <div className="flex items-center gap-2.5 border-b border-line px-4">
              <Search className="size-4 shrink-0 text-subtle" aria-hidden />
              <Command.Input
                placeholder={searchPlaceholder}
                className="w-full h-12 bg-transparent text-ink text-[16px] leading-6 placeholder:text-subtle outline-none"
              />
            </div>
            <Command.List ref={listRef} className="max-h-[min(18rem,calc(var(--radix-popover-content-available-height,21.5rem)-3.5rem))] overflow-y-auto overscroll-contain p-1.5 scroll-py-1.5">
              <Command.Empty className="py-6 text-center text-subtle text-[15px]">{emptyText}</Command.Empty>
              {options.map((o) => (
                <Command.Item
                  key={o.value}
                  value={o.label}
                  keywords={o.keywords}
                  onSelect={() => {
                    onChange(o.value);
                    setOpen(false);
                  }}
                  className="flex items-center gap-3 rounded-[10px] px-3 py-2.5 text-ink text-[15px] leading-5 cursor-pointer select-none data-[selected=true]:bg-brand-soft data-[selected=true]:text-brand-dark"
                >
                  <span className="flex-1 truncate">{o.label}</span>
                  {o.hint && <span className="text-subtle text-[13px] tabular-nums">{o.hint}</span>}
                  <Check
                    className={`size-4 shrink-0 text-brand ${o.value === value ? "" : "invisible"}`}
                    strokeWidth={2.5}
                    aria-hidden
                  />
                </Command.Item>
              ))}
            </Command.List>
          </Command>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
