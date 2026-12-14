import { site } from "@/lib/config";
import { differentiators, why } from "@/lib/content";
import { DifferentiatorCard } from "./DifferentiatorCard";
import { Reveal } from "./Reveal";
import { SectionHeading } from "./SectionHeading";

export function WhyTevanzaSection() {
  return (
    <section id="about" className="relative flow-root overflow-clip bg-fog pb-20 lg:pb-28">
      <p aria-hidden className="ghost -mb-[8vw] -ml-[1vw] -mt-[3vw]">
        Why Tevanza
      </p>
      <div className="shell relative">
        <SectionHeading {...why} />
        <Reveal className="mt-14 lg:mt-20">
          <dl className="grid items-baseline gap-x-3 gap-y-3 border-t border-graphite/30 pt-6 lg:grid-cols-12">
            <dt className="meta flex items-center gap-2 text-stone lg:col-span-4">
              <span aria-hidden className="size-2 rounded-full bg-ember" />
              What {site.name} means
            </dt>
            <dd className="text-[clamp(1.75rem,2.9vw,2.75rem)] leading-[1.05] tracking-[-0.035em] text-ink lg:col-span-8">
              {site.meaning}
            </dd>
          </dl>
        </Reveal>
        <ol className="mt-10 grid gap-3 md:grid-cols-2 lg:mt-14 lg:grid-cols-12">
          {differentiators.map((item) => (
            <DifferentiatorCard key={item.id} item={item} />
          ))}
        </ol>
      </div>
    </section>
  );
}
