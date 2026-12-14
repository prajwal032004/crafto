import { differentiators, why } from "@/lib/content";
import { DifferentiatorCard } from "./DifferentiatorCard";
import { SectionHeading } from "./SectionHeading";

export function WhyTevanzaSection() {
  return (
    <section id="about" className="relative flow-root overflow-clip bg-fog pb-20 lg:pb-28">
      <p aria-hidden className="ghost -mb-[8vw] -ml-[1vw] -mt-[3vw]">
        Why Tevanza
      </p>
      <div className="shell relative">
        <SectionHeading {...why} />
        <ol className="mt-14 grid gap-3 md:grid-cols-2 lg:mt-20 lg:grid-cols-12">
          {differentiators.map((item) => (
            <DifferentiatorCard key={item.id} item={item} />
          ))}
        </ol>
      </div>
    </section>
  );
}
