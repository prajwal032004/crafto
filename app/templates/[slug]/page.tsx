import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { TemplateBar } from "@/components/TemplateBar";
import { TemplateMotion } from "@/components/TemplateMotion";
import { designs } from "@/lib/templates";
import { findTemplate, templates } from "@/lib/templates/list";
import { fontVariables } from "./fonts";
import "./originals.css";
import "./kit.css";

export const dynamicParams = false;

export const generateStaticParams = () => templates.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const template = findTemplate(slug);
  if (!template) return {};
  const title = `${template.name}, a template by Tevanza`;
  const description = `${template.industry} website concept. ${template.style}. Designed by Tevanza with a fictional brand.`;
  return {
    title,
    description,
    alternates: { canonical: `/templates/${slug}/` },
    // Fictional businesses stay out of search results.
    robots: { index: false, follow: true, noimageindex: true },
    openGraph: { title, description, url: `/templates/${slug}/`, images: ["/opengraph-image.png"] },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.png"] },
  };
}

export default async function TemplatePage({ params }: Props) {
  const { slug } = await params;
  const at = templates.findIndex((t) => t.slug === slug);
  if (at < 0) notFound();
  const step = (by: number) => templates[(at + by + templates.length) % templates.length];

  return (
    <div className={fontVariables}>
      <TemplateBar template={templates[at]} number={at + 1} previous={step(-1)} next={step(1)} />
      <main id="top">
        <TemplateMotion>
          <div className="curtain" aria-hidden>
            <p className="display text-center text-[min(9vw,7rem)]">{templates[at].name}</p>
          </div>
          <div
            className="[container-type:inline-size]"
            dangerouslySetInnerHTML={{ __html: designs[slug] }}
          />
        </TemplateMotion>
      </main>
    </div>
  );
}
