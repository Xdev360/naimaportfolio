"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "@/components/site/ThemeProvider";
import { COVER_SEEN_KEY, OPEN_LOG_POSE_EVENT, type PlaydeckAction } from "@/data/playdeck";

/** The gold "Play it ▸" style call to action on a shelf card. */
export default function ExperimentAction({
  action,
  label,
  className = "",
  describedBy,
}: {
  action: PlaydeckAction;
  label: string;
  className?: string;
  /** id of the card title, so "Play it" is announced as "Play it, Colour Clash". */
  describedBy?: string;
}) {
  const { switchTheme } = useTheme();
  const router = useRouter();
  const cls = `font-mono text-gold underline-offset-4 transition-colors hover:underline focus-visible:underline ${className}`;

  if (action.kind === "link") {
    return (
      <Link href={action.href} className={cls} aria-describedby={describedBy}>
        {label}
      </Link>
    );
  }

  const onClick = () => {
    if (action.kind === "open-menu") {
      window.dispatchEvent(new CustomEvent(OPEN_LOG_POSE_EVENT));
    } else if (action.kind === "switch-theme") {
      switchTheme();
    } else {
      try {
        sessionStorage.removeItem(COVER_SEEN_KEY);
      } catch {}
      router.push("/");
    }
  };

  return (
    <button type="button" onClick={onClick} className={cls} aria-describedby={describedBy}>
      {label}
    </button>
  );
}
