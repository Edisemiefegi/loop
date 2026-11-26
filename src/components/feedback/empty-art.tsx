import { cn } from "@/lib/utils"

export type EmptyArtName = "ideas" | "content" | "calendar" | "brands" | "reminders" | "posts" | "search"

/** Small, quiet illustrations for empty states, drawn with theme colours so they work in light and dark. */
export function EmptyArt({ name, className }: { name: EmptyArtName; className?: string }) {
  const card = "fill-card stroke-border"
  const soft = "fill-muted"
  const ink = "fill-foreground"
  return (
    <svg viewBox="0 0 160 112" aria-hidden className={cn("h-24 w-auto", className)} strokeWidth="1.5">
      {name === "ideas" ? (
        <>
          <rect x="18" y="26" width="58" height="72" rx="14" className={card} transform="rotate(-8 47 62)" />
          <rect x="84" y="20" width="58" height="72" rx="14" className={card} transform="rotate(7 113 56)" />
          <rect x="50" y="12" width="60" height="84" rx="15" className={card} />
          <rect x="58" y="20" width="44" height="34" rx="9" className={soft} />
          <path d="M80 26a8 8 0 0 0-4.8 14.4V44h9.6v-3.6A8 8 0 0 0 80 26z" className={ink} />
          <rect x="76" y="46" width="8" height="3" rx="1.5" className={ink} />
          <rect x="58" y="62" width="36" height="5" rx="2.5" className={ink} />
          <rect x="58" y="72" width="26" height="4" rx="2" className={soft} />
        </>
      ) : name === "content" ? (
        <>
          <rect x="26" y="30" width="108" height="70" rx="16" className={card} />
          <rect x="34" y="18" width="92" height="62" rx="14" className={card} />
          <rect x="42" y="26" width="76" height="40" rx="10" className={soft} />
          <path d="M76 38v16l13-8z" className={ink} />
          <rect x="42" y="88" width="46" height="5" rx="2.5" className={ink} />
          <rect x="94" y="88" width="24" height="5" rx="2.5" className={soft} />
        </>
      ) : name === "calendar" ? (
        <>
          <rect x="30" y="14" width="100" height="86" rx="18" className={card} />
          <rect x="30" y="14" width="100" height="24" rx="18" className={soft} />
          <rect x="52" y="8" width="5" height="14" rx="2.5" className={ink} />
          <rect x="103" y="8" width="5" height="14" rx="2.5" className={ink} />
          {[0, 1, 2, 3].map((c) => [0, 1, 2].map((r) => (
            <circle key={`${c}${r}`} cx={50 + c * 20} cy={52 + r * 16} r={c === 2 && r === 1 ? 7 : 4} className={c === 2 && r === 1 ? ink : soft} />
          )))}
        </>
      ) : name === "brands" ? (
        <>
          <rect x="18" y="30" width="52" height="62" rx="14" className={card} />
          <rect x="90" y="30" width="52" height="62" rx="14" className={card} />
          <rect x="50" y="18" width="60" height="76" rx="16" className={card} />
          <circle cx="80" cy="46" r="15" className={ink} />
          <rect x="62" y="70" width="36" height="6" rx="3" className={ink} />
          <rect x="68" y="81" width="24" height="4" rx="2" className={soft} />
          <circle cx="44" cy="52" r="9" className={soft} />
          <circle cx="116" cy="52" r="9" className={soft} />
        </>
      ) : name === "reminders" ? (
        <>
          <rect x="22" y="22" width="116" height="30" rx="15" className={card} />
          <rect x="22" y="60" width="116" height="30" rx="15" className={card} />
          <circle cx="40" cy="37" r="7" fill="none" className="stroke-foreground" strokeWidth="2.5" />
          <path d="M36.5 75l3 3 6-6" fill="none" className="stroke-foreground" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="54" y="33" width="58" height="7" rx="3.5" className={ink} />
          <rect x="54" y="71" width="44" height="7" rx="3.5" className={soft} />
        </>
      ) : name === "posts" ? (
        <>
          <rect x="22" y="16" width="56" height="80" rx="14" className={card} />
          <rect x="84" y="16" width="56" height="80" rx="14" className={card} />
          <rect x="29" y="23" width="42" height="44" rx="9" className={soft} />
          <rect x="91" y="23" width="42" height="44" rx="9" className={soft} />
          <circle cx="62" cy="31" r="5" className={ink} />
          <circle cx="124" cy="31" r="5" className={ink} />
          <rect x="29" y="75" width="34" height="5" rx="2.5" className={ink} />
          <rect x="91" y="75" width="26" height="5" rx="2.5" className={ink} />
        </>
      ) : (
        <>
          <circle cx="72" cy="52" r="28" className={card} />
          <circle cx="72" cy="52" r="18" className={soft} />
          <rect x="94" y="72" width="34" height="12" rx="6" transform="rotate(40 94 72)" className={ink} />
        </>
      )}
    </svg>
  )
}
