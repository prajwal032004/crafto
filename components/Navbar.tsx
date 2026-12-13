"use client";

import { useEffect, useRef, useState } from "react";
import { Plus, X } from "lucide-react";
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
    const wide = window.matchMedia("(min-width: 48rem)");
    const onWide = () => {
      if (wide.matches) menu.current?.close();
    };
    wide.addEventListener("change", onWide);

    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
      wide.removeEventListener("change", onWide);
    };
  }, []);

  const tone: Tone = !onDark ? "light" : scrolled ? "dark" : "clear";
  const line = onDark ? "border-white/20" : "border-graphite/20";

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${tones[tone]}`}>
      <div className="shell flex h-16 items-center justify-between">
        <Wordmark />
        <nav aria-label="Primary" className="hidden md:block">
          <ul className="flex gap-1.5">
            {navigation.map(({ label, href }) => (
              <li key={label}>
                <a
                  href={href}
                  className={`meta group flex items-center gap-2 rounded-full border px-3 py-[7px] transition-colors duration-300 ${line} ${
                    onDark ? "hover:bg-white hover:text-onyx" : "hover:bg-onyx hover:text-white"
                  }`}
                >
                  <span
                    aria-hidden
                    className="transition-transform duration-300 ease-weighted group-hover:rotate-90"
                  >
                    +
                  </span>
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <button
          type="button"
          aria-haspopup="dialog"
          onClick={() => menu.current?.showModal()}
          className={`meta flex h-11 items-center gap-2 rounded-full border px-4 md:hidden ${line}`}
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
        <nav aria-label="Mobile" className="shell flex grow flex-col justify-end pb-8">
          <ul>
            {navigation.map(({ label, href }) => (
              <li key={label} className="border-t border-white/15">
                <a
                  href={href}
                  onClick={() => menu.current?.close()}
                  className="display block py-3 text-[clamp(2.75rem,15vw,4.5rem)]"
                >
                  {label}
                </a>
              </li>
            ))}
          </ul>
          <p className="meta mt-8 text-white/65">{site.descriptor}</p>
        </nav>
      </dialog>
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
