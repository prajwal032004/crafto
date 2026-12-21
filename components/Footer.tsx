import { ArrowUpRight } from "lucide-react";
import { links, navigation, site } from "@/lib/config";
import { founders } from "@/lib/content";
import { legal } from "@/lib/legal";
import { WhatsAppButton } from "./WhatsApp";
import { FooterMark } from "./FooterMark";

const link =
  "group flex min-h-11 items-center lg:min-h-9 gap-1.5 text-[1.125rem] tracking-[-0.02em] text-white/80 transition-colors duration-300 hover:text-white";

const social = [
  {
    name: "LinkedIn",
    brand: "linkedin",
    href: site.linkedin,
    icon: "M3.2 8.9h3.9V21H3.2zM5.15 3a2.25 2.25 0 1 1 0 4.5 2.25 2.25 0 0 1 0-4.5zM9.5 8.9h3.7v1.65h.05c.52-.95 1.78-1.95 3.67-1.95 3.92 0 4.65 2.5 4.65 5.75V21H17.7v-5.9c0-1.4-.03-3.2-2-3.2s-2.3 1.5-2.3 3.1V21H9.5z",
  },
  {
    name: "Instagram",
    brand: "instagram",
    href: site.instagram,
    icon: "M8 2h8a6 6 0 0 1 6 6v8a6 6 0 0 1-6 6H8a6 6 0 0 1-6-6V8a6 6 0 0 1 6-6zm0 2.2A3.8 3.8 0 0 0 4.2 8v8A3.8 3.8 0 0 0 8 19.8h8a3.8 3.8 0 0 0 3.8-3.8V8A3.8 3.8 0 0 0 16 4.2zM12 7a5 5 0 1 1 0 10 5 5 0 0 1 0-10zm0 2.2a2.8 2.8 0 1 0 0 5.6 2.8 2.8 0 0 0 0-5.6zM17.3 5.5a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4z",
  },
];

function SocialLabel({ name, icon }: { name: string; icon: string }) {
  return (
    <>
      <span>
        <svg aria-hidden viewBox="0 0 24 24" fill="currentColor" width="17" height="17">
          <path fillRule="evenodd" d={icon} />
        </svg>
      </span>
      {name}
      <ArrowUpRight aria-hidden size={15} />
    </>
  );
}

export function Footer() {
  return (
    <footer data-tone="dark" data-fit className="studio-footer relative overflow-clip bg-onyx text-white">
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
          <nav aria-label="Footer" className="grid grid-cols-[1fr_auto] gap-x-3 sm:grid-cols-2 sm:gap-x-6 lg:col-span-5 lg:pt-2">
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
              <ul className="studio-social">
                {social.map(({ name, brand, href, icon }) => (
                  <li key={name} data-brand={brand}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener"
                      aria-label={`${site.name} on ${name} (opens in a new tab)`}
                    >
                      <SocialLabel name={name} icon={icon} />
                    </a>
                  </li>
                ))}
                <li data-brand="whatsapp">
                  <WhatsAppButton>
                    <SocialLabel
                      name="WhatsApp"
                      icon="M12 1a11 11 0 0 0-9.55 16.46L1 23l5.7-1.45A11 11 0 1 0 12 1Zm0 2a9 9 0 1 1-5 16.49l-3.2.82.85-3.16A9 9 0 0 1 12 3ZM8.45 6.7c-.5 0-.82.22-1.18.64-.65.74-.94 1.5-.94 2.43 0 1.4 1 3.1 2.46 4.56 1.7 1.72 4.24 3.22 6.37 3.22 1.35 0 2.76-1.07 2.81-2.52 0-.33-.12-.44-.42-.59l-2.48-1.17c-.29-.13-.48-.1-.68.16l-1.02 1.25c-.16.2-.35.2-.61.09a8.21 8.21 0 0 1-3.52-3.1c-.16-.25-.11-.41.07-.61l.78-.98c.14-.21.16-.4.05-.66L9.12 7.1c-.13-.32-.32-.4-.67-.4Z"
                    />
                  </WhatsAppButton>
                </li>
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
