import type { Metadata } from "next";
import { Check, Minus } from "lucide-react";
import { AnimatedText } from "@/components/AnimatedText";
import { Collaboration } from "@/components/Collaboration";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { PillLink } from "@/components/PillLink";
import { ProjectStages } from "@/components/ProjectStages";
import { Tag } from "@/components/SectionHeading";
import { ServicesHero, ServicesMain } from "@/components/ServicesHero";
import { links, site } from "@/lib/config";
import { faqs, offer, services, servicesPage } from "@/lib/services";
import styles from "./services.module.css";

const title = "Web Design Services | Tevanza";
const description =
  "Fast, secure static websites: design, development, landing pages, business sites and revamps. See what is included, how a project runs and answers to common questions.";
const image = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "Tevanza, founder-led digital studio: The craftsmanship you deserve.",
};

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: links.services },
  openGraph: { title, description, url: links.services, images: [image] },
  twitter: { card: "summary_large_image", title, description, images: [image] },
};

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    ...services.map((service) => ({
      "@type": "Service",
      name: service.title,
      description: service.intro,
      serviceType: service.title,
      provider: { "@type": "Organization", name: site.name, url: site.url, sameAs: [site.linkedin, site.instagram] },
      url: `${site.url}${links.services}#${service.slug}`,
    })),
    {
      "@type": "FAQPage",
      mainEntity: faqs.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  ],
};

export default function ServicesPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData).replace(/</g, "\\u003c") }}
      />
      <Navbar />
      <ServicesMain>
        <ServicesHero />

        <section className="bg-white py-14 lg:py-16">
          <div className="shell">
            <Tag>What we do</Tag>
            <AnimatedText
              text="Six ways we help businesses grow online."
              className="heading mt-5 max-w-[13em] text-graphite"
            />
            {services.map(({ slug, index, title, intro, visual, points, note }) => (
              <article
                key={slug}
                id={slug}
                aria-labelledby={`${slug}-title`}
                data-service
                className="relative mt-12 grid scroll-mt-20 gap-x-12 gap-y-7 pt-7 lg:mt-16 lg:grid-cols-12"
              >
                <span aria-hidden data-rule className="absolute inset-x-0 top-0 h-px origin-left bg-ink/30" />
                <div className="lg:col-span-4">
                  <div className="lg:sticky lg:top-24">
                    <div data-label className="flex items-center gap-4">
                      <span className="display text-[3.5rem] text-ember lg:text-[4.4rem]">{index}</span>
                      <h3
                        id={`${slug}-title`}
                        className="text-[clamp(1.75rem,2.6vw,2.5rem)] leading-[1.05] tracking-[-0.04em]"
                      >
                        {title}
                      </h3>
                    </div>
                    <p className="mt-3 max-w-[30em] text-[1.0625rem] leading-[1.45] text-stone">{intro}</p>
                    <div className={styles.symbol} data-symbol aria-hidden>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img loading="lazy" src={`/services/${visual}.webp`} width="900" height="710" alt="" />
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-8">
                  <ul data-features className="grid gap-px bg-ink/10 pb-px sm:grid-cols-2">
                    {points.map((point) => (
                      <li
                        key={point.title}
                        className="flex gap-4 bg-white p-4 transition-colors duration-500 hover:bg-canvas sm:p-5 sm:[&:last-child:nth-child(odd)]:col-span-2"
                      >
                        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-onyx/10">
                          <Check size={16} aria-hidden />
                        </span>
                        <div>
                          <h4 className="pt-1 text-[1.125rem] leading-[1.25] tracking-[-0.015em]">
                            {point.title}
                          </h4>
                          <p className="mt-1.5 text-[0.9375rem] leading-[1.45] text-stone">{point.text}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  {note && (
                    <p className="mt-4 border border-onyx/20 bg-onyx/5 p-4 text-[0.9375rem] leading-[1.45] text-graphite">
                      <strong className="font-semibold text-ink">Good to know: </strong>
                      {note}
                    </p>
                  )}
                  <div className="mt-5">
                    <PillLink href={links.discuss}>Discuss {title.toLowerCase()}</PillLink>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="included" data-tone="dark" className="scroll-mt-16 bg-onyx py-14 text-white lg:pb-16 lg:pt-20">
          <div className="shell">
            <Tag dark>What you get</Tag>
            <AnimatedText text="Included with every website." className="heading mt-5 text-[#f1f1f1]" />
            <div className="mt-8 grid gap-3 lg:grid-cols-12">
              <div className="flex flex-col justify-between bg-canvas p-5 text-ink sm:p-8 lg:col-span-8">
                <ul className="grid gap-x-10 sm:grid-cols-2">
                  {offer.included.map((item) => (
                    <li
                      key={item}
                      className="flex gap-3 border-b border-ink/10 py-3 text-[1.0625rem] leading-[1.35]"
                    >
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-onyx text-white">
                        <Check size={12} aria-hidden />
                      </span>
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-4">
                  <PillLink href={links.discuss} look="dark">
                    Get a quote
                  </PillLink>
                  <p className="max-w-[24em] text-[0.9375rem] leading-[1.4] text-stone">
                    Scope, timeline and cost in one written document, after a short conversation.
                  </p>
                </div>
              </div>
              <div className="border border-white/15 p-5 sm:p-8 lg:col-span-4">
                <h3 className="text-[1.5rem] tracking-[-0.025em]">Paid separately</h3>
                <p className="mt-2 text-[1rem] leading-[1.4] text-white/80">
                  We help you set these up if you need it, and that help is included. You only pay the
                  provider&apos;s own cost, which we tell you about before you commit.
                </p>
                <ul className="mt-4 space-y-3">
                  {offer.notIncluded.map((item) => (
                    <li key={item} className="flex gap-3 text-[1rem] leading-[1.4] text-white/80">
                      <Minus size={16} aria-hidden className="mt-1 shrink-0 text-ember" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            <h3 className="mt-10 text-[1.625rem] tracking-[-0.03em]">How you get a quote</h3>
            <ol className="mt-5 grid gap-x-8 gap-y-6 md:grid-cols-3">
              {offer.quote.map(({ title, text }, i) => (
                <li key={title} className="border-t border-white/30 pt-4">
                  <p className="text-[1.25rem] tracking-[-0.02em]">
                    <span className="mr-3 text-ember">{i + 1}</span>
                    {title}
                  </p>
                  <p className="mt-1.5 max-w-[26em] text-[1rem] leading-[1.4] text-white/75">{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <ProjectStages />
        <Collaboration />

        <section id="faq" className="scroll-mt-16 border-t border-ink/10 bg-white py-14 lg:py-16">
          <div className="shell grid gap-x-12 gap-y-8 lg:grid-cols-12">
            <div className="lg:col-span-4">
              <div className="lg:sticky lg:top-24">
                <Tag>FAQ</Tag>
                <AnimatedText
                  text="Questions, answered."
                  className="mt-5 text-[clamp(2.125rem,3.5vw,3.5rem)] leading-[1.02] tracking-[-0.035em] text-graphite"
                />
                <p className="mt-4 text-[1.0625rem] leading-[1.45] text-stone">
                  Can't find what you're looking for?{" "}
                  <a href={links.discuss} className="border-b border-ink/40 text-ink hover:border-ink">
                    Ask us directly
                  </a>
                  .
                </p>
              </div>
            </div>
            <div className="lg:col-span-8">
              <Faq />
            </div>
          </div>
        </section>

        <section
          data-tone="dark"
          className="relative overflow-clip bg-onyx py-20 text-center text-white lg:py-24"
        >
          <svg aria-hidden viewBox="0 0 48 48" className="absolute -bottom-16 left-[3%] w-[24rem]">
            <path d="M6 13H34" stroke="#232324" strokeWidth="9.5" />
          </svg>
          <svg aria-hidden viewBox="0 0 48 48" className="absolute -top-12 right-[4%] w-[20rem]">
            <path d="M20 19V41.5" stroke="#1e1e1f" strokeWidth="9.5" />
          </svg>
          <div className="shell relative flex flex-col items-center">
            <Tag dark>{site.meaning}</Tag>
            <AnimatedText
              text={servicesPage.closing}
              className="display mt-6 max-w-[10em] text-[clamp(3rem,12vw,6rem)] text-[#f1f1f1] lg:text-[min(7.4vw,15svh)]"
            />
            <div className="mt-8">
              <PillLink href={links.discuss} look="light">
                {servicesPage.closingLabel}
              </PillLink>
            </div>
          </div>
        </section>
      </ServicesMain>
      <Footer />
    </>
  );
}
