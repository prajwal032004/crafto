import { site } from "@/lib/config";
import { differentiators, why } from "@/lib/content";
import { DifferentiatorCard } from "./DifferentiatorCard";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

/** What the name stands for, then the six differences. */
export function WhyTevanzaSection() {
  return (
    <section id="about" className="relative flow-root overflow-clip bg-fog max-lg:pb-20">
      <div className="relative lg:pt-24">
        <p
          aria-hidden
          className="ghost -mb-[8vw] -ml-[1vw] -mt-[3vw] lg:absolute lg:left-0 lg:top-16 lg:m-0 lg:-ml-[1vw]"
        >
          Why Tevanza
        </p>
        <div className="shell relative">
          <SectionHeading {...why} />
          <Reveal className="mt-14 lg:mt-[clamp(2rem,6svh,4rem)]">
            <dl className="grid items-baseline gap-x-3 gap-y-3 border-t border-graphite/30 pt-6 lg:gap-y-5">
              <dt className="meta flex items-center gap-2 text-stone">
                <span aria-hidden className="size-2 rounded-full bg-ember" />
                What {site.name} means
              </dt>
              <dd className="text-[clamp(1.75rem,2.9vw,2.75rem)] leading-[1.05] tracking-[-0.035em] text-ink lg:whitespace-nowrap lg:text-[min(5.1vw,5.2rem)] lg:leading-none lg:tracking-[-0.05em]">
                {site.meaning}
              </dd>
            </dl>
          </Reveal>
        </div>
      </div>
      <div className="lg:pb-[clamp(1.5rem,5svh,4rem)]">
        <ol className="shell mt-10 grid gap-3 md:grid-cols-2 lg:mt-[clamp(1.75rem,5svh,3rem)] lg:min-h-[min(calc(100svh-6.5rem),46rem)] lg:auto-rows-fr lg:grid-cols-3">
          {differentiators.map((item) => (
            <DifferentiatorCard key={item.id} item={item} />
          ))}
        </ol>
      </div>
    </section>
  );
}
