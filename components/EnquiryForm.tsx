"use client";

import { useRef, useState } from "react";
import { ArrowRight, Check, Copy } from "lucide-react";
import { links } from "@/lib/config";
import { enquiry, sendFailed, thankYou } from "@/lib/content";
import {
  MESSAGE_LIMIT,
  composeEmail,
  composeUrl,
  validate,
  type Enquiry,
  type Errors,
  type MailClient,
} from "@/lib/enquiry";
import { EnquiryDialog, dialogPrimary, dialogSecondary } from "./EnquiryDialog";

const empty: Enquiry = { name: "", email: "", whatsapp: "", type: "", timing: "", message: "" };

type Status =
  | { kind: "idle" | "sending" | "failed" }
  | { kind: "sent"; email: string; confirmed: boolean };

const clients: { id: MailClient; label: string }[] = [
  { id: "gmail", label: "Gmail" },
  { id: "outlook", label: "Outlook" },
  { id: "app", label: "Mail app" },
];

const reply = ({ email, confirmed }: { email: string; confirmed: boolean }) =>
  confirmed
    ? `We've sent a confirmation to ${email}, and we'll reply there.`
    : `We'll reply to ${email}.`;

/** Phones and tablets lead with the installed mail app, computers with Gmail. */
const mailOptions = () =>
  window.matchMedia("(pointer: coarse)").matches ? [clients[2], clients[0], clients[1]] : clients;

export function EnquiryForm() {
  const [values, setValues] = useState(empty);
  const [errors, setErrors] = useState<Errors>({});
  const [status, setStatus] = useState<Status>({ kind: "idle" });
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);
  const form = useRef<HTMLFormElement>(null);

  const set = (key: keyof Enquiry, value: string) => {
    const next = { ...values, [key]: value };
    setValues(next);
    setCopied(null);
    if (status.kind === "sent") setStatus({ kind: "idle" });
    // Once a field has been flagged, clear it as soon as it is right.
    if (key in errors) {
      const fresh = validate(next);
      setErrors((old) => ({ ...old, [key]: fresh[key as keyof Errors] }));
    }
  };

  const open = (target: MailClient) => {
    const url = composeUrl(target, values);
    if (target === "app") window.location.href = url;
    else window.open(url, "_blank", "noopener,noreferrer");
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (status.kind === "sending") return;
    const found = validate(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) {
      form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setStatus({ kind: "sending" });
    try {
      const trap = form.current?.querySelector<HTMLInputElement>('[name="website"]')?.value;
      const response = await fetch("/api/enquiry/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, website: trap }),
      });
      if (!response.ok) throw new Error(String(response.status));
      const { confirmed } = await response.json();
      setStatus({ kind: "sent", email: values.email.trim(), confirmed });
      setValues(empty);
    } catch {
      setStatus({ kind: "failed" }); // what they typed stays in the form
    }
  };

  const copy = async () => {
    const { to, subject, body } = composeEmail(values);
    try {
      await navigator.clipboard.writeText(`To: ${to}\nSubject: ${subject}\n\n${body}`);
      setCopied("yes");
    } catch {
      setCopied("failed");
    }
  };

  return (
    <div className="grid gap-x-10 gap-y-12 lg:grid-cols-12">
      <form ref={form} onSubmit={submit} noValidate className="lg:col-span-7">
        <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2">
          <Field label="Your name" name="name" error={errors.name}>
            {(props) => (
              <input
                {...props}
                type="text"
                autoComplete="name"
                maxLength={80}
                value={values.name}
                onChange={(e) => set("name", e.target.value)}
              />
            )}
          </Field>
          <Field label="Your email" name="email" error={errors.email}>
            {(props) => (
              <input
                {...props}
                type="email"
                inputMode="email"
                autoComplete="email"
                maxLength={120}
                value={values.email}
                onChange={(e) => set("email", e.target.value)}
              />
            )}
          </Field>
          <div className="sm:col-span-2">
            <Field
              label="WhatsApp number, with country code (optional)"
              name="whatsapp"
              error={errors.whatsapp}
              optional
            >
              {(props) => (
                <input
                  {...props}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  maxLength={24}
                  value={values.whatsapp}
                  onChange={(e) => set("whatsapp", e.target.value)}
                />
              )}
            </Field>
          </div>
        </div>

        <Choice
          legend="What do you need?"
          name="type"
          options={enquiry.types}
          value={values.type}
          onChange={(v) => set("type", v)}
        />
        <Choice
          legend="When would you like to start?"
          name="timing"
          options={enquiry.timings}
          value={values.timing}
          onChange={(v) => set("timing", v)}
        />

        <div className="mt-9">
          <Field label="About the project" name="message" error={errors.message}>
            {(props) => (
              <textarea
                {...props}
                rows={5}
                maxLength={MESSAGE_LIMIT}
                value={values.message}
                onChange={(e) => set("message", e.target.value)}
                className={`${props.className} block min-h-36 resize-y leading-[1.4]`}
              />
            )}
          </Field>
        </div>

        {/* Trap for bots: out of sight and out of the tab order */}
        <div aria-hidden className="absolute -left-[999rem]">
          <label>
            Website
            <input type="text" name="website" tabIndex={-1} autoComplete="off" />
          </label>
        </div>

        <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-4">
          <button
            type="submit"
            aria-disabled={status.kind === "sending"}
            className="group flex items-center gap-5 rounded-full bg-onyx py-2 pl-7 pr-2 text-[1.125rem] tracking-[-0.02em] text-white transition-colors duration-300 hover:bg-graphite aria-disabled:cursor-wait aria-disabled:bg-graphite max-sm:w-full max-sm:justify-between"
          >
            {status.kind === "sending" ? "Sending" : enquiry.submit}
            <span className="grid size-11 place-items-center rounded-full bg-white text-onyx">
              <ArrowRight
                aria-hidden
                size={19}
                className="transition-transform duration-500 ease-weighted group-hover:translate-x-1"
              />
            </span>
          </button>
          <p className="max-w-[22em] text-[0.9375rem] leading-[1.35] text-stone">{enquiry.note}</p>
        </div>

        <div role="status">
          {status.kind === "sent" && (
            <div className="mt-8 border-t border-ink pt-5">
              <p className="flex items-center gap-3 text-[1.25rem] leading-[1.2] tracking-[-0.02em] text-ink">
                <Check size={20} aria-hidden className="shrink-0 text-ember" />
                Your enquiry is in our inbox.
              </p>
              <p className="mt-2 text-[1rem] leading-[1.4] text-stone [overflow-wrap:anywhere]">
                {reply(status)}
              </p>
            </div>
          )}
          {status.kind === "failed" && (
            <div className="mt-8 border-t border-ink pt-5">
              <p className="text-[1.25rem] leading-[1.2] tracking-[-0.02em] text-ink">
                There's a server issue on our side. Your message is still here.
              </p>
              <p className="mt-2 text-[1rem] leading-[1.4] text-stone">
                Please send it by email instead. It's already written for you:
              </p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {clients.map(({ id, label }) => (
                  <button key={id} type="button" onClick={() => open(id)} className={action}>
                    {label}
                  </button>
                ))}
                <button type="button" onClick={copy} className={action}>
                  {copied === "yes" ? (
                    <Check size={14} aria-hidden />
                  ) : (
                    <Copy size={14} aria-hidden />
                  )}
                  {copied === "yes" ? "Copied" : "Copy message"}
                </button>
              </div>
              {copied === "failed" && (
                <p className="mt-3 text-[0.9375rem] text-stone">
                  Your browser blocked copying. Use one of the mail options instead.
                </p>
              )}
            </div>
          )}
        </div>
      </form>

      <Draft values={values} />
      {status.kind === "sent" && (
        <EnquiryDialog
          label="Enquiry sent"
          title={thankYou.headline}
          body={`Your enquiry is in our inbox. ${reply(status)}`}
        >
          <a href={links.work} className={dialogPrimary}>
            {thankYou.workTitle}
          </a>
        </EnquiryDialog>
      )}
      {status.kind === "failed" && (
        <EnquiryDialog {...sendFailed}>
          {mailOptions().map(({ id, label }, i) => (
            <button
              key={id}
              type="button"
              onClick={() => open(id)}
              className={i ? dialogSecondary : dialogPrimary}
            >
              {i ? label : `Open in ${label === "Mail app" ? "my mail app" : label}`}
            </button>
          ))}
        </EnquiryDialog>
      )}
    </div>
  );
}

const action =
  "meta flex min-h-11 items-center gap-2 rounded-full border border-graphite/25 px-4 transition-colors duration-300 hover:bg-onyx hover:text-white";

type ControlProps = {
  id: string;
  name: string;
  required: boolean;
  "aria-invalid": boolean;
  "aria-describedby": string | undefined;
  className: string;
};

function Field({
  label,
  name,
  error,
  optional = false,
  children,
}: {
  label: string;
  name: string;
  error?: string;
  optional?: boolean;
  children: (props: ControlProps) => React.ReactNode;
}) {
  const id = `enquiry-${name}`;
  return (
    <div>
      <label htmlFor={id} className="text-[0.9375rem] text-stone">
        {label}
      </label>
      {children({
        id,
        name,
        required: !optional,
        "aria-invalid": Boolean(error),
        "aria-describedby": error ? `${id}-error` : undefined,
        className: `mt-1 w-full rounded-none border-b bg-transparent py-2.5 text-[1.25rem] tracking-[-0.02em] text-ink outline-none transition-[border-color,box-shadow] duration-300 focus:border-ink focus:shadow-[inset_0_-1px_0_var(--color-ink)] ${
          error ? "border-ember" : "border-[#8d8c8f] hover:border-ink"
        }`,
      })}
      {error && (
        <p id={`${id}-error`} className="mt-2 flex items-center gap-2 text-[0.9375rem] text-ink">
          <span aria-hidden className="size-2 shrink-0 rounded-full bg-ember" />
          {error}
        </p>
      )}
    </div>
  );
}

function Choice({
  legend,
  name,
  options,
  value,
  onChange,
}: {
  legend: string;
  name: string;
  options: readonly string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <fieldset className="mt-9">
      <legend className="text-[0.9375rem] text-stone">{legend} (optional)</legend>
      <div className="mt-3 flex flex-wrap gap-1.5">
        {options.map((option) => (
          <Pill
            key={option}
            name={name}
            label={option}
            checked={value === option}
            onChange={() => onChange(option)}
          />
        ))}
      </div>
    </fieldset>
  );
}

function Pill({
  name,
  label,
  checked,
  onChange,
}: {
  name: string;
  label: string;
  checked: boolean;
  onChange: () => void;
}) {
  return (
    <label className="meta relative flex min-h-11 cursor-pointer items-center rounded-full border border-graphite/25 px-4 text-graphite transition-colors duration-300 hover:border-ink has-checked:border-onyx has-checked:bg-onyx has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ember">
      <input
        type="radio"
        name={name}
        value={label}
        checked={checked}
        onChange={onChange}
        className="sr-only"
      />
      {label}
    </label>
  );
}

/** The email as it will arrive, updating while the visitor types. */
function Draft({ values }: { values: Enquiry }) {
  const { to, subject } = composeEmail(values);
  const { body } = composeEmail({
    ...values,
    message: values.message.trim() || enquiry.placeholder,
  });

  return (
    <div aria-hidden className="max-lg:hidden lg:col-span-5">
      <div className="sticky top-24 p-5">
        {[
          "left-0 top-0 border-l border-t",
          "right-0 top-0 border-r border-t",
          "bottom-0 left-0 border-b border-l",
          "bottom-0 right-0 border-b border-r",
        ].map((corner) => (
          <span key={corner} className={`absolute size-3 border-graphite ${corner}`} />
        ))}
        <div className="bg-canvas p-6">
          <dl className="space-y-2 border-b border-mist pb-4 text-[0.9375rem] leading-[1.3]">
            <div className="flex gap-3">
              <dt className="w-14 shrink-0 text-stone">To</dt>
              <dd className="text-ink">{to}</dd>
            </div>
            <div className="flex gap-3">
              <dt className="w-14 shrink-0 text-stone">Subject</dt>
              <dd className="min-w-0 text-ink [overflow-wrap:anywhere]">{subject}</dd>
            </div>
          </dl>
          <p className="max-h-[26rem] min-h-72 overflow-hidden whitespace-pre-wrap pt-4 text-[1.0625rem] leading-[1.45] tracking-[-0.01em] text-graphite [overflow-wrap:anywhere]">
            {body}
          </p>
        </div>
      </div>
    </div>
  );
}
