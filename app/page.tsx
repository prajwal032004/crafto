import { ClosingSection } from "@/components/ClosingSection";
import { ComparisonSection } from "@/components/ComparisonSection";
import { ContactSection } from "@/components/ContactSection";
import { Footer } from "@/components/Footer";
import { FoundersSection } from "@/components/FoundersSection";
import { HeroSection } from "@/components/HeroSection";
import { Navbar } from "@/components/Navbar";
import { ProcessSection } from "@/components/ProcessSection";
import { ServiceExplainer } from "@/components/ServiceExplainer";
import { TemplatesSection } from "@/components/TemplatesSection";
import { WhyTevanzaSection } from "@/components/WhyTevanzaSection";

export default function Page() {
  return (
    <>
      <a
        href="#about"
        className="meta fixed left-4 top-4 z-[60] -translate-y-24 bg-white px-3 py-2 text-ink focus:translate-y-0"
      >
        Skip to content
      </a>
      <Navbar />
      <main id="top">
        <HeroSection />
        <WhyTevanzaSection />
        <FoundersSection />
        <ProcessSection />
        <ServiceExplainer />
        <ComparisonSection />
        <TemplatesSection />
        <ClosingSection />
        <ContactSection />
      </main>
      <Footer />
    </>
  );
}
