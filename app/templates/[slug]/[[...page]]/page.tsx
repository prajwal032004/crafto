import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteStage } from "@/components/SiteStage";
import { TemplateBar } from "@/components/TemplateBar";
import { TemplateMotion } from "@/components/TemplateMotion";
import { sitePage, sites } from "@/lib/sites";
import { designs } from "@/lib/templates";
import { findTemplate, templates } from "@/lib/templates/list";
import { fontVariables } from "../fonts";
import "../originals.css";
import "../kit.css";

export const dynamicParams = false;

export const generateStaticParams = () =>
  templates.flatMap(({ slug }) =>
    (sites[slug]?.pages ?? [{ path: "" }]).map(({ path }) => ({ slug, page: path ? [path] : [] })),
  );

type Props = { params: Promise<{ slug: string; page?: string[] }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, page = [] } = await params;
  const template = findTemplate(slug);
  if (!template) return {};
  const inner = page.length ? sitePage(slug, page[0])?.title : undefined;
  const title = `${inner ? `${inner}, ` : ""}${template.name}, a template by Tevanza`;
  const description = `${template.industry} website concept. ${template.style}. Designed by Tevanza with a fictional brand.`;
  const url = `/templates/${[slug, ...page].join("/")}/`;
  return {
    title,
    description,
    alternates: { canonical: url },
    // Fictional businesses stay out of search results.
    robots: { index: false, follow: true, noimageindex: true },
    openGraph: { title, description, url, images: ["/opengraph-image.png"] },
    twitter: { card: "summary_large_image", title, description, images: ["/opengraph-image.png"] },
  };
}

/** Hides entrances until the brand's script takes over, and never for longer than 2.5 seconds. */
const wait = `if(!matchMedia("(prefers-reduced-motion: reduce)").matches){const d=document.documentElement;d.dataset.wait="";setTimeout(()=>delete d.dataset.wait,2500)}`;

export default async function TemplatePage({ params }: Props) {
  const { slug, page = [] } = await params;
  const at = templates.findIndex((t) => t.slug === slug);
  if (at < 0) notFound();
  const step = (by: number) => templates[(at + by + templates.length) % templates.length];
  const site = sitePage(slug, page[0] ?? "");

  return (
    <div className={fontVariables}>
      <TemplateBar template={templates[at]} previous={step(-1)} next={step(1)} />
      <main id="top">
        {site ? (
          <>
            <link rel="stylesheet" href={site.css} precedence="site" />
            <script dangerouslySetInnerHTML={{ __html: wait }} />
            <SiteStage html={site.html} script={site.js} page={page[0] ?? "home"} />
          </>
        ) : (
          <TemplateMotion>
            <div className="curtain" aria-hidden>
              <p className="display text-center text-[min(9vw,7rem)]">{templates[at].name}</p>
            </div>
            <div
              className="[container-type:inline-size]"
              dangerouslySetInnerHTML={{ __html: designs[slug] }}
            />
          </TemplateMotion>
        )}
      </main>
    </div>
  );
}
