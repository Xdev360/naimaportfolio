import Link from "next/link";
import MockupStage from "@/components/treasure/MockupStage";
import { flagships, sideIslands } from "@/data/home";
import { getProject, type Project } from "@/data/treasure";

const card =
  "hoard-card group relative flex flex-col border bg-surface transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_14px_28px_rgb(var(--ink)/0.16)] focus-within:shadow-[0_14px_28px_rgb(var(--ink)/0.16)]";

/** Both lines are the case study's own words, so the card and the case study can't disagree. */
function ProblemOutcome({ p, className }: { p: Project; className: string }) {
  return (
    <dl className={`flex flex-col gap-[10px] font-serif leading-[1.4] text-muted ${className}`}>
      <div>
        <dt className="inline font-medium text-ink">Problem: </dt>
        <dd className="inline">{p.problem}</dd>
      </div>
      <div>
        <dt className="inline font-medium text-ink">Outcome: </dt>
        <dd className="inline">{p.treasure}</dd>
      </div>
    </dl>
  );
}

/** What the chest holds: three flagships, then three smaller side islands. */
export default function ProjectCards() {
  return (
    <div className="flex flex-col gap-[22px]">
      <ul className="grid justify-items-center gap-[22px] lg:grid-cols-3" aria-label="Flagship projects">
        {flagships.map((slug, i) => {
          const p = getProject(slug)!;
          return (
            <li key={slug} className="flex w-full max-w-[560px]">
              <article className={`${card} w-full border-gold/60`} style={{ animationDelay: `${i * 90}ms` }}>
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-gold/40 bg-[#d3e7f1] dark:bg-[#211f45]">
                  <MockupStage {...p.card} maxWidth={560} />
                </div>
                <div className="flex flex-1 flex-col gap-[12px] px-[22px] pb-[24px] pt-[20px]">
                  <h3 className="font-serif text-[34px] italic leading-none text-ink">
                    <Link href={`/treasure/${slug}`} className="after:absolute after:inset-0 after:content-['']">
                      {p.short}
                    </Link>
                  </h3>
                  <p className="font-mono text-[13px] text-gold">{p.meta.role}</p>
                  <ProblemOutcome p={p} className="text-[17px]" />
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      <ul className="grid justify-items-center gap-[22px] md:grid-cols-3" aria-label="Side islands">
        {sideIslands.map((slug, i) => {
          const p = getProject(slug)!;
          return (
            <li key={slug} className="flex w-full max-w-[560px]">
              <article className={`${card} w-full gap-[6px] border-ink/25 px-[18px] py-[16px]`} style={{ animationDelay: `${300 + i * 70}ms` }}>
                <h3 className="font-serif text-[24px] italic leading-tight text-ink">
                  <Link href={`/treasure/${slug}`} className="after:absolute after:inset-0 after:content-['']">
                    {p.title}
                  </Link>
                </h3>
                <p className="font-serif text-[16px] italic leading-[1.4] text-gold">{p.tagline}</p>
                <ProblemOutcome p={p} className="mt-[6px] text-[16px]" />
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
