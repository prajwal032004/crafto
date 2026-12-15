import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { CategoryBar } from "@/components/CategoryBar";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { Reveal } from "@/components/Reveal";
import { Tag } from "@/components/SectionHeading";
import { TemplateCard } from "@/components/TemplateCard";
import { TemplateStrip } from "@/components/TemplateStrip";
import { links } from "@/lib/config";
import { templatesPage as copy } from "@/lib/content";
import { categories, templates } from "@/lib/templates/list";

const title = "Templates | Tevanza";
const image = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "Tevanza, founder-led digital studio: The craftsmanship you deserve.",
};

export const metadata: Metadata = {
  title,
  description: copy.lead,
  alternates: { canonical: links.templates },
  openGraph: { title, description: copy.lead, url: links.templates, images: [image] },
  twitter: { card: "summary_large_image", title, description: copy.lead, images: [image] },
};

const facts = [
  [templates.length, "Concepts"],
  [categories.length, "Industries"],
  ["100%", "Custom-built"],
];

export default function TemplatesPage() {
  return (
    <>
      <Navbar />
      <main id="top">
        <section
          data-tone="dark"
          className="hero-sky flex flex-col overflow-clip pt-24 text-white lg:h-svh lg:min-h-[35rem]"
        >
          <div className="shell">
            <Tag dark>{copy.eyebrow}</Tag>
            <h1 className="display mt-4 text-[19vw] leading-[0.98] lg:text-[min(13.6vw,29svh)]">
              <span className="sr-only">{copy.title}</span>
              <span aria-hidden>
                {copy.title.split(" ").map((word, i) => (
                  <span key={word}>
                    <span className="hero-word" style={{ "--i": i } as React.CSSProperties}>
                      <span>{word}</span>
                    </span>{" "}
                  </span>
                ))}
              </span>
            </h1>
            <div className="hero-fade mt-6 grid gap-x-10 gap-y-7 lg:mt-[3svh] lg:grid-cols-[1.3fr_1fr] lg:items-end">
              <p className="lede max-w-[38em] text-white/85">{copy.lead}</p>
              <dl className="flex gap-x-10 lg:justify-end">
                {facts.map(([value, label]) => (
                  <div key={label} className="flex flex-col-reverse">
                    <dt className="meta mt-1.5 text-white/75">{label}</dt>
                    <dd className="display text-[2.5rem] lg:text-[min(3.25rem,7svh)]">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
          <TemplateStrip
            rows={[categories.flatMap((c) => c.templates.slice(2, 4))]}
            className="hero-fade mt-10 lg:mt-[4svh] lg:min-h-0 lg:grow"
            windowClass="aspect-[16/11] h-44 lg:h-full lg:min-h-32"
          />
        </section>

        <CategoryBar categories={categories.map(({ id, name }) => ({ id, name }))} />

        {categories.map(({ id, name, note, templates: [first, ...rest] }) => (
          <section
            key={id}
            id={id}
            data-fit
            aria-labelledby={`${id}-title`}
            className="scroll-mt-[7.25rem] border-b border-ink/12 py-14 lg:flex lg:h-[calc(100svh-7.25rem)] lg:min-h-[34rem] lg:flex-col lg:py-[clamp(1rem,3svh,2.25rem)]"
          >
            <div className="shell lg:flex lg:min-h-0 lg:grow lg:flex-col">
              <Reveal>
                <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-2">
                  <h2
                    id={`${id}-title`}
                    className="display text-[clamp(2.5rem,11vw,4rem)] text-ink lg:text-[min(4.6vw,9svh,4.75rem)]"
                  >
                    {name}
                  </h2>
                  <p className="lede text-stone">{note}</p>
                </div>
              </Reveal>
              <ul className="mt-7 grid grid-cols-2 gap-x-3 gap-y-7 lg:mt-[clamp(0.75rem,2.4svh,1.75rem)] lg:min-h-0 lg:grow lg:grid-cols-[2fr_1fr_1fr] lg:grid-rows-2 lg:gap-x-5 lg:gap-y-[clamp(0.5rem,2svh,1.25rem)]">
                <li className="col-span-2 lg:col-span-1 lg:row-span-2 lg:grid lg:min-h-0">
                  <TemplateCard template={first} large />
                </li>
                {rest.map((template) => (
                  <li key={template.slug} className="lg:grid lg:min-h-0">
                    <TemplateCard template={template} />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        ))}

        <section
          data-tone="dark"
          data-fit
          className="fit bg-onyx text-center text-white max-lg:py-20"
        >
          <div className="shell flex flex-col items-center">
            <Tag dark>{copy.closing}</Tag>
            <h2 className="display mt-6 text-[clamp(3.25rem,15vw,11rem)] text-[#f1f1f1] lg:text-[min(11vw,26svh)]">
              {copy.closingTitle}
            </h2>
            <p className="lede mt-6 max-w-[36em] text-white/75">{copy.closingBody}</p>
            <a
              href={links.discuss}
              className="group mt-9 flex items-center gap-5 rounded-full bg-[#f1f1f1] py-2.5 pl-7 pr-2.5 text-[1.125rem] tracking-[-0.02em] text-onyx transition-colors duration-300 hover:bg-white sm:text-[1.375rem]"
            >
              Discuss your project
              <span className="grid size-12 place-items-center rounded-full bg-onyx text-white">
                <ArrowRight
                  aria-hidden
                  size={20}
                  className="transition-transform duration-500 ease-weighted group-hover:translate-x-1"
                />
              </span>
            </a>
            <p className="meta mt-9 text-white/65">{copy.note}</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
