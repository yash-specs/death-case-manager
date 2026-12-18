import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, Loader2, Plus, Search, X } from 'lucide-react'
import type { DropdownOption } from '../../types/case'

interface SelectComboboxProps {
  id?: string
  value: string
  onChange: (value: string) => void
  options: DropdownOption[]
  placeholder?: string
  searchPlaceholder?: string
  hasError?: boolean
  searchable?: boolean
  allowClear?: boolean
  allowOther?: boolean
  onAddOther?: (newValue: string) => void
  loading?: boolean
  disabled?: boolean
}

export function SelectCombobox({
  id,
  value,
  onChange,
  options,
  placeholder = 'please select',
  searchPlaceholder = 'Type to search...',
  hasError = false,
  searchable = true,
  allowClear = true,
  allowOther = true,
  onAddOther,
  loading = false,
  disabled = false,
}: SelectComboboxProps) {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [otherMode, setOtherMode] = useState(false)
  const [otherText, setOtherText] = useState('')
  const [isMobile, setIsMobile] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const otherInputRef = useRef<HTMLInputElement>(null)
  const listboxId = useId()

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 640)
    check()
    window.addEventListener('resize', check)
    return () => window.removeEventListener('resize', check)
  }, [])

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value),
    [options, value]
  )

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return options
    return options.filter(
      (opt) =>
        opt.label.toLowerCase().includes(q) ||
        opt.value.toLowerCase().includes(q) ||
        (opt.meta && opt.meta.toLowerCase().includes(q)) ||
        (opt.description && opt.description.toLowerCase().includes(q))
    )
  }, [options, query])

  useEffect(() => {
    if (!open) return
    const handleOutside = (e: MouseEvent) => {
      if (
        !isMobile &&
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false)
        setQuery('')
      }
    }
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        setQuery('')
      }
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [open, isMobile])

  useEffect(() => {
    if (open && searchable && !isMobile) {
      const timer = window.setTimeout(() => searchInputRef.current?.focus(), 15)
      return () => window.clearTimeout(timer)
    }
  }, [open, searchable, isMobile])

  useEffect(() => {
    if (otherMode) {
      const timer = window.setTimeout(() => otherInputRef.current?.focus(), 15)
      return () => window.clearTimeout(timer)
    }
  }, [otherMode])

  const selectValue = (val: string, optDisabled?: boolean) => {
    if (optDisabled) return
    onChange(val)
    setOpen(false)
    setQuery('')
    setOtherMode(false)
  }

  const commitOtherValue = () => {
    const trimmed = otherText.trim()
    if (!trimmed) return
    onAddOther?.(trimmed)
    onChange(trimmed)
    setOtherText('')
    setOtherMode(false)
    setOpen(false)
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (disabled) return
    if (!open) {
      if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowDown') {
        e.preventDefault()
        setOpen(true)
        setActiveIndex(0)
      }
      return
    }
    if (e.key === 'Escape') {
      e.preventDefault()
      setOpen(false)
      setQuery('')
    } else if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((prev) =>
        filteredOptions.length === 0 ? 0 : (prev + 1) % filteredOptions.length
      )
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((prev) =>
        filteredOptions.length === 0
          ? 0
          : (prev - 1 + filteredOptions.length) % filteredOptions.length
      )
    } else if (e.key === 'Enter' && !otherMode) {
      e.preventDefault()
      const opt = filteredOptions[activeIndex]
      if (opt && !opt.disabled) {
        selectValue(opt.value)
      }
    }
  }

  const borderClass = hasError
    ? 'border-[#FDA29B] focus:border-[#D92D20] focus:ring-2 focus:ring-[#D92D20]/15'
    : open
      ? 'border-[#4778C7] ring-2 ring-[#4778C7]/15'
      : 'border-[#E7EAF0] hover:border-slate-300 focus:border-[#4778C7] focus:ring-2 focus:ring-[#4778C7]/15'

  const listBody = (
    <>
      {searchable && (
        <div className="flex items-center gap-2 border-b border-[#E7EAF0] px-3 py-2.5">
          <Search className="h-4 w-4 shrink-0 text-slate-400" />
          <input
            ref={searchInputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value)
              setActiveIndex(0)
            }}
            placeholder={searchPlaceholder}
            className="w-full bg-transparent text-[14px] text-[#202939] placeholder:text-slate-400 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear filter"
              className="rounded p-1 text-slate-400 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      )}

      <div className="max-h-64 overflow-y-auto p-1.5">
        {loading ? (
          <div className="flex items-center justify-center gap-2 py-4 text-[14px] text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#4778C7]" />
            <span>Loading options...</span>
          </div>
        ) : filteredOptions.length === 0 ? (
          <div className="px-3 py-3 text-[14px] text-slate-500">
            No matching options.
          </div>
        ) : (
          filteredOptions.map((opt, idx) => {
            const isSelected = opt.value === value
            const isActive = idx === activeIndex
            return (
              <button
                key={`${opt.value}-${idx}`}
                type="button"
                role="option"
                disabled={opt.disabled}
                aria-selected={isSelected}
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => selectValue(opt.value, opt.disabled)}
                className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[9px] px-3 py-2 text-left text-[14px] transition-colors ${
                  opt.disabled
                    ? 'cursor-not-allowed bg-slate-50 text-slate-400'
                    : isSelected
                      ? 'bg-[#EEF3FA] font-medium text-[#263B63]'
                      : isActive
                        ? 'bg-slate-50 text-[#202939]'
                        : 'text-[#202939] hover:bg-slate-50'
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="truncate">{opt.label}</div>
                  {opt.description && (
                    <div className="truncate text-[13px] text-slate-500">
                      {opt.description}
                    </div>
                  )}
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {opt.meta && (
                    <span
                      className={`rounded px-1.5 py-0.5 text-[12px] font-medium ${
                        opt.disabled
                          ? 'bg-red-50 text-[#B42318]'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {opt.meta}
                    </span>
                  )}
                  {isSelected && <Check className="h-4 w-4 text-[#4778C7]" />}
                </div>
              </button>
            )
          })
        )}

        {allowOther && (
          <div className="mt-1 border-t border-[#E7EAF0] pt-1.5">
            {!otherMode ? (
              <button
                type="button"
                onClick={() => {
                  setOtherMode(true)
                  setOtherText(query)
                }}
                className="flex min-h-[44px] w-full items-center gap-2 rounded-[9px] px-3 py-2 text-left text-[14px] font-medium text-[#4778C7] hover:bg-[#EEF3FA]"
              >
                <Plus className="h-4 w-4" />
                <span>Other... (add custom option)</span>
              </button>
            ) : (
              <div className="space-y-2 rounded-[9px] bg-[#F7F8FA] p-2.5">
                <label className="block text-[13px] font-medium text-[#202939]">
                  Enter custom value (saved for future use)
                </label>
                <div className="flex gap-2">
                  <input
                    ref={otherInputRef}
                    type="text"
                    value={otherText}
                    onChange={(e) => setOtherText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault()
                        commitOtherValue()
                      }
                    }}
                    placeholder="Type custom option..."
                    className="h-10 min-w-0 flex-1 rounded-[8px] border border-[#E7EAF0] bg-white px-2.5 text-[14px] focus:border-[#4778C7] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={commitOtherValue}
                    className="h-10 rounded-[8px] bg-[#263B63] px-3 text-[14px] font-medium text-white hover:bg-[#1D2D4C]"
                  >
                    Save
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </>
  )

  return (
    <div ref={containerRef} className="relative w-full" onKeyDown={handleKeyDown}>
      <button
        id={id}
        type="button"
        disabled={disabled}
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-haspopup="listbox"
        onClick={() => {
          if (!disabled) {
            setOpen((prev) => !prev)
            setActiveIndex(0)
            setOtherMode(false)
          }
        }}
        className={`flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[10px] border bg-white px-3 text-left text-[15px] transition-colors focus:outline-none ${borderClass} ${
          disabled ? 'cursor-not-allowed bg-slate-50 text-slate-500' : 'cursor-pointer'
        }`}
      >
        <span className={`truncate ${value ? 'text-[#202939]' : 'text-slate-400'}`}>
          {selectedOption ? selectedOption.label : value || placeholder}
        </span>

        <span className="flex shrink-0 items-center gap-1">
          {allowClear && value && !disabled && (
            <span
              role="button"
              tabIndex={-1}
              aria-label="Clear selection"
              onClick={(e) => {
                e.stopPropagation()
                onChange('')
              }}
              className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            >
              <X className="h-3.5 w-3.5" />
            </span>
          )}
          <ChevronDown
            className={`h-4 w-4 text-slate-400 transition-transform ${
              open ? 'rotate-180 text-[#4778C7]' : ''
            }`}
          />
        </span>
      </button>

      {/* Desktop popover */}
      {open && !isMobile && (
        <div
          id={listboxId}
          role="listbox"
          className="absolute left-0 right-0 z-40 mt-1.5 overflow-hidden rounded-[12px] border border-[#E7EAF0] bg-white shadow-lg shadow-slate-900/10"
        >
          {listBody}
        </div>
      )}

      {/* Mobile bottom sheet */}
      {open && isMobile && (
        <div className="fixed inset-0 z-50 flex items-end bg-slate-900/40 backdrop-blur-[1px]">
          <div
            className="w-full rounded-t-[16px] border-t border-[#E7EAF0] bg-white pb-5 shadow-2xl"
            id={listboxId}
            role="listbox"
          >
            <div className="flex items-center justify-between border-b border-[#E7EAF0] px-4 py-3">
              <span className="text-[15px] font-semibold text-[#202939]">
                {placeholder}
              </span>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            {listBody}
          </div>
        </div>
      )}
    </div>
  )
}
