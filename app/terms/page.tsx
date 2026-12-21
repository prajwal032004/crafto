import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { LegalSection } from "@/components/LegalText";
import { clientTerms } from "@/lib/clientTerms";
import { site } from "@/lib/config";
import { legal } from "@/lib/legal";

const title = `${legal.title} | ${site.name}`;

export const metadata: Metadata = {
  title,
  description: legal.headline,
  alternates: { canonical: "/terms/" },
  openGraph: {
    title,
    description: legal.headline,
    url: "/terms/",
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, type: "image/png" }],
  },
};

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main id="top">
        <section data-tone="dark" className="legal-hero bg-onyx pb-12 pt-32 text-white lg:pb-16 lg:pt-44">
          <div className="shell">
            <h1 className="hero-word">
              <span className="display text-[clamp(3.5rem,12.6vw,11.5rem)] leading-[0.98]">
                {legal.title}
              </span>
            </h1>
            <div className="hero-fade mt-8 flex flex-col gap-x-10 gap-y-5 md:flex-row md:items-end md:justify-between">
              <p className="max-w-[22em] text-[clamp(1.375rem,2vw,1.875rem)] leading-[1.15] tracking-[-0.03em]">
                {legal.headline}
              </p>
              <p className="meta text-white/75">Updated {legal.updated}</p>
            </div>
          </div>
        </section>

        <div className="shell grid gap-x-10 py-16 lg:grid-cols-12 lg:py-24">
          <nav aria-label="On this page" className="max-lg:mb-14 lg:col-span-4">
            <div className="legal-index lg:sticky lg:top-24" data-lenis-prevent>
              <ul className="flex flex-wrap gap-1.5">
                {[legal.services, ...legal.parts].map((part) => (
                  <li key={part.id}>
                    <a
                      href={`#${part.id}`}
                      className="meta flex min-h-11 items-center rounded-full border border-graphite/25 px-4 text-graphite transition-colors duration-300 hover:bg-onyx hover:text-white lg:min-h-9"
                    >
                      {part.title}
                    </a>
                  </li>
                ))}
              </ul>
              {/* Every section one click away, where there is room for the list */}
              <ol className="mt-6 hidden text-[clamp(0.8125rem,1.9svh,0.9375rem)] leading-[1.3] text-stone lg:block">
                {clientTerms.map(({ number, title: name }) => (
                  <li key={number}>
                    <a
                      href={`#section-${number}`}
                      className="flex gap-3 py-[clamp(1px,0.42svh,5px)] transition-colors duration-300 hover:text-ink"
                    >
                      <span className="w-5 shrink-0 tabular-nums">{number}</span>
                      {name}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </nav>
          <div className="space-y-20 lg:col-span-8 lg:space-y-28">
            <section id={legal.services.id} className="scroll-mt-8 lg:scroll-mt-24">
              <h2 className="heading text-ink">{legal.services.title}</h2>
              <p className="lede mb-10 mt-6 max-w-[40em] text-stone lg:mb-14">
                {legal.services.intro}
              </p>
              {clientTerms.map((section) => (
                <LegalSection key={section.number} section={section} />
              ))}
            </section>
            {legal.parts.map((part) => (
              <section key={part.id} id={part.id} className="scroll-mt-8 lg:scroll-mt-24">
                <h2 className="heading text-ink">{part.title}</h2>
                <div className="mt-8 lg:mt-12">
                  {part.sections.map((section) => (
                    <section
                      key={section.title}
                      className="grid gap-x-8 gap-y-3 border-t border-mist py-7 md:grid-cols-[2fr_3fr]"
                    >
                      <h3 className="text-[1.375rem] leading-[1.2] tracking-[-0.025em] text-ink">
                        {section.title}
                      </h3>
                      <div className="space-y-4 text-[1.0625rem] leading-[1.55] text-graphite">
                        {section.body.map((paragraph) => (
                          <p key={paragraph}>{paragraph}</p>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              </section>
            ))}
            <p className="lede border-t border-ink pt-7 text-stone">
              Questions about this page?{" "}
              <a
                href={`mailto:${site.email}`}
                className="inline-block border-b border-graphite/40 py-1 text-ink transition-colors duration-300 hover:border-ink"
              >
                {site.email}
              </a>
            </p>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
