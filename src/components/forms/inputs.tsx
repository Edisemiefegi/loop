import { forwardRef } from "react"
import { ChevronDown } from "lucide-react"
import { Field, fieldBox } from "./field"
import { cn } from "@/lib/utils"

type Base = { label: string; hint?: string; error?: string; className?: string }

export const TextField = forwardRef<HTMLInputElement, Base & React.InputHTMLAttributes<HTMLInputElement>>(
  function TextField({ label, hint, error, className, ...props }, ref) {
    return (
      <Field label={label} hint={hint} error={error} className={className}>
        {({ id, describedBy, invalid }) => (
          <input ref={ref} id={id} aria-describedby={describedBy} aria-invalid={invalid || undefined} className={cn(fieldBox, "h-12")} {...props} />
        )}
      </Field>
    )
  },
)

export const TextAreaField = forwardRef<HTMLTextAreaElement, Base & React.TextareaHTMLAttributes<HTMLTextAreaElement> & { maxChars?: number }>(
  function TextAreaField({ label, hint, error, className, maxChars, value, ...props }, ref) {
    const used = String(value ?? "").length
    return (
      <Field label={label} hint={hint} error={error} className={className} count={maxChars ? { used, max: maxChars } : undefined}>
        {({ id, describedBy, invalid }) => (
          <textarea
            ref={ref}
            id={id}
            value={value}
            aria-describedby={describedBy}
            aria-invalid={invalid || undefined}
            rows={2}
            className={cn(fieldBox, "min-h-12 resize-none [field-sizing:content]")}
            {...props}
          />
        )}
      </Field>
    )
  },
)

export const SelectField = forwardRef<
  HTMLSelectElement,
  Base & React.SelectHTMLAttributes<HTMLSelectElement> & { options: (string | { value: string; label: string })[]; placeholder?: string }
>(function SelectField({ label, hint, error, className, options, placeholder, ...props }, ref) {
  return (
    <Field label={label} hint={hint} error={error} className={className}>
      {({ id, describedBy, invalid }) => (
        <div className="relative">
          <select ref={ref} id={id} aria-describedby={describedBy} aria-invalid={invalid || undefined} className={cn(fieldBox, "h-12 appearance-none pr-10")} {...props}>
            {placeholder != null ? <option value="">{placeholder}</option> : null}
            {options.map((o) => {
              const { value, label } = typeof o === "string" ? { value: o, label: o } : o
              return <option key={value} value={value}>{label}</option>
            })}
          </select>
          <ChevronDown className="pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
        </div>
      )}
    </Field>
  )
})
