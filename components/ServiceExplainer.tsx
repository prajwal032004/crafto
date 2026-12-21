"use client";

import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Clock3, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { links } from "@/lib/config";
import { stories } from "@/lib/serviceStories";
import { PillLink } from "./PillLink";
import { useGsap } from "@/lib/useGsap";
import { Tag } from "./SectionHeading";
import { StoryPlayer } from "./StoryPlayer";
import s from "./ServiceExplainer.module.css";

const number = (value: number) => String(value).padStart(2, "0");

const FACTS: [string, string][] = [
  [number(stories.length), "Services and stages, each played out on one example project"],
  ["3–4", "Weeks for a typical website, confirmed after discovery"],
  ["2", "Agreed revision rounds before launch"],
  ["30", "Days of defect cover after go-live"],
];

export function ServiceExplainer() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const [near, setNear] = useState(false);
  const story = stories[active];

  useEffect(() => {
    if (!("IntersectionObserver" in window)) {
      setNear(true);
      return;
    }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setNear(true);
        observer.disconnect();
      }
    }, { rootMargin: "450px" });
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  useGsap(root, ({ gsap }) => {
    gsap.fromTo("[data-reading]", { scaleX: 0 }, {
      scaleX: 1, ease: "none",
      scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
    });
  });

  function move(delta: number) {
    setActive(i => (i + delta + stories.length) % stories.length);
  }

  return (
    <section id="service-explainer" data-tone="dark" ref={root} className={s.section} aria-labelledby="explainer-heading">
      <div className={s.reading} aria-hidden><i data-reading /></div>
      <div className="shell">
        <div className={s.top}>
          <div>
            <Tag dark>Inside the studio</Tag>
            <h2 className="display" id="explainer-heading">See how we bring <span>ideas to life.</span></h2>
            <p className={s.lede}>
              Pick a service and watch one example project, a trekking company called Ascent, move through it step by step.
              Below each scene: what you receive, how long it takes and the questions clients ask most.
            </p>
          </div>
          <div className={s.controls}>
            <span className="meta">{number(active + 1)} <em>/ {number(stories.length)}</em></span>
            <button aria-label="Previous service" type="button" onClick={() => move(-1)}><ArrowLeft size={19} /></button>
            <button aria-label="Next service" type="button" onClick={() => move(1)}><ArrowRight size={19} /></button>
          </div>
        </div>
        <ul className={s.facts}>
          {FACTS.map(([value, label]) => (
            <li key={label}><strong>{value}</strong><span>{label}</span></li>
          ))}
        </ul>
        <div className={s.layout}>
          <nav className={s.nav} aria-label="Explore services and process">
            {stories.map(({ id, title, kicker }, i) => (
              <button key={id} type="button" aria-pressed={i === active} aria-controls="studio-story"
                onClick={() => setActive(i)}>
                <span className="meta">{number(i + 1)}</span>
                <span className={s.navText}>
                  {title}
                  <small>{kicker}</small>
                </span>
                <ArrowUpRight size={20} aria-hidden />
                {i === active && <span className={s.navProgress} aria-hidden><i /></span>}
              </button>
            ))}
          </nav>
          <select aria-label="Choose a service or process" className={s.choose}
            value={active} onChange={event => setActive(Number(event.target.value))}>
            {stories.map(({ id, title }, i) => <option key={id} value={i}>{number(i + 1)}　{title}</option>)}
          </select>
          <div id="studio-story" className={s.stage}>
            <span className="sr-only" aria-live="polite">{story.title}</span>
            {near && <StoryPlayer key={story.id} story={story} index={active} />}
          </div>
        </div>
        <div className={s.notes} key={story.id}>
          <article className={s.brief}>
            <p className="meta">The brief · {number(active + 1)}</p>
            <h3>{story.title.replace(/-/g, "\u2011")}</h3>
            <p>{story.summary}</p>
            <div className={s.actions}>
              <PillLink href={links.discuss} look="light">Start a project</PillLink>
              <a href={story.more.href} className={s.more}>
                {story.more.label} <ArrowUpRight size={17} aria-hidden />
              </a>
            </div>
          </article>
          <div className={s.card}>
            <h4 className="meta">What you get</h4>
            <ul className={s.checks}>
              {story.deliverables.map(item => (
                <li key={item}><Check size={16} aria-hidden />{item}</li>
              ))}
            </ul>
            <h4 className="meta">Tools &amp; outputs</h4>
            <ul className={s.tags}>
              {story.tools.map(tool => <li key={tool}>{tool}</li>)}
            </ul>
          </div>
          <div className={s.card}>
            <h4 className="meta">Timing</h4>
            <p className={s.duration}><Clock3 size={20} aria-hidden />{story.duration}</p>
            <p>{story.timing}</p>
            <div className={s.questions}>
              <h4 className="meta">Common questions</h4>
              {story.faq.map(([question, answer]) => (
                <details key={question}>
                  <summary>{question}<Plus size={18} aria-hidden /></summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
        <noscript>
          <style>{`#service-explainer :is(.${s.layout},.${s.controls},.${s.notes},.${s.facts}){display:none}`}</style>
          {stories.map(item => (
            <details className="border-t border-white/25 py-4" key={item.id}>
              <summary className="text-xl">{item.title}</summary>
              <p>{item.summary}</p>
              <ol>{item.steps.map(([name, copy]) => <li key={name}><strong>{name}</strong> — {copy}</li>)}</ol>
              <p>{item.delivery}</p><p>{item.timing}</p>
              {item.faq.map(([q,a]) => <p key={q}><strong>{q}</strong> {a}</p>)}
            </details>
          ))}
        </noscript>
      </div>
    </section>
  );
}
