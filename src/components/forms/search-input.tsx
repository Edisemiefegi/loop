import { Search, X } from "lucide-react"
import { cn } from "@/lib/utils"

interface SearchInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "onChange"> {
  value: string
  onChange: (value: string) => void
  label?: string
}

export function SearchInput({ value, onChange, label = "Search", placeholder = "Search", className, ...props }: SearchInputProps) {
  return (
    <div className={cn("flex h-12 items-center gap-2.5 rounded-full bg-card px-4 text-muted-foreground shadow-soft focus-within:ring-2 focus-within:ring-ring/20", className)}>
      <Search className="size-5 shrink-0" aria-hidden />
      <input
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-w-0 flex-1 bg-transparent text-[15px] text-foreground outline-none placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        {...props}
      />
      {value ? (
        <button type="button" aria-label="Clear search" onClick={() => onChange("")} className="grid size-7 place-items-center rounded-full hover:bg-muted">
          <X className="size-4" />
        </button>
      ) : null}
    </div>
  )
}
