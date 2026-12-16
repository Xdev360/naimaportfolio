import Image from "next/image";
import { mockups, type Placement } from "@/data/treasure";

/**
 * Places device mockups on a stage using the Figma coordinates, as percentages,
 * so the whole composition scales with its container (desktop 1440 → mobile 390).
 * The parent must be `relative` with the stage's aspect ratio.
 */
export default function MockupStage({
  items,
  width,
  height,
  /** Rendered width of the stage at its largest, in CSS px (for `sizes`). */
  maxWidth,
  priority = false,
  decorative = false,
}: {
  items: Placement[];
  width: number;
  height: number;
  maxWidth: number;
  priority?: boolean;
  /** Hide alt text when the surrounding link/figure already names the project. */
  decorative?: boolean;
}) {
  return (
    <>
      {items.map((p) => {
        const a = mockups[p.id];
        const k = p.w / (a.box[2] - a.box[0]); // design units per image px
        const imgW = a.width * k;
        const fraction = imgW / width;
        const vw = Math.max(1, Math.round(fraction * 100));
        return (
          <Image
            key={p.id}
            src={a.src}
            alt={decorative ? "" : a.alt}
            width={a.width}
            height={a.height}
            priority={priority}
            sizes={`(min-width: 1280px) ${Math.round(fraction * maxWidth)}px, ${vw}vw`}
            className="pointer-events-none absolute h-auto max-w-none select-none"
            style={{
              left: `${((p.x - a.box[0] * k) / width) * 100}%`,
              top: `${((p.y - a.box[1] * k) / height) * 100}%`,
              width: `${fraction * 100}%`,
            }}
          />
        );
      })}
    </>
  );
}
