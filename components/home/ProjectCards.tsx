import Link from "next/link";
import MockupStage from "@/components/treasure/MockupStage";
import Todo from "@/components/ui/Todo";
import { flagships, sideIslands } from "@/data/home";
import { getProject } from "@/data/treasure";

const card =
  "hoard-card group relative flex flex-col border bg-surface transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-[0_14px_28px_rgb(var(--ink)/0.16)] focus-within:shadow-[0_14px_28px_rgb(var(--ink)/0.16)]";

/** What the chest holds: three flagships, then three smaller side islands. */
export default function ProjectCards() {
  return (
    <div className="flex flex-col gap-[22px]">
      <ul className="grid justify-items-center gap-[22px] lg:grid-cols-3" aria-label="Flagship projects">
        {flagships.map((f, i) => {
          const p = getProject(f.slug)!;
          return (
            <li key={f.slug} className="flex w-full max-w-[560px]">
              <article className={`${card} w-full border-gold/60`} style={{ animationDelay: `${i * 90}ms` }}>
                <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-gold/40 bg-[#d3e7f1] dark:bg-[#211f45]">
                  <MockupStage {...p.card} maxWidth={560} />
                </div>
                <div className="flex flex-1 flex-col gap-[12px] px-[22px] pb-[24px] pt-[20px]">
                  <h3 className="font-serif text-[34px] italic leading-none text-ink">
                    <Link href={`/treasure/${f.slug}`} className="after:absolute after:inset-0 after:content-['']">
                      {p.short}
                    </Link>
                  </h3>
                  <p className="font-mono text-[13px] text-gold">{p.meta.role}</p>
                  <dl className="flex flex-col gap-[10px] font-serif text-[17px] leading-[1.4] text-muted">
                    <div>
                      <dt className="inline font-medium text-ink">Problem: </dt>
                      <dd className="inline">{f.problem ?? <Todo>{p.short} problem goes here</Todo>}</dd>
                    </div>
                    <div>
                      <dt className="inline font-medium text-ink">Outcome: </dt>
                      <dd className="inline">{f.outcome ?? <Todo>{p.short} outcome goes here</Todo>}</dd>
                    </div>
                  </dl>
                </div>
              </article>
            </li>
          );
        })}
      </ul>

      <ul className="grid justify-items-center gap-[22px] md:grid-cols-3" aria-label="Side islands">
        {sideIslands.map((s, i) => {
          const p = getProject(s.slug)!;
          return (
            <li key={s.slug} className="flex w-full max-w-[560px]">
              <article className={`${card} w-full gap-[6px] border-ink/25 px-[18px] py-[16px]`} style={{ animationDelay: `${300 + i * 70}ms` }}>
                <h3 className="font-serif text-[24px] italic leading-tight text-ink">
                  <Link href={`/treasure/${s.slug}`} className="after:absolute after:inset-0 after:content-['']">
                    {s.name}
                  </Link>
                </h3>
                <p className="font-serif text-[16px] leading-[1.4] text-muted">{p.tagline}</p>
              </article>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
