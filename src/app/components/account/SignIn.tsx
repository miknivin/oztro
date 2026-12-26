"use client";

import { createContext, useCallback, useContext, useRef, useState, type MouseEvent, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { SIGNED_IN_HINT, safeNext } from "../../../data/account-links";

/* ── Sign-in pop-up, for every page ────────────────────────────
   SignInProvider (in the root layout) holds the pop-up.
   - useSignInLink() turns a link to a page that needs a sign-in (My account)
     into one that opens the pop-up when nobody is signed in, and goes on to the
     link after signing in. Signed in, or with a modifier key (new tab), the link
     works as a plain link, and the server still sends anyone signed out to the
     /account/sign-in page.
   - useSignIn() opens it from code. The checkout passes the email from its form
     (the code goes out straight away) and carries on paying once signed in,
     without leaving the page.
   The pop-up's code loads only when someone signed out reaches for it. */

const loadDialog = () => import("./SignInDialog");
const SignInDialog = dynamic(loadDialog, { ssr: false });

export type SignInOptions = {
  /* Fill in this email and send its code straight away */
  email?: string;
  /* Called once signed in, with the account's email, instead of loading `next`; the pop-up closes */
  onSignedIn?: (email: string) => void;
};
export type SignInRequest = SignInOptions & { next: string };

const Ctx = createContext<((next: string, options?: SignInOptions) => void) | null>(null);

export const looksSignedIn = () =>
  typeof document !== "undefined" && document.cookie.split("; ").includes(`${SIGNED_IN_HINT}=1`);

/* For whatever is about to open the pop-up (pointer over, focus) */
export const preloadSignIn = () => void loadDialog();

export function SignInProvider({ children }: { children: ReactNode }) {
  const [dialog, setDialog] = useState<{ open: boolean; request: SignInRequest; id: number } | null>(null);
  const opener = useRef<HTMLElement | null>(null);

  const openSignIn = useCallback((next: string, options: SignInOptions = {}) => {
    opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    setDialog((d) => ({ open: true, request: { ...options, next: safeNext(next) }, id: (d?.id ?? 0) + 1 }));
  }, []);

  return (
    <Ctx.Provider value={openSignIn}>
      {children}
      {dialog && (
        <SignInDialog
          open={dialog.open}
          request={dialog.request}
          requestId={dialog.id}
          setOpen={(open) => setDialog((d) => d && { ...d, open })}
          returnFocus={() => opener.current?.isConnected && opener.current.focus()}
        />
      )}
    </Ctx.Provider>
  );
}

/* Opens the pop-up; after signing in, the browser loads `next` (or `onSignedIn` runs) */
export const useSignIn = () => useContext(Ctx);

/* Spread onto a link (or Link) whose page needs a sign-in. `onOpen` runs when it opens the pop-up instead. */
export function useSignInLink(next: string, onOpen?: () => void) {
  const openSignIn = useContext(Ctx);
  const preload = () => {
    if (!looksSignedIn()) preloadSignIn();
  };
  return {
    onPointerEnter: preload,
    onFocus: preload,
    onTouchStart: preload,
    onClick: (e: MouseEvent<HTMLAnchorElement>) => {
      if (!openSignIn || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (looksSignedIn()) return;
      e.preventDefault();
      onOpen?.();
      openSignIn(next);
    },
  };
}
