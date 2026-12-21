import type { Metadata } from "next";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { WorkPreview, WorkGallery } from "@/components/WorkGallery";
import { work } from "@/lib/content";

const title = "Our Work | Tevanza";
const image = {
  url: "/opengraph-image.png",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "Tevanza, founder-led digital studio: The craftsmanship you deserve.",
};

export const metadata: Metadata = {
  title,
  description: work.body,
  alternates: { canonical: "/work/" },
  openGraph: { title, description: work.body, url: "/work/", images: [image] },
  twitter: { card: "summary_large_image", title, description: work.body, images: [image] },
};

export default function WorkPage() {
  return (
    <>
      <Navbar />
      <main id="top">
        <section
          data-tone="dark"
          className="work-hero relative isolate flex flex-col justify-end overflow-clip text-white"
        >
          <WorkPreview />
          <h1 className="display relative text-center text-[min(24vw,44svh)] leading-[0.98]">
            <span className="sr-only">{work.title}</span>
            <span aria-hidden>
              {work.title.split(" ").map((word, i) => (
                <span key={word}>
                  <span
                    className={`hero-word ${i ? "hero-word-low" : ""}`}
                    style={{ "--i": i } as React.CSSProperties}
                  >
                    <span>{word}</span>
                  </span>{" "}
                </span>
              ))}
            </span>
          </h1>
          <div className="shell hero-fade grid gap-x-10 gap-y-3 pb-10 pt-8 md:grid-cols-2 lg:pb-14">
            <p className="text-[clamp(1.75rem,2.9vw,2.75rem)] leading-[1.05] tracking-[-0.035em]">
              {work.headline}
            </p>
            <p className="lede max-w-[30em] md:justify-self-end">{work.body}</p>
          </div>
        </section>
        <WorkGallery />
      </main>
      <Footer />
    </>
  );
}
