"use client";

import { useState } from "react";
import { AnimatePresence } from "framer-motion";
import * as m from "framer-motion/m";
import { ArrowUpRight, Ban, ChevronDown, Globe } from "lucide-react";
import { offer } from "@/lib/services";
import { AnimatedText } from "./AnimatedText";
import { Tag } from "./SectionHeading";

const without = ["Custom servers", "Databases", "User logins", "Admin dashboards", "APIs"];

/** Seven stages, opened one at a time, then what the client pays for directly. */
export function ProjectStages() {
  const [open, setOpen] = useState<string | null>(offer.stages[0].id);

  return (
    <section id="stages" className="scroll-mt-16 bg-white py-14 lg:py-16">
      <div className="shell grid gap-x-12 gap-y-8 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-24">
            <Tag>Start to finish</Tag>
            <AnimatedText
              text="How your website comes together."
              className="mt-5 text-[clamp(2.125rem,3.5vw,3.5rem)] leading-[1.02] tracking-[-0.035em] text-graphite"
            />
            <p className="lede mt-5 max-w-[28em] text-stone">
              Seven stages, all handled by us. Open any of them to see exactly what happens.
            </p>
          </div>
        </div>

        <div className="lg:col-span-8">
          <ul className="divide-y divide-ink/10 border border-ink/10">
            {offer.stages.map((stage, i) => {
              const isOpen = open === stage.id;
              return (
                <li key={stage.id}>
                  <h3>
                    <button
                      type="button"
                      id={`stage-${stage.id}`}
                      aria-expanded={isOpen}
                      aria-controls={isOpen ? `stage-${stage.id}-details` : undefined}
                      onClick={() => setOpen(isOpen ? null : stage.id)}
                      className="flex min-h-14 w-full items-center gap-4 px-4 py-3 text-left transition-colors duration-300 hover:bg-canvas sm:px-6"
                    >
                      <span className="w-5 shrink-0 text-[1.0625rem] text-stone">{i + 1}</span>
                      <span className="flex grow flex-wrap items-center gap-x-3 gap-y-1 text-[1.1875rem] leading-[1.15] tracking-[-0.02em] sm:text-[1.3125rem]">
                        {stage.label}
                        {"provider" in stage && (
                          <span className="inline-flex items-center gap-1 rounded-full bg-ember/15 px-2 py-0.5 text-[0.8125rem] tracking-normal">
                            <Globe size={12} aria-hidden /> via {stage.provider}
                          </span>
                        )}
                      </span>
                      <ChevronDown
                        size={18}
                        aria-hidden
                        className={`shrink-0 text-stone transition-transform duration-300 ${isOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                  </h3>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <m.div
                        id={`stage-${stage.id}-details`}
                        role="region"
                        aria-labelledby={`stage-${stage.id}`}
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.45 }}
                        className="overflow-hidden"
                      >
                        <div className="pb-5 pl-[3.25rem] pr-4 sm:pl-[3.75rem] sm:pr-6">
                          <ul className="space-y-1.5 text-[1rem] leading-[1.4] text-stone">
                            {stage.details.map((detail) => (
                              <li key={detail} className="flex gap-3">
                                <span aria-hidden className="mt-[0.65em] h-px w-3 shrink-0 bg-ember" />
                                {detail}
                              </li>
                            ))}
                          </ul>
                          {stage.id === "domain" && <DomainGuide />}
                          {stage.id === "email" && (
                            <p className="mt-4 bg-canvas p-4 text-[0.9375rem] leading-[1.4] text-graphite">
                              We set up and hand over your mailbox. If you choose a paid mailbox
                              plan, the subscription is paid directly to the provider.
                            </p>
                          )}
                        </div>
                      </m.div>
                    )}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>

          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div className="border border-ink/10 p-5 sm:p-6">
              <h3 className="meta text-stone">Paid directly by you</h3>
              <dl className="mt-4 space-y-3 text-[0.9375rem] leading-[1.4]">
                {offer.thirdParty.map(({ label, note }) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd className="text-stone">{note}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <div className="bg-onyx p-5 text-white sm:p-6">
              <h3 className="meta text-white/75">We don't provide backend services</h3>
              <p className="mt-4 text-[0.9375rem] leading-[1.45] text-white/80">{offer.noBackend}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5 text-[0.8125rem] text-white/80">
                {without.map((item) => (
                  <li
                    key={item}
                    className="flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1"
                  >
                    <Ban size={12} aria-hidden /> {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function DomainGuide() {
  return (
    <div className="mt-5 bg-canvas p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h4 className="text-[1.0625rem]">How to buy your domain on GoDaddy</h4>
        <a
          href="https://www.godaddy.com/domains"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 items-center gap-1.5 rounded-full bg-onyx px-4 text-[0.875rem] text-white transition-colors duration-300 hover:bg-graphite lg:min-h-9"
        >
          Open GoDaddy domain search <ArrowUpRight size={14} aria-hidden />
        </a>
      </div>
      <ol className="mt-4 grid gap-2 sm:grid-cols-2">
        {offer.domainGuide.map(({ title, text }, i) => (
          <li key={title} className="flex gap-3 bg-white p-3.5">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-onyx font-mono text-[0.75rem] text-white">
              {i + 1}
            </span>
            <span className="text-[0.9375rem] leading-[1.4]">
              {title}
              <span className="block text-[0.875rem] text-stone">{text}</span>
            </span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-[0.8125rem] leading-[1.4] text-stone">
        GoDaddy is a trademark of its respective owner. We are not affiliated with GoDaddy; domain
        fees are paid directly to them.
      </p>
    </div>
  );
}
