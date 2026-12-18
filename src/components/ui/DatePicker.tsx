import { useEffect, useMemo, useRef, useState } from 'react'
import { Calendar, ChevronLeft, ChevronRight, X } from 'lucide-react'

interface DatePickerProps {
  id?: string
  value: string
  onChange: (value: string) => void
  placeholder?: string
  hasError?: boolean
  disabled?: boolean
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

function formatDisplayDate(iso: string): string {
  if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return ''
  const [y, m, d] = iso.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = 'YYYY-MM-DD',
  hasError = false,
  disabled = false,
}: DatePickerProps) {
  const [open, setOpen] = useState(false)
  const initialDate = useMemo(() => {
    if (value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [y, m, d] = value.split('-').map(Number)
      return new Date(y, m - 1, d)
    }
    return new Date(2026, 11, 18)
  }, [value])

  const [viewYear, setViewYear] = useState(initialDate.getFullYear())
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth())
  const containerRef = useRef<HTMLDivElement>(null)

  const handleToggleOpen = () => {
    if (!open && value && /^\d{4}-\d{2}-\d{2}$/.test(value)) {
      const [y, m] = value.split('-').map(Number)
      setViewYear(y)
      setViewMonth(m - 1)
    }
    setOpen((prev) => !prev)
  }

  useEffect(() => {
    if (!open) return
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
      }
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [open])

  const days = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1)
    const startOffset = (firstDay.getDay() + 6) % 7
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate()
    const cells: Array<{ day: number | null; iso: string }> = []

    for (let i = 0; i < startOffset; i++) {
      cells.push({ day: null, iso: '' })
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const mm = String(viewMonth + 1).padStart(2, '0')
      const dd = String(d).padStart(2, '0')
      cells.push({ day: d, iso: `${viewYear}-${mm}-${dd}` })
    }
    return cells
  }, [viewYear, viewMonth])

  const yearOptions = useMemo(() => {
    const years: number[] = []
    for (let y = 2028; y >= 1910; y--) {
      years.push(y)
    }
    return years
  }, [])

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1)
    setViewYear(next.getFullYear())
    setViewMonth(next.getMonth())
  }

  const borderClass = hasError
    ? 'border-[#FDA29B] focus-within:border-[#D92D20] focus-within:ring-2 focus-within:ring-[#D92D20]/15'
    : open
      ? 'border-[#4778C7] ring-2 ring-[#4778C7]/15'
      : 'border-[#E7EAF0] hover:border-slate-300 focus-within:border-[#4778C7] focus-within:ring-2 focus-within:ring-[#4778C7]/15'

  return (
    <div ref={containerRef} className="relative w-full">
      <div
        className={`flex min-h-[44px] w-full items-center gap-2 rounded-[10px] border bg-white px-3 transition-colors ${borderClass} ${
          disabled ? 'cursor-not-allowed bg-slate-50' : ''
        }`}
      >
        <input
          id={id}
          type="text"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label="Date in YYYY-MM-DD format"
          className="w-full min-w-0 bg-transparent text-[15px] text-[#202939] placeholder:text-slate-400 focus:outline-none"
        />
        {value && !disabled && (
          <span className="hidden shrink-0 text-[14px] font-medium text-slate-400 xl:inline">
            {formatDisplayDate(value)}
          </span>
        )}
        {value && !disabled && (
          <button
            type="button"
            onClick={() => onChange('')}
            aria-label="Clear date"
            className="rounded p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
        <button
          type="button"
          disabled={disabled}
          onClick={handleToggleOpen}
          aria-label="Toggle calendar"
          className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-[#263B63]"
        >
          <Calendar className="h-4 w-4" />
        </button>
      </div>

      {open && (
        <div className="absolute left-0 z-40 mt-1.5 w-72 rounded-[12px] border border-[#E7EAF0] bg-white p-3 shadow-lg shadow-slate-900/10">
          <div className="mb-2.5 flex items-center justify-between gap-1.5">
            <button
              type="button"
              onClick={() => shiftMonth(-1)}
              aria-label="Previous month"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#202939]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-1">
              <select
                aria-label="Month"
                value={viewMonth}
                onChange={(e) => setViewMonth(Number(e.target.value))}
                className="rounded-md border border-[#E7EAF0] bg-white px-1.5 py-1 text-xs font-semibold text-[#202939] focus:border-[#4778C7] focus:outline-none"
              >
                {MONTHS.map((m, i) => (
                  <option key={m} value={i}>
                    {m}
                  </option>
                ))}
              </select>
              <select
                aria-label="Year"
                value={viewYear}
                onChange={(e) => setViewYear(Number(e.target.value))}
                className="rounded-md border border-[#E7EAF0] bg-white px-1.5 py-1 text-xs font-semibold text-[#202939] focus:border-[#4778C7] focus:outline-none"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => shiftMonth(1)}
              aria-label="Next month"
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-[#202939]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((wd) => (
              <div
                key={wd}
                className="py-1 text-[11px] font-medium text-slate-400"
              >
                {wd}
              </div>
            ))}
            {days.map((cell, i) => {
              if (!cell.day) {
                return <div key={`empty-${i}`} />
              }
              const isSelected = cell.iso === value
              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => {
                    onChange(cell.iso)
                    setOpen(false)
                  }}
                  className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-medium transition-colors ${
                    isSelected
                      ? 'bg-[#263B63] text-white'
                      : 'text-[#202939] hover:bg-slate-100'
                  }`}
                >
                  {cell.day}
                </button>
              )
            })}
          </div>

          <div className="mt-2.5 flex items-center justify-between border-t border-[#E7EAF0] pt-2">
            <button
              type="button"
              onClick={() => {
                onChange('2026-12-18')
                setOpen(false)
              }}
              className="text-xs font-medium text-[#4778C7] hover:underline"
            >
              Today (18 Dec 2026)
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="text-xs font-medium text-slate-500 hover:text-[#202939]"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
