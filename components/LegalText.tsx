import type { Clause, TermsSection } from "@/lib/clientTerms";

/** One numbered section of the Terms of Service. */
export function LegalSection({ section }: { section: TermsSection }) {
  return (
    <section
      id={`section-${section.number}`}
      className="scroll-mt-4 border-t border-mist py-9 lg:scroll-mt-24 lg:py-12"
    >
      <h3 className="flex gap-4 text-[clamp(1.5rem,2.2vw,2rem)] leading-[1.1] tracking-[-0.03em] text-ink">
        <span className="display min-w-[1.5em] text-[1.1em] leading-none">{section.number}</span>
        {section.title}
      </h3>
      <div className="mt-6 space-y-6">
        {section.clauses.map((clause, i) => (
          <ClauseText key={clause.number ?? i} clause={clause} />
        ))}
      </div>
    </section>
  );
}

function ClauseText({ clause }: { clause: Clause }) {
  return (
    <div className="grid gap-x-4 gap-y-1 text-[1.0625rem] leading-[1.6] text-graphite sm:grid-cols-[3.5rem_1fr]">
      <span className="meta pt-[0.35em] text-stone">{clause.number}</span>
      <div className="max-w-[44em] space-y-3">
        {clause.blocks.map((block, i) => {
          if ("text" in block) {
            return (
              <p key={i}>
                {i === 0 && clause.lead && (
                  <strong className="font-semibold text-ink">{clause.lead} </strong>
                )}
                {block.text}
              </p>
            );
          }
          if ("list" in block) {
            return (
              <ul key={i} className="space-y-2">
                {block.list.map((item) => (
                  <li key={item} className="relative pl-6">
                    <span
                      aria-hidden
                      className="absolute left-1 top-[0.65em] size-1.5 rounded-full bg-ember"
                    />
                    {item}
                  </li>
                ))}
              </ul>
            );
          }
          const [head, ...rows] = block.rows;
          return (
            <table key={i} className="w-full border-collapse text-left text-[1rem] leading-[1.35]">
              <thead>
                <tr className="border-b border-ink">
                  {head.map((cell) => (
                    <th key={cell} scope="col" className="meta py-3 pr-4 text-stone">
                      {cell}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row[0]} className="border-b border-mist">
                    {row.map((cell, c) => (
                      <td key={cell} className={`py-3 pr-4 align-top ${c ? "" : "text-ink"}`}>
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          );
        })}
      </div>
    </div>
  );
}
