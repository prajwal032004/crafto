import { enquiry } from "@/lib/content";
import { site } from "@/lib/config";
import { AnimatedText } from "./AnimatedText";
import { EnquiryForm } from "./EnquiryForm";
import { Reveal } from "./Reveal";
import { Tag } from "./SectionHeading";

/** On desktop the invitation sits beside the form, so both fit one screen. */
export function ContactSection() {
  return (
    <section id="contact" data-fit className="fit bg-white max-lg:py-20">
      <div className="shell grid gap-x-12 max-lg:gap-y-12 lg:grow lg:grid-cols-12">
        <div className="lg:col-span-4">
          <Tag>{enquiry.eyebrow}</Tag>
          <AnimatedText
            text={enquiry.headline}
            className="heading mt-6 max-w-[8em] text-graphite"
          />
          <Reveal className="mt-8 lg:mt-[clamp(1rem,4svh,2.5rem)]" delay={0.15}>
            <p className="lede max-w-[27em] text-stone">{enquiry.body}</p>
          </Reveal>
        </div>
        <div className="lg:col-span-8 lg:row-span-2 lg:self-center">
          <EnquiryForm />
        </div>
        <p className="lede border-t border-mist pt-6 text-stone lg:col-span-4 lg:self-end">
          Prefer to write it yourself? <br className="max-lg:hidden" />
          <a
            href={`mailto:${site.email}`}
            className="inline-block border-b border-graphite/40 py-1 text-ink transition-colors duration-300 hover:border-ink"
          >
            {site.email}
          </a>
        </p>
      </div>
    </section>
  );
}
