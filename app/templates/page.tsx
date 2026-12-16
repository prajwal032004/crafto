import type { Metadata } from "next";
import { CategoryBar } from "@/components/CategoryBar";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PremiumSection } from "@/components/PremiumSection";
import { PillLink } from "@/components/PillLink";
import { Reveal } from "@/components/Reveal";
import { Tag } from "@/components/SectionHeading";
import { TemplateCard } from "@/components/TemplateCard";
import { TemplateStrip } from "@/components/TemplateStrip";
import { links } from "@/lib/config";
import { templatesPage as copy } from "@/lib/content";
import { pageCount } from "@/lib/sites";
import { categories, findTemplate, premium, type Template } from "@/lib/templates/list";

/** The opening row: finished sites that look nothing like each other. */
const opening = [
  "saffron-table", "darkfield", "popsmith", "studio-ferro", "kickfold", "maison-noor", "fluxboard", "hotel-parasol",
  "halflight", "tiny-orchard",
].map((slug) => findTemplate(slug) as Template);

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
      <main id="top">
        <section
          data-tone="dark"
          className="hero-sky flex flex-col overflow-clip pt-24 text-white lg:h-svh lg:min-h-[35rem]"
        >
          <div className="shell">
            <Tag dark>{copy.eyebrow}</Tag>
            <h1 className="display mt-4 text-[19vw] leading-[0.98] lg:text-[min(11.4vw,30svh,10.75rem)] lg:whitespace-nowrap">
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
            <p className="lede hero-fade mt-6 max-w-[46em] text-white/85 lg:mt-[3svh]">{copy.lead}</p>
          </div>
          <TemplateStrip
            rows={[opening]}
            className="hero-fade mt-10 lg:mt-[4svh] lg:min-h-0 lg:grow"
            windowClass="aspect-[16/11] h-44 lg:h-full lg:min-h-32"
          />
        </section>

        <CategoryBar
          categories={[{ id: premium.id, name: "Premium 3D" }, ...categories.map(({ id, name }) => ({ id, name }))]}
        />

        <PremiumSection
          category={premium}
          body={copy.premium}
          details={copy.premiumDetails}
          pages={Object.fromEntries(premium.templates.map(({ slug }) => [slug, pageCount(slug)]))}
        />

        {categories.map(({ id, name, note, templates: [first, ...rest] }, c) => (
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
              <ul className={`mt-7 grid grid-cols-2 gap-x-3 gap-y-7 lg:mt-[clamp(0.75rem,2.4svh,1.75rem)] lg:min-h-0 lg:grow ${c % 2 ? "lg:grid-cols-[1fr_1fr_2fr]" : "lg:grid-cols-[2fr_1fr_1fr]"} lg:grid-rows-2 lg:gap-x-5 lg:gap-y-[clamp(0.5rem,2svh,1.25rem)]`}>
                <li className={`col-span-2 lg:col-span-1 lg:row-span-2 lg:grid lg:min-h-0 ${c % 2 ? "lg:col-start-3 lg:row-start-1" : ""}`}>
                  <Reveal className="lg:grid lg:min-h-0">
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
            <p className="meta mt-9 text-white/65">{copy.note}</p>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
