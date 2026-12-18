import { useState } from 'react'
import { Clock } from 'lucide-react'

interface TimePickerProps {
  id?: string
  value: string
  onChange: (value: string) => void
  hasError?: boolean
  disabled?: boolean
}

const QUICK_TIMES = ['06:00', '08:30', '10:00', '12:00', '14:30', '17:00', '20:00', '22:30']

export function TimePicker({
  id,
  value,
  onChange,
  hasError = false,
  disabled = false,
}: TimePickerProps) {
  const [open, setOpen] = useState(false)

  const borderClass = hasError
    ? 'border-[#FDA29B] focus-within:border-[#D92D20] focus-within:ring-2 focus-within:ring-[#D92D20]/15'
    : 'border-[#E7EAF0] hover:border-slate-300 focus-within:border-[#4778C7] focus-within:ring-2 focus-within:ring-[#4778C7]/15'

  return (
    <div className="relative w-full">
      <div
        className={`flex min-h-[44px] w-full items-center gap-2 rounded-[10px] border bg-white px-3 transition-colors ${borderClass} ${
          disabled ? 'bg-slate-50 text-slate-500' : ''
        }`}
      >
        <input
          id={id}
          type="time"
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          className="w-full min-w-0 bg-transparent text-[15px] text-[#202939] focus:outline-none"
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => setOpen((p) => !p)}
          aria-label="Quick time presets"
          className="rounded p-1 text-slate-500 hover:bg-slate-100 hover:text-[#263B63]"
        >
          <Clock className="h-4 w-4" />
        </button>
      </div>

      {open && (
        <div className="absolute right-0 z-40 mt-1.5 grid w-52 grid-cols-2 gap-1.5 rounded-[12px] border border-[#E7EAF0] bg-white p-2.5 shadow-lg">
          {QUICK_TIMES.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                onChange(t)
                setOpen(false)
              }}
              className={`rounded-[8px] px-2.5 py-1.5 text-[14px] font-medium ${
                value === t
                  ? 'bg-[#263B63] text-white'
                  : 'bg-[#F7F8FA] text-[#202939] hover:bg-slate-200'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
