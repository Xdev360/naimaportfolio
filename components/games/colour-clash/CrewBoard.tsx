import { NAME_MAX, type Run } from "./engine";
import { colourClashCopy as copy } from "./content";

/**
 * "Top crew" panel · Figma 155:1484 / 155:1785.
 * Real runs from this device only (top 5 in localStorage); the latest run is highlighted.
 */
export default function CrewBoard({
  id,
  runs,
  latest,
  name,
  onNameChange,
  className = "",
}: {
  id?: string;
  runs: Run[];
  latest: Run | null;
  name: string;
  onNameChange: (name: string) => void;
  className?: string;
}) {
  const latestOutside = latest && !runs.some((r) => r.id === latest.id) ? latest : null;

  return (
    <section
      id={id}
      aria-labelledby="cc-crew-title"
      className={`w-full border border-ink/25 bg-surface/[0.92] px-6 py-[22px] dark:border-white/20 ${className}`}
    >
      <h2 id="cc-crew-title" className="font-mono text-[13px] tracking-[2px] text-gold">
        {copy.board.label}
      </h2>

      {runs.length === 0 ? (
        <p className="mt-3 font-serif text-[17px] leading-snug text-muted">{copy.board.empty}</p>
      ) : (
        <ol className="mt-3 flex flex-col gap-3">
          {runs.map((run) => (
            <Row key={run.id} run={run} highlight={run.id === latest?.id} />
          ))}
        </ol>
      )}

      {latestOutside && (
        <div className="mt-3 border-t border-ink/15 pt-3 dark:border-white/15">
          <p className="mb-1 font-mono text-[11px] tracking-[1.5px] text-muted">{copy.board.latestOutside.toUpperCase()}</p>
          <ul>
            <Row run={latestOutside} highlight />
          </ul>
        </div>
      )}

      <label className="mt-4 flex flex-col gap-1.5 border-t border-ink/15 pt-3 dark:border-white/15">
        <span className="font-mono text-[11px] uppercase tracking-[1.5px] text-muted">{copy.board.nameLabel}</span>
        <input
          type="text"
          value={name}
          maxLength={NAME_MAX}
          placeholder="You"
          autoComplete="nickname"
          onChange={(e) => onNameChange(e.target.value)}
          className="w-full border-b border-ink/30 bg-transparent py-1 font-serif text-[18px] text-ink placeholder:text-muted/70 focus:border-gold focus:outline-none focus-visible:outline-none dark:border-white/30"
        />
      </label>
    </section>
  );
}

function Row({ run, highlight }: { run: Run; highlight: boolean }) {
  return (
    <li
      className={`flex items-baseline justify-between gap-4 ${highlight ? "text-gold" : ""}`}
      aria-current={highlight ? "true" : undefined}
    >
      <span className={`min-w-0 truncate font-serif text-[19px] ${highlight ? "font-medium" : "text-ink"}`}>
        {run.name}
        {highlight && <span className="sr-only"> (latest run)</span>}
      </span>
      <span className={`shrink-0 font-mono text-[15px] ${highlight ? "" : "text-muted"}`}>{run.score}</span>
    </li>
  );
}
