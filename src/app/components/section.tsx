import type { ReactNode } from "react";
import { FadeUp, Stagger, StaggerItem } from "./animations";

/* ── Shared buttons ─────────────────────────────────────────── */
const btn =
  "inline-flex items-center justify-center rounded-full px-7 py-3 text-[15px] leading-6 font-semibold text-center cursor-pointer transition-colors duration-200";

export const primaryBtn = `${btn} bg-brand text-white hover:bg-brand-dark`;
export const secondaryBtn = `${btn} bg-white border border-line text-ink hover:border-brand hover:text-brand`;

/* ── Shared card surface ────────────────────────────────────── */
export const card =
  "bg-white border border-line rounded-[20px] transition-[border-color,box-shadow] duration-300 hover:border-brand/30 hover:shadow-[0_16px_40px_-20px_rgba(12,35,80,0.25)]";

/* ── Type scale ─────────────────────────────────────────────── */
export const h2Cls =
  "font-bold text-ink text-[30px] sm:text-[36px] lg:text-[44px] tracking-[-0.025em] leading-[1.15] text-balance";

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="font-bold text-brand text-[13px] leading-5 tracking-[0.06em] uppercase">{children}</p>;
}

/* ── Icon tile ──────────────────────────────────────────────── */
export function IconTile({ d, vw }: { d: string; vw: string }) {
  return (
    <div className="bg-brand-soft text-brand rounded-[14px] size-12 flex items-center justify-center shrink-0">
      <svg className="size-[22px]" viewBox={vw} fill="none" aria-hidden>
        <path d={d} fill="currentColor" />
      </svg>
    </div>
  );
}

/* ── Export pipeline — vertical timeline on small screens, row on desktop ── */
/* Each step takes either raw svg path data (d + vw) or a ready-made icon.
   media (optional) sits between the heading and the steps, e.g. a video. */
export type PipelineStep = { d?: string; vw?: string; icon?: ReactNode; label: string; desc: string };

export function Pipeline({
  steps,
  title = "The Export Pipeline",
  intro,
  media,
}: {
  steps: PipelineStep[];
  title?: string;
  intro?: string;
  media?: ReactNode;
}) {
  return (
    <>
      <FadeUp className="text-center mb-10 md:mb-14">
        <h2 className={h2Cls}>{title}</h2>
        {intro && (
          <p className="text-body text-[16px] md:text-[17px] leading-[1.7] max-w-[600px] mx-auto mt-4">{intro}</p>
        )}
      </FadeUp>
      {media && <FadeUp className="mb-12 md:mb-16">{media}</FadeUp>}
      <Stagger fast className="max-w-[440px] lg:max-w-none mx-auto flex flex-col lg:flex-row">
        {steps.map((s, i) => (
          <StaggerItem
            key={s.label}
            className="relative flex lg:flex-col lg:items-center gap-5 pb-9 last:pb-0 lg:pb-0 lg:flex-1 lg:px-3 lg:text-center"
          >
            {/* Connector to the next step */}
            {i < steps.length - 1 && (
              <span
                aria-hidden
                className="absolute bg-brand/25 left-7 top-[64px] bottom-2 w-px lg:left-[calc(50%+40px)] lg:right-[calc(-50%+40px)] lg:top-7 lg:bottom-auto lg:w-auto lg:h-px"
              />
            )}
            <div className="bg-white border border-brand/25 text-brand rounded-full size-14 flex items-center justify-center shrink-0">
              {s.icon ?? (
                <svg className="size-5" viewBox={s.vw} fill="none" aria-hidden>
                  <path d={s.d} fill="currentColor" />
                </svg>
              )}
            </div>
            <div className="pt-1 lg:pt-0">
              <p className="font-bold text-ink text-[16px] leading-6">{s.label}</p>
              <p className="text-body text-[15px] leading-6 mt-1">{s.desc}</p>
            </div>
          </StaggerItem>
        ))}
      </Stagger>
    </>
  );
}
