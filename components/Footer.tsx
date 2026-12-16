import { ArrowUpRight } from "lucide-react";
import { links, navigation, site } from "@/lib/config";
import { founders } from "@/lib/content";
import { legal } from "@/lib/legal";
import { FooterMark } from "./FooterMark";

const link =
  "group flex min-h-11 items-center lg:min-h-9 gap-1.5 text-[1.125rem] tracking-[-0.02em] text-white/80 transition-colors duration-300 hover:text-white";

const social = [
  {
    name: "LinkedIn",
    href: site.linkedin,
    icon: "M3.2 8.9h3.9V21H3.2zM5.15 3a2.25 2.25 0 1 1 0 4.5 2.25 2.25 0 0 1 0-4.5zM9.5 8.9h3.7v1.65h.05c.52-.95 1.78-1.95 3.67-1.95 3.92 0 4.65 2.5 4.65 5.75V21H17.7v-5.9c0-1.4-.03-3.2-2-3.2s-2.3 1.5-2.3 3.1V21H9.5z",
  },
  {
    name: "Instagram",
    href: site.instagram,
    icon: "M8 2h8a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6zm0 2.2A3.8 3.8 0 0 0 4.2 8v8A3.8 3.8 0 0 0 8 19.8h8a3.8 3.8 0 0 0 3.8-3.8V8A3.8 3.8 0 0 0 16 4.2zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6zM17.3 5.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z",
  },
];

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
              <h2 className="meta pb-3 text-white/65">Follow</h2>
              <ul className="flex flex-col items-start gap-3">
                {social.map(({ name, href, icon }) => (
                  <li key={name}>
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener"
                    aria-label={`${site.name} on ${name} (opens in a new tab)`}
                    className="group inline-flex h-11 items-center gap-2.5 rounded-full border border-white/25 pl-1.5 pr-4 text-[1.0625rem] tracking-[-0.02em] transition-colors duration-300 hover:border-white hover:bg-white hover:text-onyx"
                  >
                    <span className="grid size-8 place-items-center rounded-full bg-white text-onyx transition-colors duration-300 group-hover:bg-ember">
                      <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" className="size-4">
                        <path fillRule="evenodd" d={icon} />
                      </svg>
                    </span>
                    {name}
                    <ArrowUpRight
                      aria-hidden
                      size={16}
                      className="text-ember transition duration-500 ease-weighted group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-onyx"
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
