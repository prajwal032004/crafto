import { Fragment } from "react";
import { site } from "@/lib/config";
import { hero } from "@/lib/content";
import { HeroMonitor } from "./HeroMonitor";
import { Tag } from "./SectionHeading";
import { TemplateWall } from "./TemplateWall";

/** The wall behind the opening: finished templates drifting softly beneath the studio monitor. */
const wall = [
  ["karvane", "saffron-table", "darkfield", "popsmith", "maison-noor", "tillo"],
  ["studio-ferro", "fluxboard", "hotel-parasol", "kickfold", "halflight", "velvet-hour"],
  ["aster-residences", "parley", "long-sunday", "northbound", "palisade-security", "torque-foundry"],
  ["tiny-orchard", "bytehook", "sunfold", "maison-noor", "karvane", "saffron-table"],
];

/** The tagline: two lines on wide screens, three on phones. */
const chunks = [
  { text: "The", breakAfter: "sm:hidden" },
  { text: "Craftsmanship", breakAfter: "inline" },
  { text: "You" },
  { text: "Deserve." },
];

export function HeroSection() {
  return (
    <section data-tone="dark" className="hero-sky hero-sky-wall relative isolate overflow-clip text-white">
      <TemplateWall rows={wall} className="wall-hero" />
      <div className="relative z-10 mx-auto grid w-full max-w-[110rem] grid-cols-[minmax(0,1fr)] justify-items-center px-[clamp(1rem,3.4vw,3rem)] pt-20 lg:min-h-svh lg:grid-cols-[1fr_auto_1fr] lg:grid-rows-[auto_1fr] lg:gap-x-10">
        <div className="hero-fade mb-5 flex flex-col items-start gap-4 lg:col-start-1 lg:row-start-2 lg:mb-0 lg:mt-[15svh] lg:justify-self-start">
          <Tag dark>{hero.eyebrow}</Tag>
          <p className="meta flex items-center gap-2 text-white max-lg:hidden">
            <span aria-hidden className="size-2 rounded-full bg-ember" />
            {site.descriptor}
          </p>
          <a
            href="/#about"
            className="meta flex items-center gap-3 py-2 text-white/85 transition-colors hover:text-white max-lg:hidden"
          >
            Scroll
            <span aria-hidden className="relative block h-px w-14 bg-white/25">
              <span className="scroll-cue absolute inset-0 bg-white" />
            </span>
          </a>
        </div>

        <h1 className="display hero-title text-center lg:col-span-3 lg:row-start-1">
          <span className="sr-only">{hero.headline}</span>
          <span aria-hidden>
            {chunks.map(({ text, breakAfter }, i) => (
              <Fragment key={text}>
                <span
                  className={`hero-word ${i > 1 ? "hero-word-low" : ""}`}
                  style={{ "--i": i } as React.CSSProperties}
                >
                  <span>{text.endsWith(".") ? <>{text.slice(0, -1)}<span className="text-ember">.</span></> : text}</span>
                </span>{" "}
                {breakAfter && <br className={breakAfter} />}
              </Fragment>
            ))}
          </span>
        </h1>

        <p className="studio-intro hero-fade mt-6 max-w-[34em] text-[1.0625rem] leading-[1.4] tracking-[-0.012em] text-white max-lg:text-center lg:col-start-3 lg:row-start-2 lg:mt-[15svh] lg:max-w-[17.5em] lg:justify-self-end">
          {hero.body}
        </p>

        <div className="hero-fade mt-10 sm:mt-16 lg:col-start-2 lg:row-start-2 lg:mt-[1svh] lg:self-end">
          <HeroMonitor />
        </div>
      </div>
    </section>
  );
}
