import { ArrowUpRight } from "lucide-react";
import { links } from "@/lib/config";
import type { Template } from "@/lib/templates/list";

export const preview = (slug: string) => `/templates-preview/${slug}.webp`;

/** Browser window with a full-page preview that scrolls itself on hover. */
export function TemplateCard({ template, pages = 0, large = false }: { template: Template; pages?: number; large?: boolean }) {
  const { slug, name, industry, style } = template;

  return (
    <a href={`${links.templates}${slug}/`} className="template-card group flex min-h-0 flex-col">
      <div className="flex min-h-0 flex-col border border-ink/12 bg-white transition-[box-shadow,translate] duration-500 ease-weighted group-hover:-translate-y-1 group-hover:shadow-[0_28px_50px_-30px_rgb(0_0_0/0.5)] md:grow">
        <div aria-hidden className="flex h-6 shrink-0 items-center gap-1 border-b border-ink/12 px-2.5">
          {[0, 1, 2].map((i) => (
            <i key={i} className="size-1.5 rounded-full bg-mist" />
          ))}
          <span className="ml-auto text-[0.75rem] leading-none text-stone">{pages > 1 ? `${pages} pages` : "Homepage"}</span>
        </div>
        <div
          className={`template-window relative overflow-hidden bg-fog lg:aspect-auto lg:min-h-28 lg:grow ${
            large ? "aspect-[4/3] md:aspect-auto md:grow" : "aspect-[4/5]"
          }`}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={`/templates-preview/${large ? "lead" : "card"}/${slug}.webp`}
            alt=""
            loading="lazy"
            decoding="async"
            draggable={false}
            className="absolute inset-x-0 top-0 w-full"
          />
        </div>
      </div>
      <div className="flex items-start justify-between gap-3 pt-3">
        <div className="min-w-0">
          <h3
            className={`leading-[1.1] tracking-[-0.025em] text-ink ${large ? "text-[1.625rem]" : "text-[1.1875rem]"}`}
          >
            {name}
          </h3>
          <p className="mt-1 text-[0.9375rem] leading-[1.3] text-stone">
            {industry}. {style}.
            <span className="sr-only"> {pages > 1 ? `${pages} pages.` : "Homepage design."}</span>
          </p>
        </div>
        <span
          aria-hidden
          className={`grid shrink-0 place-items-center rounded-full bg-onyx text-white transition-colors duration-300 group-hover:bg-ember group-hover:text-onyx ${
            large ? "size-11" : "size-8 max-sm:hidden"
          }`}
        >
          <ArrowUpRight size={large ? 19 : 15} />
        </span>
      </div>
    </a>
  );
}
