import { ArrowUpRight } from "lucide-react";
import { links, navigation, site } from "@/lib/config";
import { founders, projects } from "@/lib/content";
import { legal } from "@/lib/legal";
import { FooterMark } from "./FooterMark";

const link =
  "group flex min-h-11 items-center lg:min-h-9 gap-1.5 text-[1.125rem] tracking-[-0.02em] text-white/80 transition-colors duration-300 hover:text-white";

export function Footer() {
  return (
    <footer data-tone="dark" data-fit className="relative overflow-clip bg-onyx text-white">
      <div className="shell pt-16 lg:flex lg:min-h-svh lg:flex-col lg:justify-between lg:pt-[calc(4rem+clamp(1rem,4svh,3.5rem))]">
        <div className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="heading max-w-[10em] text-[#f1f1f1]">{site.meaning}</p>
            <a
              href={`mailto:${site.email}`}
              className="group mt-8 inline-flex lg:mt-[clamp(0.5rem,3svh,2rem)] min-h-11 items-center gap-2 text-[clamp(1.125rem,1.6vw,1.5rem)] tracking-[-0.025em]"
            >
              <span className="border-b border-white/30 pb-0.5 transition-colors duration-300 group-hover:border-ember">
                {site.email}
              </span>
              <ArrowUpRight
                aria-hidden
                size={20}
                className="text-ember transition-transform duration-500 ease-weighted group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
              />
            </a>
          </div>
          <nav aria-label="Footer" className="grid grid-cols-2 gap-x-6 lg:col-span-5 lg:pt-2">
            <div>
              <h2 className="meta pb-2 text-white/65">Explore</h2>
              <ul>
                {navigation.map(({ label, href }) => (
                  <li key={label}>
                    <a href={href} className={link}>
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h2 className="meta pb-2 text-white/65">Websites</h2>
              <ul>
                {projects.map(({ name, url }) => (
                  <li key={url}>
                    <a href={url} target="_blank" rel="noopener" className={link}>
                      {name}
                      <ArrowUpRight
                        aria-hidden
                        size={15}
                        className="shrink-0 text-white/50 transition-colors duration-300 group-hover:text-ember"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        <FooterMark />

        <div className="meta flex flex-col gap-x-8 gap-y-1 border-t border-white/15 py-5 lg:py-[clamp(0.25rem,1.6svh,1.25rem)] text-white/75 md:flex-row md:items-center">
          <p>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </p>
          <p className="max-md:mt-1 md:ml-auto">
            {founders.people.map(({ name, portfolio }, i) => (
              <span key={name}>
                {i > 0 && " and "}
                <a
                  href={portfolio}
                  target="_blank"
                  rel="noopener"
                  className="border-b border-white/30 pb-0.5 transition-colors duration-300 hover:text-white"
                >
                  {name}
                </a>
              </span>
            ))}
            , co-founders
          </p>
          <a
            href={links.terms}
            className="flex min-h-11 items-center self-start border-white/30 transition-colors duration-300 hover:text-white md:self-auto"
          >
            <span className="border-b border-white/30 pb-0.5">{legal.title}</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
