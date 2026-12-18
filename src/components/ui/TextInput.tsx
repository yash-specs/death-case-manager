import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react'

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  hasError?: boolean
  prefixText?: string
  suffixText?: string
}

export function TextInput({
  hasError = false,
  prefixText,
  suffixText,
  className = '',
  ...props
}: TextInputProps) {
  const borderClass = hasError
    ? 'border-[#FDA29B] focus-within:border-[#D92D20] focus-within:ring-2 focus-within:ring-[#D92D20]/15'
    : 'border-[#E7EAF0] hover:border-slate-300 focus-within:border-[#4778C7] focus-within:ring-2 focus-within:ring-[#4778C7]/15'

  return (
    <div
      className={`flex min-h-[44px] w-full items-center rounded-[10px] border bg-white px-3 transition-colors ${borderClass} ${
        props.disabled ? 'cursor-not-allowed bg-slate-50 text-slate-500' : ''
      } ${className}`}
    >
      {prefixText && (
        <span className="mr-2 select-none text-[14px] font-medium text-slate-500">
          {prefixText}
        </span>
      )}
      <input
        {...props}
        className="w-full min-w-0 bg-transparent text-[15px] text-[#202939] placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed"
      />
      {suffixText && (
        <span className="ml-2 select-none text-[14px] font-medium text-slate-500">
          {suffixText}
        </span>
      )}
    </div>
  )
}

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  hasError?: boolean
}

export function TextArea({ hasError = false, className = '', ...props }: TextAreaProps) {
  const borderClass = hasError
    ? 'border-[#FDA29B] focus:border-[#D92D20] focus:ring-2 focus:ring-[#D92D20]/15'
    : 'border-[#E7EAF0] hover:border-slate-300 focus:border-[#4778C7] focus:ring-2 focus:ring-[#4778C7]/15'

  return (
    <textarea
      {...props}
      className={`w-full rounded-[10px] border bg-white px-3 py-2.5 text-[15px] text-[#202939] placeholder:text-slate-400 transition-colors focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50 ${borderClass} ${className}`}
    />
  )
}
