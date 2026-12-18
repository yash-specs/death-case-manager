import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Eye,
  EyeOff,
  FileText,
  Globe,
  KeyRound,
  Lock,
  RefreshCw,
  ShieldAlert,
  SlidersHorizontal,
  WifiOff,
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useSettings } from '../../contexts/SettingsContext'
import { useI18n } from '../../i18n'
import type { FontSizeMode, LanguageCode } from '../../types/case'

/* ---------------------------- Splash Screen ----------------------------- */
export function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const { t } = useI18n()
  const [step, setStep] = useState(0)

  useEffect(() => {
    const t1 = window.setTimeout(() => setStep(1), 220)
    const t2 = window.setTimeout(() => setStep(2), 460)
    const t3 = window.setTimeout(() => onComplete(), 720)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
      window.clearTimeout(t3)
    }
  }, [onComplete])

  const steps = [
    t('splash.stepSettings'),
    t('splash.stepCases'),
    t('splash.stepReady'),
  ]

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#F7F8FA] p-6">
      <div className="w-full max-w-md rounded-[14px] border border-[#E7EAF0] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[14px] bg-[#263B63] text-white shadow-sm">
          <FileText className="h-7 w-7" />
        </div>
        <h1 className="mt-4 text-xl font-semibold text-[#202939]">
          {t('splash.title')}
        </h1>
        <p className="mt-1 text-[14px] text-slate-500">{t('app.localDemoNotice')}</p>

        <div className="mt-6 space-y-2.5 text-left">
          {steps.map((label, i) => {
            const done = step > i || (i === 2 && step >= 2)
            const active = step === i
            return (
              <div
                key={label}
                className={`flex items-center gap-2.5 rounded-[9px] border px-3.5 py-2.5 text-[14px] ${
                  done
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : active
                      ? 'border-blue-200 bg-[#EEF3FA] text-[#263B63]'
                      : 'border-[#E7EAF0] bg-[#F7F8FA] text-slate-400'
                }`}
              >
                <CheckCircle2
                  className={`h-4 w-4 shrink-0 ${
                    done ? 'text-emerald-600' : 'text-slate-300'
                  }`}
                />
                <span>{label}</span>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

/* ----------------------------- Login Screen ----------------------------- */
export function LoginScreen({ onSuccess }: { onSuccess: () => void }) {
  const { signIn, signInQuick, sessionExpired, clearSessionExpired } = useAuth()
  const { settings, updateSettings } = useSettings()
  const { t } = useI18n()

  const [view, setView] = useState<'login' | 'forgot' | 'reset'>('login')
  const [email, setEmail] = useState('admin@demo.com')
  const [password, setPassword] = useState('demo123')
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [infoMsg, setInfoMsg] = useState('')
  const [showA11yQuick, setShowA11yQuick] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await signIn(email, password, rememberMe)
    setLoading(false)
    if (!res.ok) {
      setError(t('auth.invalidCredentials'))
      return
    }
    onSuccess()
  }

  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#F7F8FA] p-4 sm:p-6">
      {/* Top Quick Controls: Language + Accessibility */}
      <div className="mx-auto flex w-full max-w-md items-center justify-between gap-2 pt-2">
        <div className="flex items-center gap-1.5 rounded-[10px] border border-[#E7EAF0] bg-white px-2.5 py-1.5">
          <Globe className="h-4 w-4 text-slate-500" />
          <select
            aria-label={t('header.language')}
            value={settings.language}
            onChange={(e) =>
              updateSettings({ language: e.target.value as LanguageCode })
            }
            className="bg-transparent text-[14px] font-medium text-[#202939] focus:outline-none"
          >
            <option value="en">English</option>
            <option value="hi">हिन्दी (Hindi)</option>
            <option value="es">Español</option>
            <option value="fr">Français</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => setShowA11yQuick((p) => !p)}
          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-[#E7EAF0] bg-white px-3 text-[14px] font-medium text-[#202939] hover:bg-slate-50"
        >
          <SlidersHorizontal className="h-4 w-4 text-[#4778C7]" />
          <span>{t('header.accessibility')}</span>
        </button>
      </div>

      {/* Main Auth Card */}
      <div className="mx-auto my-6 w-full max-w-md space-y-4">
        {showA11yQuick && (
          <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-4 shadow-sm space-y-3">
            <div className="text-[14px] font-semibold text-[#202939]">
              {t('header.accessibility')}
            </div>
            <div className="flex flex-wrap gap-1.5">
              {(['small', 'standard', 'large', 'xlarge'] as FontSizeMode[]).map(
                (sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => updateSettings({ fontSize: sz })}
                    className={`min-h-[36px] rounded-[8px] border px-2.5 text-[14px] font-medium ${
                      settings.fontSize === sz
                        ? 'border-[#263B63] bg-[#263B63] text-white'
                        : 'border-[#E7EAF0] bg-[#F7F8FA] text-[#202939]'
                    }`}
                  >
                    {t(`a11y.${sz}`)}
                  </button>
                )
              )}
            </div>
            <div className="flex flex-wrap gap-3 text-[14px]">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.highContrast}
                  onChange={(e) =>
                    updateSettings({ highContrast: e.target.checked })
                  }
                />
                <span>{t('a11y.highContrast')}</span>
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={settings.reducedMotion}
                  onChange={(e) =>
                    updateSettings({ reducedMotion: e.target.checked })
                  }
                />
                <span>{t('a11y.reducedMotion')}</span>
              </label>
            </div>
          </div>
        )}

        {sessionExpired && (
          <div
            role="alert"
            className="flex items-start justify-between gap-3 rounded-[12px] border border-amber-300 bg-amber-50 p-4 text-[14px] text-amber-900"
          >
            <div>
              <div className="font-semibold">{t('auth.sessionExpiredTitle')}</div>
              <p className="mt-0.5">{t('auth.sessionExpiredDesc')}</p>
            </div>
            <button
              type="button"
              onClick={clearSessionExpired}
              className="text-[14px] font-semibold underline"
            >
              OK
            </button>
          </div>
        )}

        <div className="rounded-[14px] border border-[#E7EAF0] bg-white p-6 sm:p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-[11px] bg-[#263B63] text-white">
              <FileText className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-semibold text-[#202939]">
                {view === 'login'
                  ? t('auth.loginTitle')
                  : view === 'forgot'
                    ? t('auth.forgotTitle')
                    : t('auth.resetTitle')}
              </h1>
              <p className="text-[14px] text-slate-500">
                {view === 'login' ? t('auth.loginSubtitle') : t('app.localDemoNotice')}
              </p>
            </div>
          </div>

          {view === 'login' && (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              {error && (
                <div
                  role="alert"
                  className="rounded-[10px] border border-red-200 bg-red-50 px-3.5 py-2.5 text-[14px] font-medium text-[#B42318]"
                >
                  {error}
                </div>
              )}

              <div>
                <label
                  htmlFor="login-email"
                  className="mb-1.5 block text-[14px] font-medium text-[#202939]"
                >
                  {t('auth.email')}
                </label>
                <input
                  id="login-email"
                  type="text"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-11 w-full rounded-[10px] border border-[#E7EAF0] px-3 text-[15px] focus:border-[#4778C7] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="login-password"
                  className="mb-1.5 block text-[14px] font-medium text-[#202939]"
                >
                  {t('auth.password')}
                </label>
                <div className="flex h-11 items-center rounded-[10px] border border-[#E7EAF0] px-3 focus-within:border-[#4778C7]">
                  <input
                    id="login-password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-transparent text-[15px] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="p-1 text-slate-400 hover:text-[#202939]"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-[14px]">
                <label className="flex items-center gap-2 text-slate-600">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                  />
                  <span>{t('auth.rememberMe')}</span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setInfoMsg('')
                    setView('forgot')
                  }}
                  className="font-medium text-[#4778C7] hover:underline"
                >
                  {t('auth.forgotPassword')}
                </button>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex min-h-[44px] w-full items-center justify-center rounded-[10px] bg-[#263B63] text-[15px] font-semibold text-white hover:bg-[#1D2D4C] disabled:opacity-60"
              >
                {loading ? t('app.signingIn') : t('auth.signIn')}
              </button>

              <div className="border-t border-[#E7EAF0] pt-4">
                <div className="mb-2 text-[13px] font-semibold uppercase tracking-wider text-slate-500">
                  {t('auth.demoAccounts')}
                </div>
                <div className="grid grid-cols-1 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      signInQuick('admin')
                      onSuccess()
                    }}
                    className="flex min-h-[44px] items-center justify-between rounded-[10px] border border-[#E7EAF0] bg-[#F7F8FA] px-3.5 py-2 text-left text-[14px] hover:bg-[#EEF3FA]"
                  >
                    <span className="font-medium text-[#263B63]">
                      {t('auth.adminDemo')}
                    </span>
                    <span className="text-[13px] text-slate-500">admin@demo.com</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      signInQuick('viewer')
                      onSuccess()
                    }}
                    className="flex min-h-[44px] items-center justify-between rounded-[10px] border border-[#E7EAF0] bg-[#F7F8FA] px-3.5 py-2 text-left text-[14px] hover:bg-slate-100"
                  >
                    <span className="font-medium text-[#202939]">
                      {t('auth.viewerDemo')}
                    </span>
                    <span className="text-[13px] text-slate-500">viewer@demo.com</span>
                  </button>
                </div>
              </div>
            </form>
          )}

          {view === 'forgot' && (
            <div className="mt-6 space-y-4">
              <p className="text-[14px] text-slate-600">{t('auth.forgotDesc')}</p>
              <input
                type="email"
                defaultValue="admin@demo.com"
                className="h-11 w-full rounded-[10px] border border-[#E7EAF0] px-3 text-[15px]"
              />
              {infoMsg && (
                <div className="rounded-[10px] border border-emerald-200 bg-emerald-50 p-3 text-[14px] text-emerald-900">
                  {infoMsg}
                </div>
              )}
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setInfoMsg(t('auth.resetSent'))
                  }}
                  className="min-h-[44px] flex-1 rounded-[10px] bg-[#263B63] px-4 text-[14px] font-semibold text-white"
                >
                  {t('auth.sendReset')}
                </button>
                <button
                  type="button"
                  onClick={() => setView('reset')}
                  className="min-h-[44px] rounded-[10px] border border-[#E7EAF0] px-4 text-[14px] font-medium"
                >
                  <KeyRound className="inline h-4 w-4 mr-1" />
                  {t('auth.resetTitle')}
                </button>
              </div>
              <button
                type="button"
                onClick={() => setView('login')}
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#4778C7] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                {t('auth.backToLogin')}
              </button>
            </div>
          )}

          {view === 'reset' && (
            <div className="mt-6 space-y-4">
              <input
                type="password"
                placeholder={t('auth.newPassword')}
                className="h-11 w-full rounded-[10px] border border-[#E7EAF0] px-3 text-[15px]"
              />
              <input
                type="password"
                placeholder={t('auth.confirmPassword')}
                className="h-11 w-full rounded-[10px] border border-[#E7EAF0] px-3 text-[15px]"
              />
              <button
                type="button"
                onClick={() => {
                  setView('login')
                  setError('')
                }}
                className="min-h-[44px] w-full rounded-[10px] bg-[#263B63] text-[14px] font-semibold text-white"
              >
                {t('auth.resetSubmit')}
              </button>
              <button
                type="button"
                onClick={() => setView('login')}
                className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[#4778C7] hover:underline"
              >
                <ArrowLeft className="h-4 w-4" />
                {t('auth.backToLogin')}
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="text-center text-[14px] text-slate-500">
        {t('app.localDemoNotice')} · admin@demo.com / demo123 · viewer@demo.com / demo123
      </div>
    </div>
  )
}

/* ------------------------- System Error Screens ------------------------- */
export function SystemStatusScreen({
  kind,
  onPrimaryAction,
  onSecondaryAction,
}: {
  kind: '403' | '404' | '500' | 'network' | 'offline' | 'session'
  onPrimaryAction: () => void
  onSecondaryAction?: () => void
}) {
  const { t } = useI18n()

  const config = {
    '403': {
      icon: Lock,
      title: t('auth.accessDeniedTitle'),
      desc: t('auth.accessDeniedDesc'),
      btn: t('auth.goDashboard'),
    },
    '404': {
      icon: AlertTriangle,
      title: t('auth.notFoundTitle'),
      desc: t('auth.notFoundDesc'),
      btn: t('auth.goDashboard'),
    },
    '500': {
      icon: ShieldAlert,
      title: t('auth.serverErrorTitle'),
      desc: t('auth.serverErrorDesc'),
      btn: t('auth.retry'),
    },
    network: {
      icon: RefreshCw,
      title: t('auth.networkErrorTitle'),
      desc: t('auth.networkErrorDesc'),
      btn: t('auth.retry'),
    },
    offline: {
      icon: WifiOff,
      title: t('auth.offlineTitle'),
      desc: t('auth.offlineDesc'),
      btn: t('auth.retry'),
    },
    session: {
      icon: Lock,
      title: t('auth.sessionExpiredTitle'),
      desc: t('auth.sessionExpiredDesc'),
      btn: t('auth.backToLogin'),
    },
  }[kind]

  const Icon = config.icon

  return (
    <div className="flex min-h-[60vh] items-center justify-center p-6">
      <div className="w-full max-w-md rounded-[14px] border border-[#E7EAF0] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-[14px] bg-[#EEF3FA] text-[#263B63]">
          <Icon className="h-7 w-7" />
        </div>
        <h2 className="mt-4 text-lg font-semibold text-[#202939]">
          {config.title}
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-slate-600">
          {config.desc}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={onPrimaryAction}
            className="min-h-[44px] rounded-[10px] bg-[#263B63] px-5 text-[14px] font-semibold text-white hover:bg-[#1D2D4C]"
          >
            {config.btn}
          </button>
          {onSecondaryAction && (
            <button
              type="button"
              onClick={onSecondaryAction}
              className="min-h-[44px] rounded-[10px] border border-[#E7EAF0] px-4 text-[14px] font-medium text-[#202939] hover:bg-slate-50"
            >
              {t('auth.goDashboard')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
