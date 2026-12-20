"use client";

import { ArrowUpRight, Clock3 } from "lucide-react";
import { useRef } from "react";
import { enquiry } from "@/lib/content";
import { site } from "@/lib/config";
import { useGsap } from "@/lib/useGsap";
import { AnimatedText } from "./AnimatedText";
import { EnquiryForm } from "./EnquiryForm";
import styles from "./ContactSection.module.css";

export function ContactSection() {
  const root = useRef<HTMLElement>(null);
  useGsap(root, ({ gsap }) => {
    const section = root.current!;
    gsap.timeline({
      scrollTrigger: { trigger: section, start: "top 75%", once: true },
    })
      .from("[data-trail]", { strokeDashoffset: 1, duration: 1.35, ease: "power2.inOut" })
      .from("[data-plane]", { x: -28, y: 18, rotation: 14, opacity: 0, duration: 0.65 }, 0.82);
  });

  return (
    <section ref={root} id="contact" data-fit data-tone="dark" className={`fit ${styles.contact}`}>
      <div className={`shell ${styles.layout}`}>
        <div className={styles.invite}>
          <div>
            <p className={`meta ${styles.eyebrow}`}>{enquiry.eyebrow}</p>
            <AnimatedText text={enquiry.headline} className={`display ${styles.title}`} />
            <p className="lede">{enquiry.body}</p>
          </div>
          <svg className={styles.flight} aria-hidden viewBox="0 0 420 142" fill="none">
            <path data-trail pathLength="1" strokeDasharray="1" stroke="#aaa8ae" strokeWidth="1.5"
              d="M1 99C61 119 150 115 184 79C230 30 118 25 141 81C160 128 255 117 326 59" />
            <g data-plane>
              <path fill="#ff6436" d="M315 35 413 5l-43 82-15-30-18 14 3-23z"/>
              <path fill="#ffac89" d="m340 48 73-43-58 52-18 14z"/>
              <path fill="#b03413" d="m337 71 18-14 6 11z"/>
            </g>
          </svg>
          <div className={styles.direct}>
            <p className="meta"><Clock3 size={15} aria-hidden /> Reply within 12 hours</p>
            <a href={`mailto:${site.email}`}>{site.email} <ArrowUpRight aria-hidden /></a>
          </div>
        </div>
        <div className={styles.panel} data-tone="light"><EnquiryForm /></div>
      </div>
    </section>
  );
}
