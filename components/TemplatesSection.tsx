import { ArrowRight } from "lucide-react";
import { links } from "@/lib/config";
import { categories } from "@/lib/templates/list";
import { SectionHeading } from "./SectionHeading";
import { TemplateStrip } from "./TemplateStrip";

/** Two per industry, so the home page shows the full spread. */
const rows = [0, 1].map((n) => categories.map((c) => c.templates[n]));

export function TemplatesSection() {
  return (
    <section id="templates" data-fit className="fit overflow-clip bg-fog max-lg:py-20">
      <div className="shell">
        <SectionHeading
          eyebrow="Templates"
          headline="A wide range of directions. Start with one you like."
          body="Concept websites for many kinds of business, designed by us. Open any of them, then ask for that style. Yours is built from scratch around your brand."
        />
      </div>
      <TemplateStrip
        rows={rows}
        className="mt-10 lg:mt-[clamp(1rem,4svh,3rem)] lg:grow"
        windowClass="aspect-[16/10] h-[10.5rem] lg:h-[min(21svh,20rem)]"
      />
      <div className="shell mt-8 flex flex-wrap items-center justify-between gap-x-8 gap-y-5 lg:mt-[clamp(0.75rem,3svh,2rem)]">
        <ul className="flex flex-wrap gap-1.5 max-lg:hidden">
          {categories.slice(0, 6).map(({ id, name }) => (
            <li key={id}>
              <a
                href={`${links.templates}#${id}`}
                className="meta flex h-10 items-center rounded-full border border-ink/25 px-3.5 transition-colors duration-300 hover:bg-onyx hover:text-white"
              >
                {name}
              </a>
            </li>
          ))}
        </ul>
        <a
          href={links.templates}
          className="group flex items-center gap-5 rounded-full bg-onyx py-2 pl-7 pr-2 text-[1.125rem] tracking-[-0.02em] text-white transition-colors duration-300 hover:bg-graphite"
        >
          See all templates
          <span className="grid size-11 place-items-center rounded-full bg-white text-onyx">
            <ArrowRight
              aria-hidden
              size={19}
              className="transition-transform duration-500 ease-weighted group-hover:translate-x-1"
            />
          </span>
        </a>
      </div>
    </section>
  );
}
