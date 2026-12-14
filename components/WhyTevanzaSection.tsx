import { site } from "@/lib/config";
import { differentiators, why } from "@/lib/content";
import { DifferentiatorCard } from "./DifferentiatorCard";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

/** Two screens on desktop: what the name stands for, then the six differences. */
export function WhyTevanzaSection() {
  return (
    <section id="about" className="relative flow-root overflow-clip bg-fog max-lg:pb-20">
      <div data-fit className="fit relative">
        <p
          aria-hidden
          className="ghost -mb-[8vw] -ml-[1vw] -mt-[3vw] lg:absolute lg:left-0 lg:top-[calc(4rem+1svh)] lg:m-0 lg:-ml-[1vw]"
        >
          Why Tevanza
        </p>
        <div className="shell relative lg:flex lg:grow lg:flex-col lg:justify-between lg:pt-[13svh]">
          <SectionHeading {...why} />
          <Reveal className="mt-14">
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
      <div data-fit className="fit">
        <ol className="shell mt-10 grid gap-3 md:grid-cols-2 lg:mt-0 lg:grow lg:auto-rows-fr lg:grid-cols-3">
          {differentiators.map((item) => (
            <DifferentiatorCard key={item.id} item={item} />
          ))}
        </ol>
      </div>
    </section>
  );
}
