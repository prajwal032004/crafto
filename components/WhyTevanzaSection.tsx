import { differentiators, why } from "@/lib/content";
import { DifferentiatorCard } from "./DifferentiatorCard";
import { MeaningLine } from "./MeaningLine";
import { SectionHeading } from "./SectionHeading";

const stats = [
  ["Projects in the portfolio", "20"],
  ["Typical build time", "3–4 wks"],
  ["WhatsApp agent go-live", "7 days"],
  ["Reply time", "< 12 hrs"],
];

export function WhyTevanzaSection() {
  return (
    <section id="about" className="relative lg:scroll-mt-16 overflow-clip bg-fog max-lg:pb-20 lg:pb-[clamp(1.5rem,5svh,4rem)]">
      <div data-tone="dark" className="relative z-10 bg-linear-to-b from-[#0f0f12] to-onyx">
        <dl className="studio-stats shell grid grid-cols-2 gap-x-5 gap-y-8 pt-6 pb-10 sm:gap-x-8 sm:pb-12 lg:min-h-[25svh] lg:grid-cols-4 lg:content-center lg:py-9">
          {stats.map(([label, value]) => (
            <div key={label} className="relative row-span-2 grid grid-rows-subgrid gap-y-3 border-t border-white/20 pt-4 before:absolute before:-top-px before:h-0.5 before:w-6 before:bg-ember sm:gap-y-4">
              <dt className="meta text-balance text-[clamp(0.6875rem,1.5vw,0.8125rem)] text-mist">
                {label}
              </dt>
              <dd className="display whitespace-nowrap text-[clamp(2rem,9.6vw,4rem)] text-fog lg:text-[clamp(3rem,4.65vw,4.75rem)]">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="relative lg:pt-24">
        <p
          aria-hidden
          className="ghost -mb-[8vw] ml-[3vw] -mt-[2vw] text-[18.9vw] lg:absolute lg:bottom-[-2.2vw] lg:left-[3vw] lg:m-0"
        >
          Why Tevanza
        </p>
        <div className="shell relative">
          <SectionHeading {...why} />
        </div>
      </div>
      <div className="shell mt-14 lg:mt-[clamp(3rem,9svh,5.5rem)]">
        <MeaningLine />
        <ol className="mt-10 grid gap-3 md:grid-cols-2 lg:mt-[clamp(1.75rem,5svh,3rem)] lg:min-h-[min(calc(100svh-6.5rem),46rem)] lg:auto-rows-fr lg:grid-cols-3">
          {differentiators.map((item) => (
            <DifferentiatorCard key={item.id} item={item} />
          ))}
        </ol>
      </div>
    </section>
  );
}
