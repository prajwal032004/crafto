import { approach } from "@/lib/content";
import { ProcessList } from "./ProcessList";
import { ProcessTimeline } from "./ProcessTimeline";
import { SectionHeading } from "./SectionHeading";

export function ProcessSection() {
  return (
    <section id="approach" className="bg-white pt-20 lg:pt-32 pinned:pt-0">
      <div className="shell pinned:hidden">
        <SectionHeading {...approach} />
      </div>
      {/* CSS shows exactly one of these; see the `pinned` variant in globals.css. */}
      <ProcessTimeline />
      <ProcessList />
    </section>
  );
}
