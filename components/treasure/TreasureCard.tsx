import Link from "next/link";
import { buttonClass } from "@/components/ui";
import type { Project } from "@/data/treasure";
import MockupStage from "./MockupStage";
import { WaxSeal } from "./parts";

/**
 * All treasure list card · Figma "Treasure 0X · …" (273:7389 light / 273:10545 dark, mobile 345:33089).
 * Desktop: seal · copy · 480×270 stage in one row. Below xl the stage drops under the copy.
 */
export default function TreasureCard({ project, cta, priority = false }: { project: Project; cta: string; priority?: boolean }) {
  const href = `/treasure/${project.slug}`;
  const titleId = `treasure-${project.slug}-title`;

  return (
    <article
      aria-labelledby={titleId}
      className="flex flex-col gap-[10px] border border-gold/45 bg-surface px-[22px] py-[20px] xl:flex-row xl:items-start xl:gap-0 xl:p-0"
    >
      <WaxSeal number={project.number} className="xl:ml-[32px] xl:mt-[60px]" />

      <div className="flex min-w-0 flex-col items-start gap-[10px] xl:ml-[22px] xl:mt-[34px] xl:w-[540px] xl:shrink xl:gap-[12px] xl:pb-[34px]">
        <p className="font-mono text-[11px] uppercase leading-[1.45] tracking-[1.1px] text-muted xl:text-[12px] xl:leading-normal xl:tracking-[1.2px]">
          {project.category}
        </p>
        <h3 id={titleId} className="font-serif text-[34px] italic leading-[1.15] text-ink xl:text-[56px] xl:leading-none">
          {project.title}
        </h3>
        <p className="font-serif text-[18px] italic leading-[1.45] text-gold xl:text-[23px] xl:leading-[1.15]">
          {project.tagline}
        </p>
        <p className="font-serif text-[16px] leading-[1.45] text-muted xl:text-[18px] xl:leading-[1.4]">
          {project.description}
        </p>
        <Link href={href} className={buttonClass("primary", "!bg-ink !text-btn-fg")} aria-describedby={titleId}>
          {cta}
        </Link>
      </div>

      <Link
        href={href}
        tabIndex={-1}
        aria-hidden
        className="group relative aspect-[16/9] w-full overflow-hidden border-[0.64px] border-gold/30 bg-[#d3e7f1] xl:my-[30px] xl:ml-auto xl:mr-[32px] xl:w-[480px] xl:shrink-0 xl:border dark:bg-[#211f45]"
      >
        <span className="absolute inset-0 transition-transform duration-500 ease-out group-hover:scale-[1.03] motion-reduce:transform-none">
          <MockupStage {...project.card} maxWidth={480} priority={priority} decorative />
        </span>
      </Link>
    </article>
  );
}
