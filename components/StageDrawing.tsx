"use client";

import * as m from "framer-motion/m";
import { weighted } from "@/lib/motion";

const notes = [
  "M76 92c60-9 150 6 214-2",
  "M78 148c84-12 170 10 250-3 14-2 24 3 30-2",
  "M76 186c60 8 130-9 208 1",
  "M400 112c80-9 160-4 242 2 5 56-3 104 1 152-82 7-164 0-242 3-7-52 3-104-1-157Z",
  "M78 314c54-6 116 1 172 0 3 38-2 72 1 106-58 4-118-2-173 0 4-36-2-70 0-106Z",
  "M284 314c52-6 108 2 160 0 3 38-2 72 1 106-56 3-112-3-161 0 4-36-1-70 0-106Z",
  "M478 316c54-7 110 1 164-2 3 38-2 72 1 106-56 3-112-2-165 0 3-36-2-70 0-104Z",
];
const columns = [76, 250, 270, 367, 441, 461, 643];
const checks = [
  [326, 112],
  [643, 112],
  [250, 314],
  [441, 314],
  [643, 314],
];

/**
 * The same page as the hero, drawn up stage by stage:
 * sketch, grid, build, review, test, delivered.
 */
export function StageDrawing({ stage, className }: { stage: number; className?: string }) {
  const show = (on: boolean) => ({ opacity: on ? 1 : 0 });
  const built = stage >= 2;
  const aligned = stage >= 3;
  const done = stage === 5;

  return (
    <svg viewBox="0 0 720 500" fill="none" aria-hidden className={className}>
      <m.rect
        x="40.5"
        y="40.5"
        width="639"
        height="419"
        stroke="#3c3a3e"
        strokeDasharray={stage === 0 ? "6 6" : undefined}
        initial={false}
        animate={{ fill: done ? "#161616" : "#f7f6f2" }}
      />
      <path
        d="M40 12v16M12 40h16M680 12v16M692 40h16M40 472v16M12 460h16M680 472v16M692 460h16"
        stroke="#3c3a3e"
      />

      {/* 01: loose notes */}
      <m.g initial={false} animate={show(stage <= 1)} stroke="#3c3a3e" strokeWidth="1.5">
        {notes.map((d, i) => (
          <m.path
            key={d}
            d={d}
            initial={{ pathLength: 0 }}
            whileInView={{ pathLength: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.1, delay: i * 0.08, ease: weighted }}
          />
        ))}
      </m.g>
      <m.path
        d="M522 160c-60-16-100 30-46 54 60 24 132-22 74-54-12-6-24-7-36-5"
        stroke="#ff6436"
        strokeWidth="2.5"
        initial={false}
        animate={{ pathLength: stage === 0 ? 1 : 0, opacity: stage === 0 ? 1 : 0 }}
      />

      {/* 02: grid and dimensions */}
      <m.g initial={false} animate={show(stage >= 1 && stage <= 4)} stroke="#a2a2a2">
        {columns.map((x, i) => (
          <m.path
            key={x}
            d={`M${x + 0.5} 41v418`}
            initial={false}
            animate={{ pathLength: stage >= 1 ? 1 : 0 }}
            transition={{ duration: 0.9, delay: stage === 1 ? i * 0.05 : 0, ease: weighted }}
          />
        ))}
      </m.g>
      <m.g initial={false} animate={show(stage === 1)} stroke="#161616">
        <path d="M76 22h567M699 112v154M693 112h12M693 266h12" />
        <circle cx="76" cy="22" r="5" fill="#ff6436" stroke="none" />
        <circle cx="643" cy="22" r="5" fill="#ff6436" stroke="none" />
      </m.g>

      {/* 03 onwards: the built page */}
      <m.g initial={false} animate={{ opacity: built ? 1 : 0, y: built ? 0 : 14 }}>
        <m.g initial={false} animate={{ fill: done ? "#f1f1f1" : "#161616" }}>
          <path d="M76 66h54v12H76zM76 112h250v30H76zM76 152h190v30H76z" />
          <rect x="76" y="238" width="96" height="28" rx="14" />
        </m.g>
        <path
          d="M500 69h38v6h-38zM553 69h38v6h-38zM606 69h37v6h-37zM76 200h160v6H76zM76 212h130v6H76z"
          fill="#8d8c8f"
        />
        {/* Off-grid until the review stage corrects it */}
        <m.g initial={false} animate={{ x: aligned ? 0 : 20, y: aligned ? 0 : 14 }}>
          <m.path
            d="M367 112h276v154H367z"
            initial={false}
            animate={{ fill: done ? "#f7f6f2" : "#3c3a3e" }}
          />
          <m.path
            d="M396 240c60 0 50-100 109-100s50 100 109 100"
            strokeWidth="2.5"
            initial={false}
            animate={{ stroke: done ? "#161616" : "#f7f6f2" }}
          />
          <m.circle cx="505" cy="140" r="10" fill="#ff6436" initial={false} animate={show(done)} />
        </m.g>
        <m.path
          d="M76 314h174v106H76zM461 314h182v106H461z"
          initial={false}
          animate={{ fill: done ? "#2d2c2e" : "#ffffff", stroke: done ? "#2d2c2e" : "#a2a2a2" }}
        />
        <path d="M270 314h171v106H270z" fill="#b9b7bb" />
        <path d="M92 394h80v7H92zM286 394h90v7h-90zM477 394h72v7h-72z" fill="#8d8c8f" />
      </m.g>

      {/* 04: review marks */}
      <m.g initial={false} animate={show(stage === 3)} stroke="#ff6436" strokeWidth="1.5">
        <path d="M387 126h276v154H387z" strokeDasharray="5 5" />
        <path d="M663 126h36V92M326 127h22V97" />
        <circle cx="699" cy="86" r="8" fill="#ff6436" />
        <circle cx="348" cy="92" r="8" fill="#ff6436" />
      </m.g>

      {/* 05: everything checked */}
      {checks.map(([x, y], i) => (
        <m.g
          key={`${x}-${y}`}
          initial={false}
          animate={{ opacity: stage === 4 ? 1 : 0, scale: stage === 4 ? 1 : 0.6 }}
          transition={{ duration: 0.5, delay: stage === 4 ? i * 0.09 : 0, ease: weighted }}
        >
          <circle cx={x} cy={y} r="16" fill="#161616" stroke="#f7f6f2" strokeWidth="2" />
          <path d={`m${x - 7} ${y} 5 5 9-10`} stroke="#f7f6f2" strokeWidth="2" />
        </m.g>
      ))}
    </svg>
  );
}
