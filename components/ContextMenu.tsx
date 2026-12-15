"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import * as m from "framer-motion/m";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Copy,
  Hash,
  Link as LinkIcon,
  Mail,
  RotateCw,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { links, site } from "@/lib/config";

type Item = { label: string; icon: LucideIcon; run: () => void; strong?: boolean };
type Menu = { x: number; y: number; heading: string; context: Item[]; page: Item[] };

const pages = [
  { label: "Home", href: "/" },
  { label: "Services", href: links.services },
  { label: "Our Work", href: links.work },
  { label: "Templates", href: links.templates },
];
const go = (href: string) => window.location.assign(href);
const visit = (href: string) => window.open(href, "_blank", "noopener,noreferrer");
const templateSlug = (path: string) => /^\/templates\/([\w-]+)\/?$/.exec(path)?.[1];

/**
 * The site's own right-click menu. It answers to what was clicked: selected text, a link,
 * a template or a section. Form fields, dialogs and touch screens keep the browser's menu,
 * and so does Shift + right-click outside the templates.
 */
export function ContextMenu() {
  const [menu, setMenu] = useState<Menu | null>(null);
  const [place, setPlace] = useState({ x: 0, y: 0 });
  const [toast, setToast] = useState("");
  const panel = useRef<HTMLDivElement>(null);
  const before = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const copy = async (text: string, done: string) => {
      try {
        await navigator.clipboard.writeText(text);
        setToast(done);
      } catch {
        setToast("Your browser blocked copying");
      }
    };

    const open = (event: MouseEvent) => {
      const target = event.target as HTMLElement;
      const here = window.location;
      const onTemplate = templateSlug(here.pathname);
      if (window.matchMedia("(pointer: coarse)").matches) return;
      if (event.shiftKey && !onTemplate) return;
      if (target.closest("input, textarea, select, dialog, [role='menu']")) return;
      event.preventDefault();

      const context: Item[] = [];
      let heading: string = site.descriptor;
      const text = window.getSelection()?.toString().trim();
      const link = target.closest<HTMLAnchorElement>("a[href]");
      const url = link && new URL(link.href);
      const linked = url && url.origin === here.origin ? templateSlug(url.pathname) : undefined;
      const section = target.closest<HTMLElement>("main section[id], main article[id]");

      if (text && !onTemplate) {
        heading = "Selected text";
        context.push({ label: "Copy text", icon: Copy, run: () => copy(text, "Text copied") });
      }
      if (onTemplate) {
        heading = "Concept template";
        context.push({
          label: "Want this style",
          icon: Sparkles,
          run: () => go(`/?template=${onTemplate}#contact`),
        });
      } else if (link && linked) {
        heading = "Template";
        context.push(
          { label: "Open template", icon: ArrowUpRight, run: () => go(link.href) },
          {
            label: "Want this style",
            icon: Sparkles,
            run: () => go(`/?template=${linked}#contact`),
          },
        );
      } else if (link && url?.protocol === "mailto:") {
        heading = "Email";
        context.push({ label: "Write an email", icon: Mail, run: () => go(link.href) });
      } else if (link && url && /^https?:$/.test(url.protocol)) {
        heading = "Link";
        context.push(
          { label: "Open in new tab", icon: ArrowUpRight, run: () => visit(link.href) },
          { label: "Copy link", icon: LinkIcon, run: () => copy(link.href, "Link copied") },
        );
      } else if (section && !text) {
        heading = "This section";
        context.push({
          label: "Copy link to section",
          icon: Hash,
          run: () => copy(`${here.origin}${here.pathname}#${section.id}`, "Section link copied"),
        });
      }

      before.current = document.activeElement as HTMLElement;
      setToast("");
      setMenu({
        x: event.clientX,
        y: event.clientY,
        heading,
        context,
        page: [
          {
            label: "Copy page link",
            icon: LinkIcon,
            run: () => copy(here.href.split("#")[0], "Page link copied"),
          },
          {
            label: "Copy our email",
            icon: Mail,
            run: () => copy(site.email, "Email address copied"),
          },
          { label: "Start a project", icon: ArrowRight, strong: true, run: () => go(links.discuss) },
        ],
      });
    };
    document.addEventListener("contextmenu", open);
    return () => document.removeEventListener("contextmenu", open);
  }, []);

  // Keep the menu on the screen, opening towards the space there is.
  useLayoutEffect(() => {
    const box = panel.current;
    if (!menu || !box) return;
    const fit = (at: number, size: number, room: number) =>
      Math.max(8, Math.min(at + size > room - 8 ? at - size : at, room - size - 8));
    setPlace({
      x: fit(menu.x, box.offsetWidth, document.documentElement.clientWidth),
      y: fit(menu.y, box.offsetHeight, window.innerHeight),
    });
    box.focus({ preventScroll: true });
  }, [menu]);

  useEffect(() => {
    if (!menu) return;
    const close = () => setMenu(null);
    const press = (event: PointerEvent) => {
      if (!panel.current?.contains(event.target as Node)) close();
    };
    const keys = (event: KeyboardEvent) => {
      const items = Array.from(
        panel.current?.querySelectorAll<HTMLElement>("[role='menuitem']") ?? [],
      );
      const at = items.indexOf(document.activeElement as HTMLElement);
      const focus = (i: number) => items[(i + items.length) % items.length]?.focus();
      if (event.key === "Escape") {
        close();
        before.current?.focus?.({ preventScroll: true });
      } else if (event.key === "ArrowDown" || event.key === "ArrowRight") focus(at + 1);
      else if (event.key === "ArrowUp" || event.key === "ArrowLeft") focus(at < 0 ? -1 : at - 1);
      else if (event.key === "Home") focus(0);
      else if (event.key === "End") focus(-1);
      else if (event.key === "Tab") close();
      else return;
      // The page's own shortcuts stay quiet while the menu is open.
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener("pointerdown", press, true);
    window.addEventListener("keydown", keys, true);
    window.addEventListener("wheel", close, { passive: true });
    window.addEventListener("resize", close);
    window.addEventListener("blur", close);
    return () => {
      window.removeEventListener("pointerdown", press, true);
      window.removeEventListener("keydown", keys, true);
      window.removeEventListener("wheel", close);
      window.removeEventListener("resize", close);
      window.removeEventListener("blur", close);
    };
  }, [menu]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(""), 2200);
    return () => clearTimeout(timer);
  }, [toast]);

  const pick = (run: () => void) => () => {
    setMenu(null);
    run();
  };
  const controls = [
    { label: "Back", icon: ArrowLeft, run: () => history.back() },
    { label: "Forward", icon: ArrowRight, run: () => history.forward() },
    { label: "Reload", icon: RotateCw, run: () => window.location.reload() },
    { label: "Back to top", icon: ArrowUp, run: () => window.scrollTo({ top: 0 }) },
  ];
  const lit = "outline-none transition-colors duration-200 hover:bg-white hover:text-onyx focus:bg-white focus:text-onyx";

  return (
    <>
      <AnimatePresence>
        {menu && (
          <m.div
            ref={panel}
            role="menu"
            aria-label={`${site.name} menu`}
            tabIndex={-1}
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, transition: { duration: 0.12 } }}
            transition={{ duration: 0.38 }}
            style={{ left: place.x, top: place.y }}
            onContextMenu={(event) => event.preventDefault()}
            className="fixed z-[250] max-h-[calc(100svh-1rem)] w-[17.5rem] select-none overflow-y-auto border border-white/15 bg-onyx font-sans text-white outline-none"
          >
            <div className="flex items-center justify-between border-b border-white/15 py-2 pl-4 pr-2">
              <span aria-hidden className="display flex items-center text-[1.25rem]">
                {site.name}
                <span className="ml-1 mt-2 size-1.5 rounded-full bg-ember" />
              </span>
              <div className="flex">
                {controls.map(({ label, icon: Icon, run }) => (
                  <button
                    key={label}
                    type="button"
                    role="menuitem"
                    tabIndex={-1}
                    aria-label={label}
                    title={label}
                    onClick={pick(run)}
                    className={`grid size-9 place-items-center rounded-full text-white/75 ${lit}`}
                  >
                    <Icon size={15} aria-hidden />
                  </button>
                ))}
              </div>
            </div>

            <p className="meta px-4 pb-1 pt-3 text-white/60">{menu.heading}</p>
            {[...menu.context, ...menu.page].map(({ label, icon: Icon, run, strong }, i) => (
              <button
                key={label}
                type="button"
                role="menuitem"
                tabIndex={-1}
                onClick={pick(run)}
                className={`group/item flex h-10 w-full items-center justify-between gap-3 px-4 text-left text-[1rem] tracking-[-0.015em] ${lit} ${
                  strong ? "mt-1.5 bg-ember text-onyx" : ""
                } ${i > 0 && i === menu.context.length ? "border-t border-white/15" : ""}`}
              >
                <span className="transition-transform duration-300 ease-weighted group-hover/item:translate-x-1 group-focus/item:translate-x-1">
                  {label}
                </span>
                <Icon size={15} aria-hidden className="shrink-0" />
              </button>
            ))}

            <div className="grid grid-cols-2 gap-px bg-white/15">
              {pages.map(({ label, href }) => (
                <button
                  key={href}
                  type="button"
                  role="menuitem"
                  tabIndex={-1}
                  onClick={pick(() => go(href))}
                  className={`meta flex h-10 items-center gap-2 bg-onyx px-4 ${lit}`}
                >
                  <span aria-hidden>+</span> {label}
                </button>
              ))}
            </div>
          </m.div>
        )}
      </AnimatePresence>

      <div
        role="status"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-[251] flex justify-center"
      >
        <AnimatePresence>
          {toast && (
            <m.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8, transition: { duration: 0.2 } }}
              transition={{ duration: 0.4 }}
              className="flex items-center gap-2.5 border border-white/15 bg-onyx px-4 py-3 text-[1rem] text-white"
            >
              <span aria-hidden className="size-2 rounded-full bg-ember" />
              {toast}
            </m.p>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}
