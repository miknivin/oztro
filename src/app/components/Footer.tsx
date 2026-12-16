"use client";

import { useState } from "react";
import imgOzttro from "../../imports/Home/050501e02414c271f1c74ea4920a4ce4b3740e30.png";

const headingCls = "font-bold text-ink text-[15px] leading-6";
const itemCls = "py-1.5 text-body text-[15px] leading-6 cursor-pointer hover:text-brand transition-colors";

export function Footer() {
  const [email, setEmail] = useState("");

  return (
    <footer className="bg-white border-t border-line pt-14 md:pt-20">
      <div className="page-container">
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-x-6 gap-y-10 pb-12 md:pb-16">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-4 flex flex-col gap-4">
            <img src={typeof imgOzttro === "string" ? imgOzttro : imgOzttro.src} alt="OZTTRO" className="h-[48px] w-auto self-start -ml-[7px]" />
            <p className="text-body text-[15px] leading-6 max-w-[320px]">
              Elevating the world's spice markets through technological precision and agricultural integrity.
            </p>
          </div>

          {/* Operations */}
          <div className="lg:col-span-2 flex flex-col gap-3">
            <p className={headingCls}>Operations</p>
            <div className="flex flex-col">
              {["Strategic Sourcing", "Export Compliance", "Partner Portal"].map((item) => (
                <span key={item} className={itemCls}>{item}</span>
              ))}
            </div>
          </div>

          {/* Company */}
          <div className="lg:col-span-2 flex flex-col gap-3">
            <p className={headingCls}>Company</p>
            <div className="flex flex-col">
              {["Privacy Policy", "Terms of Trade", "Quality Standards"].map((item) => (
                <span key={item} className={itemCls}>{item}</span>
              ))}
            </div>
          </div>

          {/* Newsletter */}
          <div className="col-span-2 lg:col-span-4 flex flex-col gap-3">
            <p className={headingCls}>Newsletter</p>
            <p className="py-1.5 text-body text-[15px] leading-6">Receive global spice market insights monthly.</p>
            <div className="flex items-center bg-white border border-line rounded-full p-1.5 focus-within:border-brand transition-colors md:max-w-[440px]">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Email"
                aria-label="Email"
                className="flex-1 min-w-0 bg-transparent px-4 py-2 text-[16px] leading-6 text-ink placeholder-subtle outline-none"
              />
              <button aria-label="Subscribe" className="bg-brand text-white rounded-full size-10 shrink-0 flex items-center justify-center cursor-pointer hover:bg-brand-dark transition-colors">
                <svg width="17" height="14" viewBox="0 0 19 16" fill="none" aria-hidden>
                  <path d="M0 16V0L19 8L0 16V16M2 13L13.85 8L2 3V6.5L8 8L2 9.5V13V13M2 13V8V3V6.5V6.5V9.5V9.5V13V13" fill="currentColor" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-line py-7">
          <p className="font-medium text-subtle text-[13px] leading-5">
            © 2026 OZTTRO. DEFINING GLOBAL SPICE EXCELLENCE.
          </p>
        </div>
      </div>
    </footer>
  );
}
