import type { ReactNode } from "react";
import { ChapterHeader, VoyageRoute } from "@/components/ui";

/**
 * One Home chapter: dashed voyage route coming down from the previous chapter,
 * the chapter header, then the content.
 * Desktop: 100px top padding, route at -89px, 56px header→content gap (Figma 154:1343 etc.).
 * Mobile (341:29114): 36px padding, no route, 18px gap.
 */
export default function Chapter({
  id,
  label,
  log,
  title,
  subtitle,
  children,
  className = "",
  headerClassName = "",
  routeTop = -89,
  routeHeight = 170,
}: {
  id?: string;
  label: string;
  log: string;
  title: ReactNode;
  subtitle?: ReactNode;
  children: ReactNode;
  className?: string;
  headerClassName?: string;
  routeTop?: number;
  routeHeight?: number;
}) {
  return (
    <section
      id={id}
      aria-label={label}
      className={`relative scroll-mt-[60px] py-9 md:scroll-mt-[72px] md:py-[100px] ${className}`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute left-1/2 z-10 hidden -translate-x-1/2 md:block"
        style={{ top: routeTop }}
      >
        <VoyageRoute height={routeHeight} />
      </div>
      <div className={`relative z-10 px-5 ${headerClassName}`}>
        <ChapterHeader log={log} title={title} subtitle={subtitle} />
      </div>
      <div className="mt-[18px] md:mt-[56px]">{children}</div>
    </section>
  );
}
