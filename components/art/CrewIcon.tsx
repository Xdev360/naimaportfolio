/** Small original line icons for the crew roles. They take their colour from the text. */
export default function CrewIcon({ name, className = "" }: { name: "navigator" | "shipwright" | "cook" | "sniper"; className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      {name === "navigator" && (
        <>
          <circle cx="24" cy="23" r="16" />
          <path d="M24 11 L28 23 L24 35 L20 23 Z" fill="currentColor" fillOpacity="0.18" />
          <path d="M20 23 H28 M24 4 V7 M14 43 H34 M24 39 V43" />
        </>
      )}
      {name === "shipwright" && (
        <>
          <path d="M9 40 L27 20" strokeWidth="5" />
          <path d="M20 13 L29 5 Q37 8 42 16 L36 21 L31 18 L27 22 Z" fill="currentColor" fillOpacity="0.18" />
          <path d="M28 41 H42 M31 36 H39" />
        </>
      )}
      {name === "cook" && (
        <>
          <path d="M9 23 H39 L36 38 Q35 42 31 42 H17 Q13 42 12 38 Z" fill="currentColor" fillOpacity="0.18" />
          <path d="M6 23 H42" />
          <path d="M17 17 q-4 -4 0 -8 M25 17 q-4 -4 0 -8 M33 17 q-4 -4 0 -8" />
        </>
      )}
      {name === "sniper" && (
        <>
          <path d="M24 44 V29 Q24 26 20 24 Q12 20 12 7 M24 29 Q24 26 28 24 Q36 20 36 7" />
          <path d="M12 9 Q24 21 36 9" strokeDasharray="3 3" />
          <circle cx="24" cy="15" r="3.4" fill="currentColor" />
        </>
      )}
    </svg>
  );
}
