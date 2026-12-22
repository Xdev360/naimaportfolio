import Sym from "@/components/ui/Sym";
import Link from "next/link";
import { voyages } from "@/data/home";
import Chapter from "./Chapter";

/** Chapter 06 · Where I've sailed (Figma 154:1555; mobile 341:33520). */
export default function Voyages() {
  return (
    <Chapter id="voyages" label="Where I've sailed" log="LOG 06" title="Where I've sailed" subtitle="Three years of designing, so far.">
      <div className="mx-auto max-w-[1160px] px-5">
        <ul>
          {voyages.map((v) => (
            <li
              key={v.role + v.company}
              className="flex flex-col gap-[4px] border-b border-ink/25 py-[14px] leading-[1.45] first:pt-0 md:flex-row md:items-center md:justify-between md:gap-6 md:py-[26px] md:first:pt-[26px]"
            >
              <p className="font-mono text-[12px] tracking-[1.5px] text-gold md:shrink-0 md:whitespace-nowrap md:text-[14px]">{v.dates}</p>
              <p className="font-serif text-[24px] italic text-ink md:text-center md:text-[28px] lg:text-[32px]">{v.role}</p>
              <p className="font-serif text-[16px] text-muted md:shrink-0 md:text-right md:text-[20px]">{v.company}</p>
            </li>
          ))}
        </ul>
        <p className="mt-5 text-right">
          <Link href="/cv" className="font-mono text-[13px] text-link underline-offset-4 hover:underline md:text-[14px]">
            <Sym>Full CV →</Sym>
          </Link>
        </p>
      </div>
    </Chapter>
  );
}
