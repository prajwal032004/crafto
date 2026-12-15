"use client";

import { useEffect } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight } from "lucide-react";
import { links, site } from "@/lib/config";
import type { Template } from "@/lib/templates/list";

const pill =
  "flex h-10 items-center gap-2 rounded-full border border-white/20 px-3 transition-colors duration-300 hover:bg-white hover:text-onyx";
const page = (t: Template) => `${links.templates}${t.slug}/`;

type Props = { template: Template; number: number; previous: Template; next: Template };

/** Slim bar above a concept website: back, browse, and ask for this style. */
export function TemplateBar({ template, number, previous, next }: Props) {
  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      // Arrow keys belong to the choices and scrolling rails when those have focus.
      if ((event.target as HTMLElement).closest("input, [role='group']")) return;
      if (event.key === "Escape") window.location.href = links.templates;
      if (event.key === "ArrowLeft") window.location.href = page(previous);
      if (event.key === "ArrowRight") window.location.href = page(next);
    };
    document.addEventListener("keydown", keys);
    return () => document.removeEventListener("keydown", keys);
  }, [previous, next]);

  return (
    <header className="meta sticky top-0 z-50 flex h-[3.375rem] items-center gap-1.5 bg-onyx px-3 text-white">
      <a
        href="/"
        aria-label={`${site.name} home`}
        className="display flex h-10 items-center pr-2 text-[1.375rem] max-sm:hidden"
      >
        {site.name}
        <span aria-hidden className="ml-1 mt-2.5 size-1.5 rounded-full bg-ember" />
      </a>
      <a href={links.templates} className={pill}>
        <ArrowLeft size={15} aria-hidden />
        <span className="max-sm:sr-only">All templates</span>
      </a>
      <p className="min-w-0 grow truncate px-2 text-white/75 md:text-center">
        <span className="max-lg:hidden">{String(number).padStart(2, "0")} / </span>
        <span className="text-white">{template.name}</span>
        <span className="max-lg:hidden">, {template.industry}. Concept</span>
      </p>
      <a href={page(previous)} aria-label={`Previous: ${previous.name}`} className={pill}>
        <ChevronLeft size={15} aria-hidden />
      </a>
      <a href={page(next)} aria-label={`Next: ${next.name}`} className={pill}>
        <ChevronRight size={15} aria-hidden />
      </a>
      <a
        href={`/?template=${template.slug}#contact`}
        className="flex h-10 shrink-0 items-center rounded-full bg-ember px-4 text-onyx transition-colors duration-300 hover:bg-white"
      >
        <span className="sm:hidden">I want this</span>
        <span className="max-sm:hidden">Want this style?</span>
      </a>
    </header>
  );
}
