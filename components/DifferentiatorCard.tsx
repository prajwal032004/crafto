import type { Differentiator } from "@/lib/content";
import { art } from "./DifferentiatorArt";
import { DrawnLine, Reveal } from "./Reveal";

type Look = { cell: string; art?: string; dark?: boolean; open?: boolean };

/** Each block gets its own footprint and surface. */
const looks: Record<Differentiator["id"], Look> = {
  structure: { cell: "md:col-span-2 lg:col-span-7 lg:min-h-[33rem] bg-white" },
  communication: { cell: "lg:col-span-5 bg-onyx", art: "max-w-[22rem]", dark: true },
  phases: { cell: "lg:col-span-4", art: "max-w-[19rem]", open: true },
  timelines: { cell: "md:col-span-2 max-lg:order-1 lg:col-span-8 lg:min-h-[30rem] bg-white" },
  founders: {
    cell: "max-lg:order-2 lg:col-span-6 lg:min-h-[30rem]",
    art: "max-w-[25rem]",
    open: true,
  },
  accountability: { cell: "max-lg:order-3 lg:col-span-6 bg-mist/55" },
};

export function DifferentiatorCard({ item }: { item: Differentiator }) {
  const look = looks[item.id];
  const Art = art[item.id];

  return (
    <li
      className={`group relative flex flex-col justify-between gap-10 p-5 sm:p-6 ${look.cell} ${
        look.dark ? "text-white" : "text-graphite"
      }`}
    >
      {look.open && <DrawnLine className="absolute inset-x-0 top-0 bg-graphite/40" />}
      <Reveal>
        <span
          className={`display block text-[4.5rem] transition-transform duration-500 ease-weighted group-hover:-translate-y-1 lg:text-[6rem] ${
            look.dark ? "text-white" : "text-ink"
          }`}
        >
          {item.number}
        </span>
      </Reveal>
      <Reveal className={`w-full ${look.art ?? ""}`} delay={0.1}>
        <Art />
      </Reveal>
      <div>
        <h3 className="text-[1.625rem] leading-[1.05] tracking-[-0.03em] lg:text-[2rem]">
          {item.title}
        </h3>
        <p
          className={`mt-3 max-w-[38em] text-[1.0625rem] leading-[1.4] tracking-[-0.01em] ${
            look.dark ? "text-white/75" : "text-[#5a595c]"
          }`}
        >
          {item.body}
        </p>
      </div>
    </li>
  );
}
