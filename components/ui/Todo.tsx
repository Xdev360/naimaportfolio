/** A loud, unmissable gap in the copy that only the owner can fill in. */
export default function Todo({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      data-todo=""
      className={`inline-block rounded-[2px] border-[1.5px] border-dashed border-[#8e2a1b] bg-[#fff1c9] px-[6px] py-[2px] font-mono text-[12px] not-italic leading-[1.45] tracking-normal text-[#7a2114] ${className}`}
    >
      [TODO] {children}
    </span>
  );
}
