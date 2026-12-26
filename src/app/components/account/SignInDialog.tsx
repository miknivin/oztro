"use client";

import { useEffect, useRef } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import { SignInForm, useSignInFlow } from "./SignInForm";
import type { SignInRequest } from "./SignIn";

/* ── Sign-in pop-up ────────────────────────────────────────────
   Loaded on demand by SignInProvider (SignIn.tsx). It stays mounted after the
   first open, so someone who closes it to fetch the code from their email
   comes back to the code step. Opened with an email (the checkout's), it sends
   that email's code straight away, unless one is already waiting for it. */

export default function SignInDialog({
  open, setOpen, request, requestId, returnFocus,
}: { open: boolean; setOpen: (open: boolean) => void; request: SignInRequest; requestId: number; returnFocus: () => void }) {
  const content = useRef<HTMLDivElement>(null);
  const { onSignedIn } = request;
  /* Out here, not inside Dialog.Content, so it outlives a close */
  const flow = useSignInFlow(
    request.next,
    onSignedIn &&
      ((email) => {
        setOpen(false);
        onSignedIn(email);
      }),
  );

  /* Each opening that brings an email */
  useEffect(() => {
    if (request.email) flow.startWith(request.email);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestId]);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[70] bg-ink/50 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 motion-reduce:animate-none" />
        <Dialog.Content
          ref={content}
          /* Straight into the email (or code) field: it's the only thing to do here */
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            (content.current?.querySelector<HTMLElement>("[data-autofocus]") ?? content.current)?.focus();
          }}
          onCloseAutoFocus={(e) => {
            e.preventDefault();
            returnFocus();
          }}
          className={[
            "fixed z-[70] flex flex-col bg-white outline-none shadow-[0_30px_80px_-20px_rgba(12,35,80,0.45)]",
            /* Bottom sheet on phones, centred card from sm up */
            "inset-x-0 bottom-0 max-h-[94svh] rounded-t-[24px]",
            "sm:inset-auto sm:left-1/2 sm:top-1/2 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:w-[min(460px,calc(100vw-48px))] sm:max-h-[calc(100svh-48px)] sm:rounded-[24px]",
            "data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-bottom-8",
            "data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-bottom-8 motion-reduce:animate-none",
          ].join(" ")}
        >
          <div className="overflow-y-auto overscroll-contain px-6 sm:px-9 pt-7 sm:pt-9 pb-[max(1.75rem,env(safe-area-inset-bottom))] sm:pb-9">
            <SignInForm
              flow={flow}
              Title={Dialog.Title}
              Description={Dialog.Description}
              titleCls="font-bold text-ink text-[24px] sm:text-[26px] tracking-[-0.025em] leading-[1.2] mt-5"
              autoFocusAttr
            />
          </div>
          <Dialog.Close
            aria-label="Close"
            className="absolute right-3 top-3 sm:right-4 sm:top-4 size-10 rounded-full flex items-center justify-center text-subtle hover:bg-mist hover:text-ink transition-colors cursor-pointer"
          >
            <X className="size-5" aria-hidden />
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
