import type { Differentiator } from "@/lib/content";

/**
 * Six small diagrams. Each one draws the idea it sits beside, and each makes
 * one purposeful move when its card is hovered.
 */

const ember = "#ff6436";

/** Work packages on a shared plan; hovering snaps the loose ones onto the grid. */
function Structure() {
  return (
    <svg viewBox="0 0 640 150" fill="none" aria-hidden className="art w-full">
      <path
        d="M.5 0v150M128.5 0v150M256.5 0v150M384.5 0v150M512.5 0v150M639.5 0v150"
        stroke="#c9c7cc"
      />
      <path d="M1 8h255v20H1z" fill="#161616" />
      <path
        d="M129 44h255v20H129z"
        fill="#7b7a7c"
        className="-translate-x-[14px] group-hover:translate-x-0"
      />
      <path
        d="M257 80h255v20H257z"
        fill="#c9c7cc"
        className="translate-x-[18px] group-hover:translate-x-0"
      />
      <path
        d="M513 116h126v20H513z"
        stroke="#161616"
        className="-translate-x-[10px] group-hover:translate-x-0"
      />
      <circle cx="256.5" cy="18" r="6" fill={ember} />
    </svg>
  );
}

/** A regular cadence of updates: done, now, next. Hovering moves "now" on by one. */
function Communication() {
  return (
    <svg viewBox="0 0 300 172" fill="none" aria-hidden className="art w-full">
      {Array.from({ length: 15 }, (_, i) => {
        const done = i < 7;
        return (
          <rect
            key={i}
            x={(i % 5) * 62 + 0.5}
            y={Math.floor(i / 5) * 62 + 0.5}
            width="47"
            height="47"
            fill={done ? "#f1f1f1" : "transparent"}
            stroke={done ? "#f1f1f1" : "#6e6c70"}
            className={i === 7 ? "group-hover:fill-[#f1f1f1]" : ""}
          />
        );
      })}
      <circle cx="148" cy="86" r="9" fill={ember} className="group-hover:translate-x-[62px]" />
    </svg>
  );
}

/** One project, cut into slabs. Hovering separates them further. */
function Phases() {
  const slab = (y: number, fill: string, move = "") => (
    <g className={move} stroke="#3c3a3e" strokeLinejoin="round">
      <path d={`M20 ${y}v16l120 50 120-50V${y}l-120 50Z`} fill={fill} />
      <path d={`M140 ${y - 50}l120 50-120 50L20 ${y}Z`} fill={fill} />
    </g>
  );
  return (
    <svg viewBox="0 -4 280 210" fill="none" aria-hidden className="art w-full overflow-visible">
      {slab(138, "#161616", "group-hover:translate-y-[8px]")}
      {slab(98, "#c9c7cc")}
      {slab(58, "#ffffff", "group-hover:-translate-y-[10px]")}
      <ellipse
        cx="140"
        cy="58"
        rx="12"
        ry="5"
        fill={ember}
        className="group-hover:-translate-y-[10px]"
      />
    </svg>
  );
}

/** A schedule ruler. The marker travels to the agreed milestone. */
function Timelines() {
  return (
    <svg viewBox="0 0 800 120" fill="none" aria-hidden className="art w-full overflow-visible">
      {Array.from({ length: 41 }, (_, i) => (
        <path
          key={i}
          d={`M${i * 19.95 + 1} 110V${i % 10 === 0 ? 40 : i % 5 === 0 ? 72 : 90}`}
          stroke={i % 5 === 0 ? "#3c3a3e" : "#a2a2a2"}
        />
      ))}
      <path d="M1 110h798" stroke="#3c3a3e" />
      <path d="M599.5 110V8h62l-12 13 12 13h-62" stroke="#161616" fill="#161616" />
      <g className="group-hover:translate-x-[199.5px]">
        <path d="M400 110V52" stroke={ember} strokeWidth="3" />
        <circle cx="400" cy="46" r="7" fill={ember} />
      </g>
    </svg>
  );
}

/** Two founders; the project is where they overlap. Hovering brings them closer. */
function Founders() {
  return (
    <svg
      viewBox="0 0 400 190"
      fill="none"
      aria-hidden
      className="art w-full overflow-visible"
      stroke="#3c3a3e"
    >
      <g className="group-hover:translate-x-[16px]">
        <circle cx="130" cy="95" r="94" />
        <path d="M130 89v12M124 95h12" />
      </g>
      <g className="group-hover:-translate-x-[16px]">
        <circle cx="270" cy="95" r="94" fill="#161616" fillOpacity=".07" />
        <path d="M270 89v12M264 95h12" />
      </g>
      <circle cx="200" cy="95" r="9" fill={ember} stroke="none" />
    </svg>
  );
}

/** Work passes the delivery line, and the line keeps going. */
function Accountability() {
  return (
    <svg viewBox="0 0 560 170" fill="none" aria-hidden className="art w-full overflow-visible">
      <path d="M0 120h360" stroke="#161616" strokeWidth="2" />
      <path d="M360 120h200" stroke="#161616" strokeWidth="2" strokeDasharray="2 8" />
      <path d="M360.5 10v150" stroke="#161616" />
      <circle cx="360.5" cy="10" r="6" fill={ember} />
      <g className="group-hover:translate-x-[150px]">
        <path d="M250 47h72v72h-72z" fill="#161616" />
        <path d="m276 83 8 8 14-16" stroke="#f1f1f1" strokeWidth="2.5" />
      </g>
    </svg>
  );
}

export const art: Record<Differentiator["id"], () => React.ReactElement> = {
  structure: Structure,
  communication: Communication,
  phases: Phases,
  timelines: Timelines,
  founders: Founders,
  accountability: Accountability,
};
