"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { Button, Eyebrow, GlyphDivider } from "@/components/ui";
import { useTheme } from "./ThemeProvider";

type FormState = { name: string; email: string; project: string };
const initialForm: FormState = { name: "", email: "", project: "" };

/**
 * "Send a message" — opened from the menu, footer and every CTA.
 * Posts to /api/contact (Telegram / WhatsApp notification), same contract as before.
 */
export default function ContactDialog() {
  const { contactOpen, setContactOpen } = useTheme();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [form, setForm] = useState<FormState>(initialForm);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (contactOpen && !dialog.open) dialog.showModal();
    if (!contactOpen && dialog.open) dialog.close();
  }, [contactOpen]);

  // Any link to "#contact" anywhere on the site opens this dialog.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement).closest("a");
      if (anchor && anchor.getAttribute("href")?.endsWith("#contact")) {
        event.preventDefault();
        setContactOpen(true);
      }
    };
    document.addEventListener("click", onClick);
    if (window.location.hash === "#contact") setContactOpen(true);
    return () => document.removeEventListener("click", onClick);
  }, [setContactOpen]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = (await response.json()) as { sent?: boolean; error?: string };
      if (!response.ok) throw new Error(data.error ?? "Something went wrong. Please try again.");
      if (!data.sent) throw new Error("Could not send your message. Please try again.");
      setStatus("success");
      setForm(initialForm);
    } catch (err) {
      setStatus("error");
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  }

  const fields: { name: keyof FormState; label: string; type: string; placeholder: string; multiline?: boolean }[] = [
    { name: "name", label: "Your name", type: "text", placeholder: "Captain…" },
    { name: "email", label: "Your email", type: "email", placeholder: "you@email.com" },
    { name: "project", label: "The big idea", type: "text", placeholder: "Tell me what we're building", multiline: true },
  ];

  return (
    <dialog
      ref={dialogRef}
      onClose={() => setContactOpen(false)}
      onClick={(e) => e.target === dialogRef.current && setContactOpen(false)}
      className="w-[min(560px,calc(100vw-32px))] rounded-[4px] border border-ink/20 bg-surface p-0 text-ink shadow-[0_24px_60px_rgba(0,0,0,0.35)] backdrop:bg-[#0b1a2e]/60 backdrop:backdrop-blur-sm"
      aria-labelledby="contact-title"
    >
      <div className="relative flex flex-col gap-6 p-7 md:p-10">
        <button
          type="button"
          onClick={() => setContactOpen(false)}
          className="absolute right-4 top-4 font-mono text-[13px] text-muted hover:text-ink"
          aria-label="Close"
        >
          Close ✕
        </button>

        <div className="flex flex-col items-center gap-3 text-center">
          <Eyebrow>Room on the ship · hire me</Eyebrow>
          <GlyphDivider width={60} />
          <h2 id="contact-title" className="font-serif text-[40px] italic leading-tight">
            Send a message
          </h2>
          <p className="font-serif text-[18px] text-muted">Got a big idea? Let&apos;s build it without a ceiling.</p>
        </div>

        {status === "success" ? (
          <div className="flex flex-col items-center gap-4 py-6 text-center">
            <p className="font-serif text-[26px] italic">Message in the bottle. 🍾</p>
            <p className="font-serif text-[18px] text-muted">Thanks! I&apos;ll get back to you soon.</p>
            <Button type="button" variant="ghost" onClick={() => setStatus("idle")}>
              Send another
            </Button>
          </div>
        ) : (
          <form className="flex flex-col gap-5" onSubmit={handleSubmit}>
            {fields.map((f) => (
              <label key={f.name} className="flex flex-col gap-2">
                <span className="font-mono text-[12px] uppercase tracking-[2px] text-gold">{f.label}</span>
                {f.multiline ? (
                  <textarea
                    name={f.name}
                    required
                    rows={3}
                    value={form[f.name]}
                    placeholder={f.placeholder}
                    disabled={status === "sending"}
                    onChange={(e) => setForm((c) => ({ ...c, [f.name]: e.target.value }))}
                    className="resize-none border-b-[1.5px] border-ink/40 bg-transparent pb-2 font-serif text-[19px] outline-none placeholder:text-muted/60 focus:border-gold"
                  />
                ) : (
                  <input
                    name={f.name}
                    type={f.type}
                    required
                    value={form[f.name]}
                    placeholder={f.placeholder}
                    disabled={status === "sending"}
                    onChange={(e) => setForm((c) => ({ ...c, [f.name]: e.target.value }))}
                    className="border-b-[1.5px] border-ink/40 bg-transparent pb-2 font-serif text-[19px] outline-none placeholder:text-muted/60 focus:border-gold"
                  />
                )}
              </label>
            ))}
            {status === "error" && (
              <p role="alert" className="font-mono text-[13px] text-[#c0392b] dark:text-[#ff8a7a]">
                {error}
              </p>
            )}
            <Button type="submit" disabled={status === "sending"} className="mt-2 self-start">
              {status === "sending" ? "Sending…" : "Send the bottle ›"}
            </Button>
          </form>
        )}
      </div>
    </dialog>
  );
}
