import Link from "next/link";
import Reveal from "@/components/Reveal";
import { ChapterHeader } from "@/components/ui";
import { allProjects, treasureIndex } from "@/data/treasure";
import TreasureCard from "./TreasureCard";
import { Fog, GoldDivider } from "./parts";
import "./treasure.css";

/**
 * All treasure · Figma 230:4670 (Skypiea) / 242:5121 (Thriller Bark),
 * mobile 345:33042 / 345:36408.
 */
export default function TreasureIndex() {
  return (
    <div className="relative">
      <Fog />
      <div className="mx-auto w-full max-w-[1240px] px-5 pb-[32px] pt-[24px] md:px-10 md:pb-[140px] md:pt-[100px] xl:px-5">
        <ChapterHeader as="h1" log={treasureIndex.log} title={treasureIndex.title} subtitle={treasureIndex.subtitle} />

        <div className="mt-[14px] flex flex-col gap-[14px] md:mt-[56px] md:gap-[28px]">
          {treasureIndex.groups.map((group, gi) => {
            const projects = allProjects.filter((p) => p.kind === group.kind);
            const headingId = `treasure-group-${group.kind}`;
            return (
              <section key={group.kind} aria-labelledby={headingId} className="flex flex-col gap-[14px] md:gap-[28px]">
                <header className="flex flex-col items-start gap-[10px] md:items-center md:pb-[4px] md:pt-[28px] md:text-center">
                  <p className="font-mono text-[13px] uppercase leading-[1.45] tracking-[1.82px] text-gold md:leading-normal">
                    {group.eyebrow}
                  </p>
                  <GoldDivider />
                  <h2
                    id={headingId}
                    className="font-serif text-[28px] italic leading-[1.45] text-ink md:text-[40px] md:leading-normal"
                  >
                    {group.title}
                  </h2>
                  <p className="font-serif text-[16px] leading-[1.45] text-muted md:text-[19px] md:leading-normal">
                    {group.subtitle}
                  </p>
                </header>

                {projects.map((project, i) => (
                  <Reveal key={project.slug}>
                    <TreasureCard project={project} cta={treasureIndex.cta} priority={gi === 0 && i === 0} />
                  </Reveal>
                ))}
              </section>
            );
          })}
        </div>

        <p className="mt-[14px] md:mt-[56px] md:text-center">
          <Link
            href={treasureIndex.back.href}
            className="font-mono text-[13px] leading-[1.45] text-ink underline decoration-from-font underline-offset-4 transition-colors hover:text-gold md:text-[16px] md:leading-normal"
          >
            {treasureIndex.back.label}
          </Link>
        </p>
      </div>
    </div>
  );
}
