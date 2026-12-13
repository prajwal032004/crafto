import { enquiry } from "@/lib/content";
import { site } from "@/lib/config";
import { EnquiryForm } from "./EnquiryForm";
import { SectionHeading } from "./SectionHeading";

export function ContactSection() {
  return (
    <section id="contact" className="bg-white py-20 lg:py-28">
      <div className="shell">
        <SectionHeading eyebrow={enquiry.eyebrow} headline={enquiry.headline} body={enquiry.body} />
        <div className="mt-12 lg:mt-16">
          <EnquiryForm />
        </div>
        <p className="lede mt-14 border-t border-mist pt-6 text-stone">
          Prefer to write it yourself?{" "}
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
