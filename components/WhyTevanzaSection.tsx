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
    <section id="about" className="relative overflow-clip bg-fog max-lg:pb-20 lg:pb-[clamp(1.5rem,5svh,4rem)]">
      <div data-tone="dark" className="relative z-10 border-t border-white/10 bg-[#0c0e16]">
        <dl className="shell grid grid-cols-2 gap-x-4 gap-y-8 py-9 sm:gap-y-12 sm:py-12 lg:min-h-[25svh] lg:grid-cols-4 lg:content-center lg:py-8">
          {stats.map(([label, value]) => (
            <div key={label} className="row-span-2 grid grid-rows-subgrid gap-y-3 sm:gap-y-5">
              <dt className="text-balance font-mono text-[clamp(0.6875rem,1.7vw,0.875rem)] font-normal uppercase leading-snug tracking-[0.12em] text-[#aaaab1] lg:text-[clamp(0.6875rem,0.94vw,0.875rem)]">
                {label}
              </dt>
              <dd className="font-['Times_New_Roman',serif] text-[clamp(2.5rem,11vw,5rem)] font-normal leading-none tracking-[-0.055em] text-canvas lg:text-[clamp(3.5rem,5.5vw,5.25rem)]">
                {value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="relative lg:pt-24">
        <p
          aria-hidden
          className="ghost -mb-[8vw] -ml-[1vw] -mt-[3vw] lg:absolute lg:bottom-[-2.2vw] lg:left-0 lg:m-0 lg:-ml-[1vw]"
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
