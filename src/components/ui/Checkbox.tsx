import { Check } from 'lucide-react'

interface CheckboxProps {
  id: string
  label: string
  description?: string
  checked: boolean
  onChange: (checked: boolean) => void
  disabled?: boolean
}

export function Checkbox({
  id,
  label,
  description,
  checked,
  onChange,
  disabled = false,
}: CheckboxProps) {
  return (
    <label
      htmlFor={id}
      className={`group flex min-h-[44px] cursor-pointer items-start gap-3 rounded-[10px] border px-3.5 py-2.5 transition-colors ${
        checked
          ? 'border-[#4778C7]/40 bg-[#F4F7FC]'
          : 'border-[#E7EAF0] bg-white hover:border-slate-300 hover:bg-slate-50/60'
      } ${disabled ? 'cursor-not-allowed opacity-60' : ''}`}
    >
      <div className="relative mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          disabled={disabled}
          onChange={(e) => onChange(e.target.checked)}
          className="peer sr-only"
        />
        <span
          className={`flex h-5 w-5 items-center justify-center rounded-[5px] border transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#4778C7]/30 ${
            checked
              ? 'border-[#263B63] bg-[#263B63] text-white'
              : 'border-slate-300 bg-white group-hover:border-slate-400'
          }`}
        >
          {checked && <Check className="h-3.5 w-3.5 stroke-[2.75]" />}
        </span>
      </div>
      <div className="min-w-0 flex-1">
        <span className="block text-[14px] font-medium leading-snug text-[#202939]">
          {label}
        </span>
        {description && (
          <span className="mt-0.5 block text-[14px] leading-snug text-slate-500">
            {description}
          </span>
        )}
      </div>
    </label>
  )
}
