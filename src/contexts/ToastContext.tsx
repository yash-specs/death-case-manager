import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'

export interface ToastItem {
  id: number
  type: 'success' | 'error' | 'info' | 'warning'
  title: string
  description?: string
}

interface ToastContextValue {
  addToast: (toast: Omit<ToastItem, 'id'>) => void
  announce: (message: string) => void
}

const ToastContext = createContext<ToastContextValue | null>(null)

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([])
  const [srAnnouncement, setSrAnnouncement] = useState('')

  const announce = useCallback((message: string) => {
    setSrAnnouncement('')
    window.setTimeout(() => setSrAnnouncement(message), 20)
  }, [])

  const addToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = Date.now() + Math.floor(Math.random() * 1000)
      setToasts((prev) => [{ ...toast, id }, ...prev].slice(0, 4))
      announce(`${toast.title}${toast.description ? `. ${toast.description}` : ''}`)
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id))
      }, 4800)
    },
    [announce]
  )

  return (
    <ToastContext.Provider value={{ addToast, announce }}>
      {children}

      {/* Screen-reader live region */}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {srAnnouncement}
      </div>

      {/* Toast stack */}
      <div className="no-print fixed right-4 top-20 z-50 flex w-full max-w-sm flex-col gap-2 pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="status"
            className="pointer-events-auto rounded-[12px] border border-[#E7EAF0] bg-white p-4 shadow-lg shadow-slate-900/10"
          >
            <div className="flex items-start gap-3">
              {t.type === 'error' ? (
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-[#B42318]" />
              ) : t.type === 'warning' ? (
                <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
              ) : t.type === 'success' ? (
                <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
              ) : (
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-[#4778C7]" />
              )}
              <div className="min-w-0 flex-1">
                <div className="text-sm font-semibold text-[#202939]">
                  {t.title}
                </div>
                {t.description && (
                  <div className="mt-0.5 text-xs leading-relaxed text-slate-600">
                    {t.description}
                  </div>
                )}
              </div>
              <button
                type="button"
                onClick={() =>
                  setToasts((prev) => prev.filter((item) => item.id !== t.id))
                }
                aria-label="Dismiss notification"
                className="rounded p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  )
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext)
  if (!ctx) throw new Error('useToast must be used inside ToastProvider')
  return ctx
}
