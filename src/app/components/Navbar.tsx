"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { UserRound } from "lucide-react";
import { primaryBtn } from "./section";
import { useSignInLink } from "./account/SignIn";
import imgOzttro from "../../imports/Home/050501e02414c271f1c74ea4920a4ce4b3740e30.png";

/* Small gold tag that marks the retail shop in the menu */
function NewBadge({ text }: { text: string }) {
  return (
    <span className="ml-1.5 align-[2px] inline-block bg-gold text-pack rounded-full px-2 py-0.5 text-[11px] leading-4 font-bold tracking-[0.02em]">
      {text}
    </span>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  /* Signed out, the account links open the sign-in pop-up, then go to My account */
  const accountLink = useSignInLink("/account");
  const menuAccountLink = useSignInLink("/account", () => setOpen(false));

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handler, { passive: true });
    handler();
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setOpen(false); }, [pathname]);

  const links = [
    { label: "Home",    to: "/" },
    { label: "About",   to: "/about" },
    { label: "Service", to: "/service" },
    { label: "Shop",    to: "/shop", badge: "New" },
    { label: "Contact", to: "/contact" },
  ];

  const isActive = (to: string) => {
    if (to === "/") return pathname === "/";
    return pathname === to || pathname.startsWith(to + "/");
  };

  // At the top of Home the bar sits on the hero video, so the logo and links turn white
  const overVideo = pathname === "/" && !scrolled && !open;

  return (
    <header
      className={[
        "fixed top-0 left-0 right-0 z-50 border-b transition-colors duration-300",
        open ? "bg-white border-line" : scrolled ? "bg-white/95 backdrop-blur-[16px] border-line" : "bg-transparent border-transparent",
      ].join(" ")}
    >
      <div className="page-container h-[68px] lg:h-[80px] flex items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr]">
        {/* Negative margin cancels the transparent padding inside the logo file */}
        <Link href="/" className="justify-self-start -ml-[6px]">
          <img
            src={imgOzttro.src ?? imgOzttro}
            alt="OZTTRO"
            className={`h-[42px] lg:h-[46px] w-auto transition-[filter] duration-300 ${overVideo ? "brightness-0 invert" : ""}`}
          />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-7 xl:gap-9">
          {links.map((l) => (
            <Link
              key={l.label}
              href={l.to}
              aria-current={isActive(l.to) ? "page" : undefined}
              className={[
                "relative py-2 text-[15px] leading-6 font-semibold transition-colors duration-200",
                overVideo
                  ? isActive(l.to) ? "text-white" : "text-white/85 hover:text-white"
                  : isActive(l.to) ? "text-ink" : "text-subtle hover:text-ink",
              ].join(" ")}
            >
              {l.label}
              {l.badge && <NewBadge text={l.badge} />}
              {isActive(l.to) && (
                <motion.span
                  layoutId="nav-underline"
                  className={`absolute bottom-0 left-0 right-0 h-0.5 rounded-full ${overVideo ? "bg-white" : "bg-brand"}`}
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </Link>
          ))}
        </nav>

        {/* Between lg and xl there is no room for Explore, which only repeats the Service link */}
        <div className="hidden lg:flex items-center justify-self-end gap-5 xl:gap-7">
          <Link
            href="/service"
            className={`max-xl:hidden py-2 text-[15px] leading-6 font-semibold transition-colors ${overVideo ? "text-white hover:text-white/80" : "text-ink hover:text-brand"}`}
          >
            Explore
          </Link>
          <Link
            href="/account"
            {...accountLink}
            aria-label="My account"
            title="My account"
            aria-current={isActive("/account") ? "page" : undefined}
            className={[
              "-mx-2 size-10 rounded-full flex items-center justify-center transition-colors",
              overVideo ? "text-white hover:bg-white/10" : isActive("/account") ? "text-brand" : "text-ink hover:text-brand",
            ].join(" ")}
          >
            <UserRound className="size-[22px]" strokeWidth={1.9} aria-hidden />
          </Link>
          <Link href="/contact" className={primaryBtn}>
            Global Enquiry
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          className="lg:hidden -mr-2.5 size-11 flex flex-col items-center justify-center gap-1.5 cursor-pointer"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          <motion.span animate={open ? { rotate: 45, y: 8 } : { rotate: 0, y: 0 }} className={`block w-6 h-0.5 rounded-full origin-center ${overVideo ? "bg-white" : "bg-ink"}`} />
          <motion.span animate={open ? { opacity: 0 } : { opacity: 1 }} className={`block w-6 h-0.5 rounded-full ${overVideo ? "bg-white" : "bg-ink"}`} />
          <motion.span animate={open ? { rotate: -45, y: -8 } : { rotate: 0, y: 0 }} className={`block w-6 h-0.5 rounded-full origin-center ${overVideo ? "bg-white" : "bg-ink"}`} />
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
            className="lg:hidden overflow-hidden bg-white"
          >
            <div className="page-container pt-2 pb-6 flex flex-col">
              {links.map((l) => (
                <Link
                  key={l.label}
                  href={l.to}
                  aria-current={isActive(l.to) ? "page" : undefined}
                  className={[
                    "py-4 border-b border-line text-[18px] leading-7 font-semibold transition-colors",
                    isActive(l.to) ? "text-brand" : "text-ink",
                  ].join(" ")}
                >
                  {l.label}
                  {l.badge && <NewBadge text={l.badge} />}
                </Link>
              ))}
              <Link
                href="/account"
                {...menuAccountLink}
                aria-current={isActive("/account") ? "page" : undefined}
                className={[
                  "py-4 border-b border-line text-[18px] leading-7 font-semibold transition-colors flex items-center gap-2.5",
                  isActive("/account") ? "text-brand" : "text-ink",
                ].join(" ")}
              >
                <UserRound className="size-5" strokeWidth={1.9} aria-hidden />
                My account
              </Link>
              <Link href="/contact" className={`${primaryBtn} mt-6`}>
                Global Enquiry
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
