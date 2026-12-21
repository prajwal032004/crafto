import { AnimatedText } from "./AnimatedText";
import { Reveal } from "./Reveal";

export function Tag({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <p
      className={`studio-tag meta inline-flex items-center gap-2 px-2.5 py-1.5 ${
        dark ? "border border-white/15 bg-white/5 text-white/75" : "bg-onyx text-[#f1f1f1]"
      }`}
    >
      {children}
    </p>
  );
}

type Props = { eyebrow: string; headline: string; body: string };

export function SectionHeading({ eyebrow, headline, body }: Props) {
  return (
    <div className="grid gap-x-3 gap-y-8 lg:grid-cols-12">
      <div className="lg:col-span-8">
        <Tag>{eyebrow}</Tag>
        <AnimatedText text={headline} className="heading mt-6 max-w-[15em] text-graphite" />
      </div>
      <Reveal className="lg:col-span-4 lg:self-end" delay={0.15}>
        <p className="lede max-w-[34em] text-stone">{body}</p>
      </Reveal>
    </div>
  );
}
