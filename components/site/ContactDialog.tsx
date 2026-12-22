"use client";

import Sym from "@/components/ui/Sym";
import { useEffect, useRef } from "react";
import Snail from "@/components/art/Snail";
import { Eyebrow } from "@/components/ui";
import { EMAIL } from "@/lib/site";
import SnailForm from "./SnailForm";
import { useTheme } from "./ThemeProvider";

/**
 * The snail phone as a dialog, for pages without a Contact section. On Home, "#contact" links and the
 * menu sail down to the section instead (see ThemeProvider.setContactOpen).
 */
export default function ContactDialog() {
  const { contactOpen, setContactOpen } = useTheme();
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (contactOpen && !dialog.open) dialog.showModal();
    if (!contactOpen && dialog.open) dialog.close();
  }, [contactOpen]);

  // Any link to "#contact" anywhere on the site rings the snail.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const anchor = (event.target as HTMLElement).closest("a");
      if (anchor && anchor.getAttribute("href")?.endsWith("#contact")) {
        event.preventDefault();
        setContactOpen(true);
      }
    };
    document.addEventListener("click", onClick);
    if (window.location.hash === "#contact" && !document.getElementById("contact")) setContactOpen(true);
    return () => document.removeEventListener("click", onClick);
  }, [setContactOpen]);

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
          <Sym>Close ✕</Sym>
        </button>
        <div className="flex flex-col items-center gap-3 text-center">
          <Snail className="h-[92px] w-auto text-gold" />
          <Eyebrow>Room on the ship · hire me</Eyebrow>
          <h2 id="contact-title" className="font-serif text-[40px] italic leading-tight">
            Ring the snail
          </h2>
          <p className="font-serif text-[18px] text-muted">
            Or write to{" "}
            <a href={`mailto:${EMAIL}`} className="select-text break-all text-ink underline decoration-ink/40 underline-offset-4 hover:decoration-ink">
              {EMAIL}
            </a>
          </p>
        </div>
        {contactOpen && <SnailForm />}
      </div>
    </dialog>
  );
}
