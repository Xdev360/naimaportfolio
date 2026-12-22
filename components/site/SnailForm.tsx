"use client";

import { useId, useState, type FormEvent } from "react";
import { Button } from "@/components/ui";

type FormState = { name: string; email: string; project: string };
const initialForm: FormState = { name: "", email: "", project: "" };

const fields: { name: keyof FormState; label: string; type: string; placeholder: string; autoComplete?: string; multiline?: boolean }[] = [
  { name: "name", label: "Your name", type: "text", placeholder: "Captain…", autoComplete: "name" },
  { name: "email", label: "Your email", type: "email", placeholder: "you@email.com", autoComplete: "email" },
  { name: "project", label: "The big idea", type: "text", placeholder: "Tell me what we're building", multiline: true },
];

/** The contact form. Posts to /api/contact (Telegram / WhatsApp). Used by the Contact section and the dialog. */
export default function SnailForm({ onRing }: { onRing?: () => void }) {
  const id = useId();
  const [form, setForm] = useState<FormState>(initialForm);
  const [status, setStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    setError("");
    onRing?.();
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

  if (status === "success") {
    return (
      <div className="flex flex-col items-center gap-5 py-8 text-center">
        <p role="status" className="font-serif text-[28px] italic leading-[1.3] text-ink">
          The snail got your message. I&apos;ll reply soon.
        </p>
        <Button type="button" variant="ghost" onClick={() => setStatus("idle")}>
          Send another
        </Button>
      </div>
    );
  }

  const inputClass =
    "w-full rounded-none border-b-[1.5px] border-ink/60 bg-transparent pb-2 font-serif text-[19px] text-ink outline-none placeholder:text-muted focus:border-gold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold";

  return (
    <form className="flex flex-col gap-5 text-left" onSubmit={handleSubmit}>
      {fields.map((f) => {
        const common = {
          id: `${id}-${f.name}`,
          name: f.name,
          required: true,
          value: form[f.name],
          placeholder: f.placeholder,
          disabled: status === "sending",
          onChange: (e: { target: { value: string } }) => setForm((c) => ({ ...c, [f.name]: e.target.value })),
        };
        return (
          <div key={f.name} className="flex flex-col gap-2">
            <label htmlFor={common.id} className="font-mono text-[12px] uppercase tracking-[2px] text-gold">
              {f.label}
            </label>
            {f.multiline ? (
              <textarea {...common} rows={3} className={`${inputClass} resize-none`} />
            ) : (
              <input {...common} type={f.type} autoComplete={f.autoComplete} className={inputClass} />
            )}
          </div>
        );
      })}
      {status === "error" && (
        <p role="alert" className="font-mono text-[13px] leading-[1.5] text-[#a52a1c] dark:text-[#ff9d90]">
          {error}
        </p>
      )}
      <Button type="submit" disabled={status === "sending"} className="mt-2 self-start">
        {status === "sending" ? "Ringing…" : "Ring the snail"}
      </Button>
    </form>
  );
}
