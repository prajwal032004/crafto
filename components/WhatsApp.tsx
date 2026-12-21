"use client";

import { ArrowUpRight, Clock3, MessageCircleMore, Send, X } from "lucide-react";
import { useRef, useState } from "react";
import { site } from "@/lib/config";
import styles from "./WhatsApp.module.css";

const starters = [
  ["New website", "Hi Tevanza, I’d like to discuss a new website. "],
  ["Redesign", "Hi Tevanza, I’d like to redesign my current website. "],
  ["Estimate", "Hi Tevanza, could you estimate the cost and timeline for my project? "],
];

export function WhatsAppButton({ compact = false, children }: { compact?: boolean; children?: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-controls="studio-chat"
      className={children ? undefined : `${styles.trigger} ${compact ? styles.compact : ""}`}
      onClick={() => document.querySelector<HTMLDialogElement>("#studio-chat")?.showModal()}
    >
      {children ?? (
        <>
          <MessageCircleMore size={19} aria-hidden />
          WhatsApp
          <ArrowUpRight size={16} aria-hidden />
        </>
      )}
    </button>
  );
}

/** One draft for all entry points on this page. No message is stored or sent by the site. */
export function WhatsAppDialog() {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState("");
  const message = draft.trim();
  const selected = starters.find(([, text]) => draft.startsWith(text));

  function chooseStarter(text: string) {
    const body = selected ? draft.slice(selected[1].length) : draft;
    const prefix = selected?.[1] === text ? "" : text;
    setDraft(prefix + body);
    input.current?.focus();
  }

  return (
    <dialog
      ref={dialog}
      id="studio-chat"
      data-lenis-prevent
      className={styles.dialog}
      aria-labelledby="chat-title"
      onClick={event => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
    >
      <form
        className={styles.panel}
        onSubmit={event => {
          event.preventDefault();
          if (!message) return;
          window.open(site.whatsapp + "?text=" + encodeURIComponent(message), "_blank", "noopener,noreferrer");
        }}
      >
        <button className={styles.close} type="button" aria-label="Close chat" onClick={() => dialog.current?.close()}>
          <X size={19} aria-hidden />
        </button>
        <div className={styles.cover}>
          <span className={`meta ${styles.channel}`}><MessageCircleMore size={20} aria-hidden /> WhatsApp</span>
          <h2 className="display" id="chat-title">Chat with <br />Tevanza<span>.</span></h2>
          <svg aria-hidden viewBox="0 0 320 200" fill="none" className={styles.flight}>
            <circle cx="218" cy="86" r="80" stroke="#adffcc" opacity=".17" />
            <circle cx="218" cy="86" r="113" stroke="#adffcc" opacity=".11" />
            <path className={styles.trail} d="M-5 175C44 180 120 148 95 116C75 90 45 129 84 150C118 168 160 136 186 106" stroke="#b9f7c7" strokeWidth="1.7" strokeDasharray="5 6" strokeLinecap="round" />
            <g className={styles.plane}>
              <path d="M143 67 294 19 228 143 204 99 175 120 180 85Z" fill="#54dc94" />
              <path d="M143 67 294 19 180 85Z" fill="#d7ffe4" />
              <path d="M180 85 294 19 194 94 175 120Z" fill="#149d68" />
              <path d="M194 94 175 120 210 105Z" fill="#0c6548" />
              <path d="M194 94 294 19 228 143Z" fill="#8af5b6" />
            </g>
          </svg>
          <p><Clock3 size={15} aria-hidden /> Reply within 12 hours</p>
        </div>
        <div className={styles.composer}>
          <h3>What’s on your mind?</h3>
          <div className={styles.starters} role="group" aria-label="Message starters">
            {starters.map(([label, text]) => (
              <button key={label} type="button" aria-pressed={selected?.[1] === text}
                onClick={() => chooseStarter(text)}>
                {label}
              </button>
            ))}
          </div>
          <label htmlFor="chat-message">Your message</label>
          <textarea
            ref={input}
            id="chat-message"
            aria-describedby="chat-help"
            placeholder="Tell us a little about your project…"
            rows={5}
            required
            value={draft}
            onChange={event => setDraft(event.target.value)}
          />
          <button type="submit" className={styles.continue} disabled={!message}>
            Continue to WhatsApp <span><Send size={18} aria-hidden /></span>
          </button>
          <p id="chat-help">You’ll review and send your message in WhatsApp.</p>
        </div>
      </form>
    </dialog>
  );
}
