"use client";

import { useEffect } from "react";
import { markIslandVisited } from "@/lib/visited";

/** Ticks this island off on the Grand Line map. */
export default function MarkVisited({ slug }: { slug: string }) {
  useEffect(() => markIslandVisited(slug), [slug]);
  return null;
}
