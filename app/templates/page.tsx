import { existsSync } from "node:fs";
import { join } from "node:path";
import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import { CategoryBar } from "@/components/CategoryBar";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PremiumSection } from "@/components/PremiumSection";
import { PillLink } from "@/components/PillLink";
import { Reveal } from "@/components/Reveal";
import { Tag } from "@/components/SectionHeading";
import { TemplateCard } from "@/components/TemplateCard";
import { TemplatesMain } from "@/components/TemplatesMain";
import { TemplateWall } from "@/components/TemplateWall";
import { links } from "@/lib/config";
import { templatesPage as copy } from "@/lib/content";
import { pageCount } from "@/lib/sites";
import { categories, premium } from "@/lib/templates/list";

/** The wall behind the opening: finished sites that look nothing like each other. */
const wall = [
  ["darkfield", "popsmith", "maison-noor", "tillo", "studio-ferro"],
  ["karvane", "saffron-table", "fluxboard", "hotel-parasol", "kickfold"],
  ["tiny-orchard", "long-sunday", "palisade-security", "popsmith", "halflight"],
  ["parley", "maison-noor", "karvane", "studio-ferro", "saffron-table"],
];

/** Which 3D sites have a recorded clip and a still yet, checked when the page is built. */
const shelf = join(process.cwd(), "public", "templates-preview", "3d");
const shelved = () =>
  Object.fromEntries(
    premium.templates.map(({ slug }) => [slug, { poster: existsSync(join(shelf, `${slug}.webp`)), clip: existsSync(join(shelf, `${slug}.mp4`)) }]),
  );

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

export default function TemplatesPage() {
  return (
    <>
      <Navbar />
      <TemplatesMain>
        <section
          data-tone="dark"
          className="relative isolate flex min-h-[40rem] flex-col justify-center overflow-clip bg-[#0a0a0b] pt-28 pb-16 text-white lg:h-svh lg:min-h-[35rem] lg:pt-20 lg:pb-0"
        >
          <TemplateWall rows={wall} className="catalogue-wall" />
          <div className="shell relative">
            <p className="catalogue-kicker hero-fade meta flex flex-wrap items-center gap-x-3 gap-y-2 text-white/85">
              <span className="rounded-full border border-white/25 px-4 py-2">{copy.eyebrow}</span>
              <ArrowRight aria-hidden size={16} className="text-ember" />
              <span className="rounded-full border border-white/25 px-4 py-2">{copy.built}</span>
            </p>
            <h1
              aria-label={copy.title}
              className="display mt-7 max-w-[5em] text-[18vw] sm:text-[min(14vw,15svh)] leading-[0.98] lg:mt-[3.5svh] lg:text-[min(11.5vw,23svh,13rem)]"
            >
              {copy.title.split(" ").map((word, i) => (
                <span key={word} aria-hidden>
                  <span className="hero-word" style={{ "--i": i } as React.CSSProperties}>
                    <span>{word}</span>
                  </span>{" "}
                </span>
              ))}
            </h1>
            <p className="lede hero-fade mt-6 max-w-[34em] text-white/90 lg:mt-[3svh]">{copy.lead}</p>
            <div className="hero-fade mt-8 lg:mt-[4svh]">
              <PillLink href={`#${premium.id}`} look="light">
                See the templates
              </PillLink>
            </div>
          </div>
        </section>

        <PremiumSection
          category={premium}
          body={copy.premium}
          details={copy.premiumDetails}
          pages={Object.fromEntries(premium.templates.map(({ slug }) => [slug, pageCount(slug)]))}
          media={shelved()}
        />

        <CategoryBar categories={categories.map(({ id, name }) => ({ id, name }))} />

        {categories.map(({ id, name, note, templates: [first, ...rest] }, c) => (
          <section
            key={id}
            data-category
            id={id}
            data-fit
            aria-labelledby={`${id}-title`}
            className="scroll-mt-14 border-b border-ink/12 py-10 sm:py-14 lg:[content-visibility:auto] lg:[contain-intrinsic-size:auto_calc(100svh-7.25rem)] lg:flex lg:h-[calc(100svh-7.25rem)] lg:min-h-[34rem] lg:flex-col lg:py-[clamp(1rem,3svh,2.25rem)]"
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
              <ul className={`mt-7 grid grid-cols-2 gap-x-3 gap-y-7 md:grid-cols-[2fr_1fr_1fr] md:gap-x-5 lg:mt-[clamp(0.75rem,2.4svh,1.75rem)] lg:min-h-0 lg:grow ${c % 2 ? "lg:grid-cols-[1fr_1fr_2fr]" : "lg:grid-cols-[2fr_1fr_1fr]"} lg:grid-rows-2 lg:gap-x-5 lg:gap-y-[clamp(0.5rem,2svh,1.25rem)]`}>
                <li className={`col-span-2 md:col-span-1 md:row-span-2 md:grid md:min-h-0 ${c % 2 ? "lg:col-start-3 lg:row-start-1" : ""}`}>
                  <Reveal className="md:grid md:min-h-0">
                    <TemplateCard template={first} pages={pageCount(first.slug)} large />
                  </Reveal>
                </li>
                {rest.map((template, i) => (
                  <li key={template.slug} className="lg:grid lg:min-h-0">
                    <Reveal className="lg:grid lg:min-h-0" delay={0.08 + i * 0.07}>
                      <TemplateCard template={template} pages={pageCount(template.slug)} />
                    </Reveal>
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
            <div className="mt-9">
              <PillLink href={links.discuss} look="light">
                Discuss your project
              </PillLink>
            </div>
            <p className="mt-9 max-w-[40em] text-[1.0625rem] leading-[1.45] text-white/75">{copy.setup}</p>
            <p className="meta mt-6 text-white/65">{copy.note}</p>
          </div>
        </section>
      </TemplatesMain>
      <Footer />
    </>
  );
}
