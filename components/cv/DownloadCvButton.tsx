"use client";

import { CV_PDF_URL } from "@/data/cv";

/**
 * "Download CV ↓". Links to the PDF once CV_PDF_URL is set; until then it opens the
 * print dialog, where the print styles in cv.css turn this page into an A4 CV.
 */
export default function DownloadCvButton({ label, className = "" }: { label: string; className?: string }) {
  if (CV_PDF_URL) {
    return (
      <a href={CV_PDF_URL} download className={className}>
        {label}
      </a>
    );
  }
  return (
    <button type="button" onClick={() => window.print()} className={className} aria-describedby="cv-print-hint">
      {label}
      <span id="cv-print-hint" className="sr-only">
        Opens the print dialog. Choose Save as PDF to keep a copy.
      </span>
    </button>
  );
}
