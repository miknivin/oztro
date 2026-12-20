"use client";

import { useRef, useState, type ReactNode } from "react";
import dynamic from "next/dynamic";
import type { ProductOption } from "../../data/products";

/* ── "Bulk enquiry" button ──────────────────────────────────────
   Opens the bulk enquiry pop-up in place, so buyers never leave the page.
   The pop-up's code (form, country list, search) loads only when someone
   reaches for the button, keeping it out of every page's first load. */

const loadDialog = () => import("./BulkEnquiryDialog");
const BulkEnquiryDialog = dynamic(loadDialog, { ssr: false });

export function BulkEnquiryButton({
  product, className, children,
}: { product: ProductOption; className: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={open}
        onPointerEnter={loadDialog}
        onFocus={loadDialog}
        onTouchStart={loadDialog}
        onClick={() => {
          setMounted(true);
          setOpen(true);
        }}
        className={`${className} cursor-pointer`}
      >
        {children}
      </button>
      {mounted && (
        <BulkEnquiryDialog
          product={product}
          open={open}
          setOpen={setOpen}
          returnFocus={() => button.current?.focus()}
        />
      )}
    </>
  );
}
