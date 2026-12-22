import CountUp from "@/components/ui/CountUp";
import { ledger } from "@/data/home";

/** A slim strip ruled like a page of the ship's ledger. */
export default function LedgerStrip() {
  return (
    <section aria-label="The ship's ledger" className="relative z-10 px-5 lg:px-10">
      <dl
        className="mx-auto grid max-w-[1160px] grid-cols-2 border-y-[3px] border-double border-[#3a2412]/60 text-[#3a2412] shadow-[0_10px_24px_rgb(23_38_64/0.16)] lg:grid-cols-[1fr_1.5fr_1.25fr_1fr]"
        style={{ background: "repeating-linear-gradient(180deg, transparent 0 23px, rgb(58 36 18 / 0.11) 23px 24px), #f1e3bf" }}
      >
        {ledger.map((l, i) => (
          <div
            key={l.label}
            className={`flex flex-col gap-[8px] px-[14px] py-[14px] md:px-[20px] md:py-[16px] ${i ? "border-[#8e2a1b]/45 lg:border-l" : ""} ${i > 1 ? "border-t lg:border-t-0" : ""} ${
              i === 1 ? "border-l" : ""
            } ${i === 3 ? "border-l" : ""}`}
          >
            <dt className="font-mono text-[12px] leading-[1.3] tracking-[0.6px] text-[#6b4423]">{l.label}</dt>
            <dd className="font-serif text-[26px] italic leading-none lg:text-[30px]">
              {typeof l.value === "number" ? <CountUp to={l.value} /> : <span className="text-[19px] leading-[1.15] md:whitespace-nowrap md:text-[21px] lg:text-[25px]">{l.value}</span>}
              {l.unit ? ` ${l.unit}` : ""}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
