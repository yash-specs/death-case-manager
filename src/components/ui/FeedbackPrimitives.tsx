import { Component, useEffect, useState, type ErrorInfo, type ReactNode } from 'react'
import {
  AlertTriangle,
  Check,
  ChevronDown,
  HelpCircle,
  Inbox,
  RefreshCw,
  X,
} from 'lucide-react'

/* -------------------------------- Modal -------------------------------- */
export function Modal({
  open,
  title,
  subtitle,
  onClose,
  maxWidth = 'max-w-2xl',
  children,
}: {
  open: boolean
  title: string
  subtitle?: string
  onClose: () => void
  maxWidth?: string
  children: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className={`flex max-h-[90vh] w-full ${maxWidth} flex-col overflow-hidden rounded-[14px] border border-[#E7EAF0] bg-white shadow-2xl`}
      >
        <div className="flex items-center justify-between gap-3 border-b border-[#E7EAF0] px-5 py-4">
          <div className="min-w-0">
            <h3 className="truncate text-[16px] font-semibold text-[#202939]">
              {title}
            </h3>
            {subtitle && (
              <p className="mt-0.5 truncate text-[14px] text-slate-500">
                {subtitle}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-[#202939]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  )
}

/* ----------------------------- ProgressBar ------------------------------ */
export function ProgressBar({
  value,
  label,
  showPercent = true,
}: {
  value: number
  label?: string
  showPercent?: boolean
}) {
  const clamped = Math.min(100, Math.max(0, Math.round(value)))
  return (
    <div className="w-full space-y-1.5">
      {(label || showPercent) && (
        <div className="flex items-center justify-between text-[14px]">
          {label && <span className="font-medium text-[#202939]">{label}</span>}
          {showPercent && (
            <span className="font-semibold text-[#263B63]">{clamped}%</span>
          )}
        </div>
      )}
      <div
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2.5 w-full overflow-hidden rounded-full bg-[#E7EAF0]"
      >
        <div
          className="h-full rounded-full bg-[#263B63] transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  )
}

/* ------------------------------- Stepper -------------------------------- */
export interface StepperItem {
  id: string
  label: string
  completed?: boolean
  hasWarning?: boolean
}

export function Stepper({
  steps,
  currentIndex,
  onSelectStep,
}: {
  steps: StepperItem[]
  currentIndex: number
  onSelectStep: (idx: number) => void
}) {
  return (
    <nav aria-label="Registration steps" className="w-full">
      <ol className="grid grid-cols-1 gap-2 sm:grid-cols-3 lg:grid-cols-9">
        {steps.map((step, idx) => {
          const isCurrent = idx === currentIndex
          const isDone = Boolean(step.completed)
          return (
            <li key={step.id}>
              <button
                type="button"
                onClick={() => onSelectStep(idx)}
                className={`flex min-h-[44px] w-full items-center gap-2 rounded-[10px] border px-2.5 py-2 text-left text-[14px] transition-colors ${
                  isCurrent
                    ? 'border-[#263B63] bg-[#263B63] text-white'
                    : step.hasWarning
                      ? 'border-amber-300 bg-amber-50 text-amber-900'
                      : isDone
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                        : 'border-[#E7EAF0] bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-[13px] font-bold ${
                    isCurrent
                      ? 'bg-white text-[#263B63]'
                      : isDone
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {isDone && !isCurrent ? <Check className="h-3.5 w-3.5" /> : idx + 1}
                </span>
                <span className="truncate font-medium">{step.label}</span>
              </button>
            </li>
          )
        })}
      </ol>
    </nav>
  )
}

/* ------------------------------ HelpPanel ------------------------------- */
export function HelpPanel({
  title,
  purpose,
  requiredInfo,
  whyNeeded,
  example,
  defaultOpen = false,
}: {
  title: string
  purpose: string
  requiredInfo: string
  whyNeeded: string
  example: string
  defaultOpen?: boolean
}) {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="rounded-[10px] border border-[#E7EAF0] bg-[#F7F8FA]">
      <button
        type="button"
        onClick={() => setOpen((p) => !p)}
        aria-expanded={open}
        className="flex min-h-[44px] w-full items-center justify-between gap-2 px-4 py-2.5 text-left text-[14px] font-medium text-[#263B63]"
      >
        <span className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-[#4778C7]" />
          <span>{title}</span>
        </span>
        <ChevronDown
          className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
        />
      </button>
      {open && (
        <div className="grid grid-cols-1 gap-3 border-t border-[#E7EAF0] px-4 py-3 text-[14px] text-slate-600 md:grid-cols-2">
          <div>
            <strong className="text-[#202939]">Purpose:</strong> {purpose}
          </div>
          <div>
            <strong className="text-[#202939]">Required:</strong> {requiredInfo}
          </div>
          <div>
            <strong className="text-[#202939]">Why needed:</strong> {whyNeeded}
          </div>
          <div>
            <strong className="text-[#202939]">Example:</strong> {example}
          </div>
        </div>
      )}
    </div>
  )
}

/* ------------------------------ Skeletons ------------------------------- */
export function SkeletonBlock({ className = 'h-6 w-full' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-[8px] bg-slate-200/80 ${className}`}
      aria-hidden="true"
    />
  )
}

export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-[12px] border border-[#E7EAF0] bg-white p-5 space-y-3"
          >
            <SkeletonBlock className="h-4 w-28" />
            <SkeletonBlock className="h-8 w-16" />
            <SkeletonBlock className="h-4 w-40" />
          </div>
        ))}
      </div>
      <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5 space-y-3">
        <SkeletonBlock className="h-5 w-48" />
        <SkeletonBlock className="h-12 w-full" />
        <SkeletonBlock className="h-12 w-full" />
        <SkeletonBlock className="h-12 w-full" />
      </div>
    </div>
  )
}

/* ------------------------------ EmptyState ------------------------------ */
export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string
  description: string
  actionLabel?: string
  onAction?: () => void
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[12px] border border-dashed border-[#E7EAF0] bg-white px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-[12px] bg-[#F2F5FA] text-[#263B63]">
        <Inbox className="h-6 w-6" />
      </div>
      <h3 className="mt-4 text-[16px] font-semibold text-[#202939]">{title}</h3>
      <p className="mt-1 max-w-md text-[14px] text-slate-500">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-5 min-h-[44px] rounded-[10px] bg-[#263B63] px-5 text-[14px] font-semibold text-white hover:bg-[#1D2D4C]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}

/* ------------------------------ ErrorState ------------------------------ */
export function ErrorState({
  title,
  description,
  onRetry,
  retryLabel = 'Retry',
}: {
  title: string
  description: string
  onRetry?: () => void
  retryLabel?: string
}) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center justify-center rounded-[12px] border border-red-200 bg-red-50/60 px-6 py-10 text-center"
    >
      <div className="flex h-12 w-12 items-center justify-center rounded-[12px] bg-red-100 text-[#B42318]">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <h3 className="mt-3 text-[16px] font-semibold text-[#202939]">{title}</h3>
      <p className="mt-1 max-w-md text-[14px] text-slate-600">{description}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="mt-4 inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-[#263B63] px-5 text-[14px] font-semibold text-white hover:bg-[#1D2D4C]"
        >
          <RefreshCw className="h-4 w-4" />
          <span>{retryLabel}</span>
        </button>
      )}
    </div>
  )
}

/* ---------------------------- ErrorBoundary ----------------------------- */
interface ErrorBoundaryState {
  hasError: boolean
}

export class ErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Application boundary caught error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#F7F8FA] p-6">
          <div className="w-full max-w-md">
            <ErrorState
              title="Something went wrong"
              description="The interface encountered an unexpected issue. Your saved cases remain safe in local browser storage."
              onRetry={() => {
                this.setState({ hasError: false })
                window.location.reload()
              }}
              retryLabel="Reload Application"
            />
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
