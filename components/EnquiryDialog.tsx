"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

type Props = { label: string; title: string; body: string; children: React.ReactNode };

export const dialogPrimary =
  "inline-flex min-h-12 items-center rounded-full bg-white px-6 text-[1.0625rem] tracking-[-0.02em] text-onyx transition-colors duration-300 hover:bg-mist";
export const dialogSecondary =
  "meta inline-flex min-h-12 items-center gap-2 rounded-full border border-white/25 px-4 transition-colors duration-300 hover:bg-white hover:text-onyx";

/** The result of sending an enquiry. Opens as soon as it mounts. */
export function EnquiryDialog({ label, title, body, children }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();

  useEffect(() => {
    const el = dialog.current;
    if (el && !el.open) el.showModal();
  }, []);

  return (
    <dialog
      ref={dialog}
      aria-labelledby="result-title"
      aria-describedby="result-body"
      // The panel fills the dialog, so a click on the element itself is on the backdrop.
      onClick={(e) => e.target === e.currentTarget && close()}
      className="result m-auto max-h-[calc(100dvh-2rem)] w-[min(44rem,calc(100vw-2rem))] max-w-none overflow-y-auto overscroll-contain bg-onyx text-white"
    >
      <div className="border-b-[6px] border-ember p-6 sm:p-10">
        <div className="flex items-center justify-between gap-4">
          <p className="meta flex items-center gap-2 text-white/75">
            <span aria-hidden className="size-2 rounded-full bg-ember" />
            {label}
          </p>
          <button type="button" onClick={close} className={dialogSecondary}>
            <X size={14} aria-hidden /> Close
          </button>
        </div>
        <h2 id="result-title" className="mt-10 sm:mt-14">
          <span className="hero-word">
            <span className="display text-[clamp(4rem,min(19vw,24svh),9rem)] leading-[0.98]">
              {title}
            </span>
          </span>
        </h2>
        <p
          id="result-body"
          className="lede mt-5 max-w-[30em] text-white/80 [overflow-wrap:anywhere]"
        >
          {body}
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-2">{children}</div>
      </div>
    </dialog>
  );
}
