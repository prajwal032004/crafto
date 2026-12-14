import type { Differentiator } from "@/lib/content";
import { art } from "./DifferentiatorArt";
import { DrawnLine, Reveal } from "./Reveal";

type Look = { cell: string; art?: string; dark?: boolean; open?: boolean };

/** Each block gets its own footprint and surface. */
const looks: Record<Differentiator["id"], Look> = {
  structure: { cell: "max-lg:md:col-span-2 bg-white" },
  communication: { cell: "bg-onyx", art: "max-w-[22rem]", dark: true },
  phases: { cell: "", art: "max-w-[19rem]", open: true },
  timelines: { cell: "max-lg:md:col-span-2 max-lg:order-1 bg-white" },
  founders: {
    cell: "max-lg:order-2",
    art: "max-w-[25rem]",
    open: true,
  },
  accountability: { cell: "max-lg:order-3 bg-mist/55" },
};

export function DifferentiatorCard({ item }: { item: Differentiator }) {
  const look = looks[item.id];
  const Art = art[item.id];

  return (
    <li
      className={`group relative flex flex-col justify-between gap-10 p-5 sm:p-6 lg:gap-[clamp(0.5rem,2svh,2rem)] lg:p-[clamp(0.75rem,2.2svh,1.75rem)] ${look.cell} ${
        look.dark ? "text-white" : "text-graphite"
      }`}
    >
      {look.open && <DrawnLine className="absolute inset-x-0 top-0 bg-graphite/40" />}
      <div className="contents lg:relative lg:block lg:grow">
        <Reveal>
          <span
            className={`display block text-[4.5rem] transition-transform duration-500 ease-weighted group-hover:-translate-y-1 lg:text-[clamp(2.5rem,8.5svh,6rem)] ${
              look.dark ? "text-white" : "text-ink"
            }`}
          >
            {item.number}
          </span>
        </Reveal>
        <Reveal
          className={`w-full ${look.art ?? ""} lg:absolute lg:inset-y-0 lg:right-0 lg:w-[62%] lg:max-w-none lg:[&_svg]:h-full lg:[&_svg]:max-h-44`}
          delay={0.1}
        >
          <Art />
        </Reveal>
      </div>
      <div>
        <h3 className="text-[1.625rem] leading-[1.05] tracking-[-0.03em] lg:text-[clamp(1.25rem,min(3.2svh,1.9vw),2rem)]">
          {item.title}
        </h3>
        <p
          className={`mt-3 max-w-[38em] text-[1.0625rem] leading-[1.4] lg:mt-[clamp(0.25rem,1.2svh,0.75rem)] lg:text-[clamp(0.875rem,min(2svh,1.12vw),1.0625rem)] tracking-[-0.01em] ${
            look.dark ? "text-white/75" : "text-[#5a595c]"
          }`}
        >
          {item.body}
        </p>
      </div>
    </li>
  );
}
