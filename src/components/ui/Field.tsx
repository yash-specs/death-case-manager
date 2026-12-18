import { useState, type ReactNode } from 'react'
import { AlertCircle, HelpCircle } from 'lucide-react'

interface FieldProps {
  label: string
  htmlFor?: string
  required?: boolean
  error?: string
  hint?: string
  helpText?: string
  children: ReactNode
  className?: string
}

export function Field({
  label,
  htmlFor,
  required = false,
  error,
  hint,
  helpText,
  children,
  className = '',
}: FieldProps) {
  const [showHelp, setShowHelp] = useState(false)

  return (
    <div className={`flex flex-col gap-1.5 ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <label
          htmlFor={htmlFor}
          className="flex items-center gap-1 text-[14px] font-medium leading-tight text-[#202939]"
        >
          <span>{label}</span>
          {required && (
            <span className="font-bold text-[#B42318]" aria-hidden="true">
              *
            </span>
          )}
        </label>
        {helpText && (
          <button
            type="button"
            onClick={() => setShowHelp((p) => !p)}
            aria-expanded={showHelp}
            aria-label={`Help for ${label}`}
            title={helpText}
            className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 hover:bg-slate-100 hover:text-[#263B63]"
          >
            <HelpCircle className="h-4 w-4" />
          </button>
        )}
      </div>

      {showHelp && helpText && (
        <div className="rounded-[8px] border border-blue-200 bg-[#EEF3FA] px-3 py-2 text-[14px] leading-snug text-[#263B63]">
          {helpText}
        </div>
      )}

      {children}

      {error ? (
        <p
          role="alert"
          className="flex items-center gap-1.5 text-[14px] font-medium text-[#B42318]"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </p>
      ) : hint ? (
        <p className="text-[14px] text-slate-500">{hint}</p>
      ) : null}
    </div>
  )
}
