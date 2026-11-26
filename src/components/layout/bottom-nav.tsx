import { NavLink } from "react-router-dom"
import { BriefcaseBusiness, CalendarDays, Clapperboard, House, Lightbulb, Plus } from "lucide-react"
import { cn } from "@/lib/utils"

export const NAV_ITEMS = [
  { to: "/", label: "Home", icon: House, end: true },
  { to: "/ideas", label: "Ideas", icon: Lightbulb },
  { to: "/content", label: "Content", icon: Clapperboard },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
  { to: "/brands", label: "Brands", icon: BriefcaseBusiness },
]

const glass = "bg-glass backdrop-blur-xl backdrop-saturate-150 shadow-[0_0_0_1px_var(--border),0_12px_32px_rgb(0_0_0/0.12)]"

/** Floating pill nav plus the round create button. Same on every screen size. */
export function BottomNav({ onCreate }: { onCreate: () => void }) {
  return (
    <nav aria-label="Main" className="fixed bottom-[calc(14px+env(safe-area-inset-bottom))] left-1/2 z-40 flex -translate-x-1/2 items-center gap-2.5">
      <div className={cn("flex gap-0.5 rounded-full p-1.5", glass)}>
        {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            aria-label={label}
            data-tour-guide={`nav-${label.toLowerCase()}`}
            title={label}
            className={({ isActive }) =>
              cn(
                "grid h-12 w-[50px] place-items-center rounded-full text-muted-foreground transition max-[370px]:w-11",
                isActive && "bg-card text-foreground shadow-soft [&_svg]:fill-current/15",
              )
            }
          >
            <Icon className="size-[22px]" strokeWidth={1.8} />
          </NavLink>
        ))}
      </div>
      <button type="button" aria-label="Create something new" data-tour-guide="nav-create" onClick={onCreate} className={cn("grid size-[60px] place-items-center rounded-full transition active:scale-95", glass)}>
        <Plus className="size-6" strokeWidth={1.8} />
      </button>
    </nav>
  )
}
