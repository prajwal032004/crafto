import { differentiators, why } from "@/lib/content";
import { DifferentiatorCard } from "./DifferentiatorCard";
import { MeaningLine } from "./MeaningLine";
import { SectionHeading } from "./SectionHeading";

/** What the name stands for, then the six differences. */
export function WhyTevanzaSection() {
  return (
    <section id="about" className="relative overflow-clip bg-fog max-lg:pb-20 lg:pb-[clamp(1.5rem,5svh,4rem)]">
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
