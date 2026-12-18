import { useState, type ReactNode } from 'react'
import { ChevronDown, type LucideIcon } from 'lucide-react'

interface CollapsibleCardProps {
  title: string
  subtitle?: string
  icon?: LucideIcon
  badge?: string
  defaultOpen?: boolean
  children: ReactNode
  headerRight?: ReactNode
}

export function CollapsibleCard({
  title,
  subtitle,
  icon: Icon,
  badge,
  defaultOpen = true,
  children,
  headerRight,
}: CollapsibleCardProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen)

  return (
    <section className="rounded-[12px] border border-[#E7EAF0] bg-white shadow-[0_1px_2px_rgba(16,24,40,0.04)]">
      <div className="flex items-center justify-between gap-3 border-b border-[#E7EAF0] px-4 py-3.5 sm:px-6">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-expanded={isOpen}
          className="flex min-w-0 flex-1 items-center gap-3 text-left focus:outline-none"
        >
          {Icon && (
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[8px] bg-[#F2F5FA] text-[#263B63]">
              <Icon className="h-4 w-4" />
            </div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-[15px] font-semibold text-[#202939]">
                {title}
              </h2>
              {badge && (
                <span className="rounded-[6px] bg-[#F4F6FA] px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  {badge}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="mt-0.5 truncate text-xs text-slate-500">
                {subtitle}
              </p>
            )}
          </div>
          <ChevronDown
            className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-150 ${
              isOpen ? 'rotate-180' : ''
            }`}
          />
        </button>
        {headerRight && <div className="shrink-0">{headerRight}</div>}
      </div>

      {isOpen && <div className="p-4 sm:p-6">{children}</div>}
    </section>
  )
}
