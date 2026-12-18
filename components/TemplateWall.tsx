"use client";

import { useEffect, useRef } from "react";

/** Tilted rows of finished websites behind the opening, drifting along the slope. Only CSS moves them, and only while they are on screen. */
export function TemplateWall({ rows, className = "" }: { rows: string[][]; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = root.current!;
    const seen = new IntersectionObserver(([entry]) => el.toggleAttribute("data-resting", !entry.isIntersecting));
    seen.observe(el);
    return () => seen.disconnect();
  }, []);

  return (
    <div ref={root} aria-hidden className={`wall ${className}`.trim()}>
      <div className="wall-slope">
        {rows.map((row, r) => (
          <div key={r} className="wall-row" style={{ "--pace": `${[96, 78, 110, 88][r % 4]}s` } as React.CSSProperties}>
            {/* Twice over, so that the loop has no seam. */}
            {[...row, ...row].map((slug, i) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={i} src={`/templates-preview/wall/${slug}.webp`} alt="" width={640} height={420} decoding="async" fetchPriority={r < 2 ? "auto" : "low"} loading={r < 3 ? "eager" : "lazy"} draggable={false} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
