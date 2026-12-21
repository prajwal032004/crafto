"use client";

import { memo, useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";
import type { stories } from "@/lib/serviceStories";
import { loadGsap } from "@/lib/useGsap";
import { Scene, animateScene, beat } from "./StoryScenes";
import s from "./ServiceExplainer.module.css";

const Artwork = memo(Scene);

type Story = (typeof stories)[number];

export function StoryPlayer({ story, index }: { story: Story; index: number }) {
  const root = useRef<HTMLDivElement>(null);
  const range = useRef<HTMLInputElement>(null);
  const controls = useRef<{ seek: (seconds: number, chapter?: boolean) => void; toggle: () => void } | null>(null);
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState<"loading" | "play" | "pause" | "end" | "still">("loading");
  const length = story.steps.length * beat;

  useEffect(() => {
    const node = root.current!;
    const slider = range.current!;
    const motion = matchMedia("(prefers-reduced-motion: no-preference)");
    let disposed = false;
    let release: (() => void) | undefined;

    loadGsap().then(({ gsap }) => {
      if (disposed) return;
      let visible = !("IntersectionObserver" in window);
      let requested = motion.matches;
      let current = 0;
      const timeline = gsap.timeline({ paused: true });
      const context = gsap.context(() => {
        animateScene(timeline, story.id, length);
      }, node);
      const draw = () => {
        const time = timeline.time();
        const index = Math.min(story.steps.length - 1, Math.floor(time / beat));
        if (current !== index) {
          current = index;
          setStep(index);
        }
        slider.style.setProperty("--played", (100 * time / length) + "%");
        // the list item and step timeline read this to show how far the scene has played
        node.closest("section")?.style.setProperty("--story", (time / length).toFixed(4));
        const value = time.toFixed(1);
        if (slider.valueAsNumber !== Number(value)) slider.value = value;
        const label = story.steps[index][0] + ", " + Math.round(time) + " seconds";
        if (slider.getAttribute("aria-valuetext") !== label) slider.setAttribute("aria-valuetext", label);
      };
      function sync() {
        const playing = visible && !document.hidden && requested && motion.matches;
        timeline.paused(!playing);
        setMode(!motion.matches ? "still" : timeline.time() >= length ? "end" : playing ? "play" : "pause");
      }
      timeline.eventCallback("onUpdate", draw);
      timeline.eventCallback("onComplete", () => { requested = false; sync(); });
      const preference = () => {
        requested = false;
        if (!motion.matches) timeline.time((current + .92) * beat);
        sync();
      };
      controls.current = {
        seek(time, chapter = false) {
          requested = chapter && motion.matches;
          timeline.time(time + (chapter && !motion.matches ? .92 * beat : 0));
          sync();
        },
        toggle() {
          if (timeline.time() >= length) timeline.time(0);
          requested = !requested;
          sync();
        },
      };
      if (!motion.matches) timeline.time(.92 * beat);
      draw();
      sync();
      const observer = "IntersectionObserver" in window ? new IntersectionObserver(([entry]) => {
        visible = entry.intersectionRatio >= .3;
        sync();
      }, { threshold: [0, .3] }) : null;
      observer?.observe(node);
      document.addEventListener("visibilitychange", sync);
      motion.addEventListener("change", preference);
      release = () => {
        controls.current = null;
        observer?.disconnect();
        document.removeEventListener("visibilitychange", sync);
        motion.removeEventListener("change", preference);
        timeline.kill();
        context.revert();
      };
    }).catch(() => { if (!disposed) setMode("still"); });
    return () => { disposed = true; release?.(); };
  }, [story, length]);

  return (
    <div className={s.player} ref={root}>
      <div className={s.monitor} aria-hidden>
        <span className={s.live}><i />{mode === "play" ? "Playing" : mode === "end" ? "Finished" : mode === "still" ? "Still" : mode === "loading" ? "Loading" : "Paused"}</span>
        <span className={s.monitorTitle}>Scene {String(index + 1).padStart(2, "0")} <em>· {story.title}</em></span>
        <span className={s.monitorStep}>{story.steps[step][0]}</span>
      </div>
      <div className={s.picture} role="img" aria-label={story.visual}>
        <span className={s.corner} data-c="tl" /><span className={s.corner} data-c="tr" />
        <span className={s.corner} data-c="bl" /><span className={s.corner} data-c="br" />
        <Artwork id={story.id} />
      </div>
      <div className={s.transport} hidden={mode === "still"}>
        <button type="button" disabled={mode === "loading"} onClick={() => controls.current?.toggle()}
          aria-label={mode === "end" ? "Replay scene" : mode === "play" ? "Pause scene" : "Play scene"}>
          {mode === "end" ? <RotateCcw size={17} /> : mode === "play" ? <Pause fill="currentColor" size={15} /> : <Play fill="currentColor" size={15} />}
        </button>
        <input type="range" aria-label="Scene progress" min={0} max={length} step={.1}
          defaultValue={0} ref={range} disabled={mode === "loading"}
          onChange={event => controls.current?.seek(event.target.valueAsNumber)} />
        <span className="meta">{String(step + 1).padStart(2, "0")} / {String(story.steps.length).padStart(2, "0")}</span>
      </div>
      <ol className={s.steps} aria-label="Workflow stages" style={{ "--n": story.steps.length } as React.CSSProperties}>
        {story.steps.map(([label], i) => (
          <li key={label} style={{ "--i": i } as React.CSSProperties}>
            <button type="button" aria-pressed={step === i} onClick={() => {
              if (controls.current) controls.current.seek(i * beat, true);
              else setStep(i);
            }}>
              <span className={s.track} aria-hidden><i /></span>
              <span className="meta">{String(i + 1).padStart(2, "0")}</span>
              {label}
            </button>
          </li>
        ))}
      </ol>
      <p className={s.caption} key={step}>
        <span className="meta">Step {String(step + 1).padStart(2, "0")}</span>
        {story.steps[step][1]}
      </p>
    </div>
  );
}
