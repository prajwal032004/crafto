"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, Plus, X } from "lucide-react";
import { WhatsAppButton, WhatsAppDialog } from "./WhatsApp";
import { navigation, site } from "@/lib/config";

type Tone = "clear" | "dark" | "light";

const tones: Record<Tone, string> = {
  clear: "text-white",
  dark: "bg-onyx/85 text-white backdrop-blur-[5px]",
  light: "bg-canvas/90 text-graphite backdrop-blur-[5px]",
};

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [onDark, setOnDark] = useState(true);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menu = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    // Match whichever surface is really beneath the bar, including stacked sheets.
    const read = () => {
      setScrolled(window.scrollY > 24);
      const below = document
        .elementsFromPoint(window.innerWidth / 2, 32)
        .find((el) => !el.closest("header"));
      setOnDark(Boolean(below?.closest("[data-tone='dark']")));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);

    // The menu is phone-only: never leave it open behind a wider layout.
    const wide = window.matchMedia("(min-width: 64rem)");
    const onWide = () => {
      if (wide.matches) menu.current?.close();
    };
    wide.addEventListener("change", onWide);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenMenu(null);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
      wide.removeEventListener("change", onWide);
      window.removeEventListener("keydown", onKey);
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  const enter = (label: string) => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    setOpenMenu(label);
  };

  const leave = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenMenu(null), 90);
  };

  const tone: Tone = !onDark ? "light" : scrolled ? "dark" : "clear";
  const line = onDark ? "border-white/20" : "border-graphite/20";
  const panelTone = onDark
    ? "border-white/15 bg-onyx/95 text-white shadow-[0_24px_60px_-15px_rgb(0_0_0/0.75)]"
    : "border-graphite/15 bg-canvas/95 text-graphite shadow-[0_24px_60px_-15px_rgb(0_0_0/0.16)]";

  return (
    <header data-studio-nav data-scrolled={scrolled} className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${tones[tone]}`}>
      <span aria-hidden className="reading-progress" />
      <div className="shell flex h-16 items-center justify-between">
        <Wordmark />
        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex gap-1.5">
            {navigation.map(({ label, href, items }, index) => {
              const isOpen = openMenu === label;
              const alignRight = index >= navigation.length - 2;
              return (
                <li
                  key={label}
                  className="relative"
                  onMouseEnter={() => enter(label)}
                  onMouseLeave={leave}
                  onFocus={() => enter(label)}
                  onBlur={(e) => {
                    if (!e.currentTarget.contains(e.relatedTarget)) setOpenMenu(null);
                  }}
                >
                  <a
                    href={href}
                    aria-expanded={isOpen}
                    onClick={() => setOpenMenu(null)}
                    className={`meta group flex items-center gap-2 rounded-full border px-3 py-[7px] transition-colors duration-300 ${line} ${
                      isOpen
                        ? onDark
                          ? "bg-white text-onyx"
                          : "bg-onyx text-white"
                        : onDark
                          ? "hover:bg-white hover:text-onyx"
                          : "hover:bg-onyx hover:text-white"
                    }`}
                  >
                    <span
                      aria-hidden
                      className={`transition-transform duration-300 ease-weighted ${
                        isOpen ? "rotate-45" : "group-hover:rotate-90"
                      }`}
                    >
                      +
                    </span>
                    {label}
                  </a>

                  <div
                    inert={!isOpen}
                    className={`absolute top-full z-50 pt-2 transition-all duration-200 ease-weighted ${
                      alignRight ? "right-0 origin-top-right" : "left-0 origin-top-left"
                    } ${
                      isOpen
                        ? "pointer-events-auto translate-y-0 opacity-100"
                        : "pointer-events-none -translate-y-1.5 opacity-0"
                    }`}
                  >
                    <div
                      className={`w-[20.5rem] rounded-2xl border p-2 backdrop-blur-md ${panelTone}`}
                    >
                      <div
                        className={`flex items-center justify-between border-b px-3 pb-2 pt-1 ${
                          onDark ? "border-white/10" : "border-graphite/10"
                        }`}
                      >
                        <span className="meta flex items-center gap-2 text-[0.6875rem] opacity-70">
                          <span aria-hidden className="size-1.5 rounded-full bg-ember" />
                          {label}
                        </span>
                        <a
                          href={href}
                          onClick={() => setOpenMenu(null)}
                          className="meta text-[0.6875rem] opacity-70 transition-opacity hover:opacity-100"
                        >
                          Open →
                        </a>
                      </div>
                      <ul className="mt-1 grid gap-0.5">
                        {items.map((sub) => (
                          <li key={sub.label}>
                            <a
                              href={sub.href}
                              target={sub.external ? "_blank" : undefined}
                              rel={sub.external ? "noopener" : undefined}
                              tabIndex={isOpen ? 0 : -1}
                              onClick={() => setOpenMenu(null)}
                              className={`group/item flex items-center justify-between gap-3 rounded-xl px-3 py-2 transition-colors duration-200 ${
                                onDark ? "hover:bg-white/10" : "hover:bg-onyx/8"
                              }`}
                            >
                              <span className="min-w-0">
                                <span className="block text-[0.9375rem] font-medium leading-tight tracking-[-0.015em]">
                                  {sub.label}
                                </span>
                                <span
                                  className={`mt-0.5 block truncate text-[0.75rem] leading-tight ${
                                    onDark ? "text-white/60" : "text-stone"
                                  }`}
                                >
                                  {sub.note}
                                </span>
                              </span>
                              {sub.external ? (
                                <ArrowUpRight
                                  size={15}
                                  aria-hidden
                                  className="shrink-0 text-ember transition-transform duration-200 group-hover/item:-translate-y-0.5 group-hover/item:translate-x-0.5"
                                />
                              ) : (
                                <ArrowRight
                                  size={15}
                                  aria-hidden
                                  className="shrink-0 opacity-45 transition-all duration-200 group-hover/item:translate-x-0.5 group-hover/item:text-ember group-hover/item:opacity-100"
                                />
                              )}
                            </a>
                          </li>
                        ))}
                      </ul>
                      {label === "Contact" && (
                        <div className="px-3 py-2"><WhatsAppButton compact /></div>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        </nav>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => menu.current?.showModal()}
          className={`meta flex h-11 items-center gap-2 rounded-full border px-4 lg:hidden ${line}`}
        >
          <Plus size={14} aria-hidden /> Menu
        </button>
      </div>

      <dialog
        ref={menu}
        aria-label="Menu"
        className="menu m-0 h-dvh max-h-none w-screen max-w-none flex-col bg-onyx text-white"
      >
        <div className="shell flex h-16 shrink-0 items-center justify-between">
          <Wordmark onClick={() => menu.current?.close()} />
          <button
            type="button"
            onClick={() => menu.current?.close()}
            className="meta flex h-11 items-center gap-2 rounded-full border border-white/20 px-4"
          >
            <X size={14} aria-hidden /> Close
          </button>
        </div>
        <nav aria-label="Mobile" className="shell flex min-h-0 grow flex-col overflow-y-auto overscroll-contain pb-8 pt-4">
          <ul className="my-auto grid gap-x-8 md:grid-cols-2">
            {navigation.map(({ label, href, items }, i) => (
              <li key={label} style={{ "--i": i } as React.CSSProperties} className="border-t border-white/15 py-2.5">
                <a
                  href={href}
                  onClick={() => menu.current?.close()}
                  className="display flex items-center justify-between text-[clamp(2rem,min(10vw,5svh),3.5rem)] leading-none"
                >
                  {label}
                  <ArrowUpRight aria-hidden size={23} className="text-ember" />
                </a>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {items.map((sub) => (
                    <a
                      key={sub.label}
                      href={sub.href}
                      target={sub.external ? "_blank" : undefined}
                      rel={sub.external ? "noopener" : undefined}
                      onClick={() => menu.current?.close()}
                      className="meta rounded-full border border-white/15 px-3 py-2 text-[0.6875rem] text-white/75 transition-colors hover:border-white/40 hover:text-white"
                    >
                      {sub.label}
                    </a>
                  ))}
                  {label === "Contact" && <WhatsAppButton compact />}
                </div>
              </li>
            ))}
          </ul>
          <p className="meta mt-6 text-white/65">{site.descriptor}</p>
        </nav>
      </dialog>
      <WhatsAppDialog />
    </header>
  );
}

function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <a
      href="/#top"
      onClick={onClick}
      aria-label={`${site.name}, back to top`}
      className="display flex h-11 items-center text-[1.75rem]"
    >
      {site.name}
      <span aria-hidden className="ml-1 mt-3 size-1.5 rounded-full bg-ember" />
    </a>
  );
}
