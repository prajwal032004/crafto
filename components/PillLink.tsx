import { ArrowRight } from "lucide-react";

const looks = {
  outline: {
    pill: "border border-ink/25 py-1 pl-5 pr-1 text-[1rem] text-ink hover:bg-onyx hover:text-white",
    chip: "size-9 bg-onyx text-white group-hover/pill:bg-white group-hover/pill:text-onyx",
  },
  dark: {
    pill: "bg-onyx py-2 pl-7 pr-2 text-[1.125rem] text-white hover:bg-graphite",
    chip: "size-11 bg-white text-onyx",
  },
  light: {
    pill: "bg-[#f1f1f1] py-2.5 pl-7 pr-2.5 text-[1.125rem] text-onyx hover:bg-white sm:text-[1.375rem]",
    chip: "size-12 bg-onyx text-white",
  },
};

type Props = { href: string; look?: keyof typeof looks; children: React.ReactNode };

/** A pill whose arrow rolls through its chip on hover. */
export function PillLink({ href, look = "outline", children }: Props) {
  const { pill, chip } = looks[look];
  const arrow = "transition-transform duration-500 ease-weighted";
  return (
    <a
      href={href}
      className={`group/pill inline-flex items-center gap-4 rounded-full tracking-[-0.02em] transition-colors duration-300 ${pill}`}
    >
      <span>{children}</span>
      <span
        className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full transition-colors duration-300 ${chip}`}
      >
        <ArrowRight aria-hidden size={17} className={`${arrow} group-hover/pill:translate-x-10`} />
        <ArrowRight
          aria-hidden
          size={17}
          className={`absolute -translate-x-10 ${arrow} group-hover/pill:translate-x-0`}
        />
      </span>
    </a>
  );
}
