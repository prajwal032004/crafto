import { existsSync } from "node:fs";
import { join } from "node:path";
import type { Metadata } from "next";
import { CategoryBar } from "@/components/CategoryBar";
import { CategoryStage } from "@/components/CategoryStage";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PremiumSection } from "@/components/PremiumSection";
import { PillLink } from "@/components/PillLink";
import { TemplatesMain } from "@/components/TemplatesMain";
import { TemplateWall } from "@/components/TemplateWall";
import { links } from "@/lib/config";
import { templatesPage as copy } from "@/lib/content";
import { pageCount } from "@/lib/sites";
import { categories, premium } from "@/lib/templates/list";
import "./catalogue.css";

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
        <section data-tone="dark" className="op">
          <div className="op-deep">
            <TemplateWall rows={wall} className="catalogue-wall" />
          </div>
          <div className="shell op-in">
            <h1 aria-label={copy.title} className="display">
              {copy.title.split(" ").map((word, i) => (
                <span key={word} aria-hidden>
                  <span className="hero-word" style={{ "--i": i } as React.CSSProperties}>
                    <span>{word}</span>
                  </span>{" "}
                </span>
              ))}
            </h1>
            <div className="op-foot hero-fade">
              <p className="lede">{copy.lead}</p>
              <div className="op-go">
                <PillLink href={`#${premium.id}`} look="light">
                  See the 3D sites
                </PillLink>
                <a href={`#${categories[0].id}`}>Browse by industry</a>
              </div>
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

        {categories.map((category, i) => (
          <CategoryStage
            key={category.id}
            category={category}
            pages={Object.fromEntries(category.templates.map(({ slug }) => [slug, pageCount(slug)]))}
            flip={i % 2 === 1}
          />
        ))}

        <section data-tone="dark" className="ct-end">
          <TemplateWall rows={wall} />
          <div className="shell">
            <p className="lede !m-0">{copy.closing}</p>
            <h2 className="display">{copy.closingTitle}</h2>
            <p className="lede">{copy.closingBody}</p>
            <PillLink href={links.discuss} look="light">
              Discuss your project
            </PillLink>
            <p className="small">{copy.setup} {copy.note}</p>
          </div>
        </section>
      </TemplatesMain>
      <Footer />
    </>
  );
}
