import { createContext, useCallback, useContext, type ReactNode } from 'react'
import en from './en.json'
import hi from './hi.json'
import es from './es.json'
import fr from './fr.json'
import type { LanguageCode } from '../types/case'

const TRANSLATIONS: Record<LanguageCode, Record<string, unknown>> = {
  en,
  hi,
  es,
  fr,
}

const LOCALE_MAP: Record<LanguageCode, string> = {
  en: 'de-DE',
  hi: 'hi-IN',
  es: 'es-ES',
  fr: 'fr-FR',
}

function resolveKey(obj: Record<string, unknown>, path: string): string | undefined {
  const parts = path.split('.')
  let cur: unknown = obj
  for (const part of parts) {
    if (cur && typeof cur === 'object' && part in cur) {
      cur = (cur as Record<string, unknown>)[part]
    } else {
      return undefined
    }
  }
  return typeof cur === 'string' ? cur : undefined
}

interface I18nContextValue {
  language: LanguageCode
  t: (key: string) => string
  formatDate: (iso: string) => string
  formatCurrency: (amount: number) => string
  formatNumber: (num: number) => string
}

const I18nContext = createContext<I18nContextValue | null>(null)

export function I18nProvider({
  language,
  children,
}: {
  language: LanguageCode
  children: ReactNode
}) {
  const t = useCallback(
    (key: string) => {
      return (
        resolveKey(TRANSLATIONS[language], key) ??
        resolveKey(TRANSLATIONS.en, key) ??
        key
      )
    },
    [language]
  )

  const locale = LOCALE_MAP[language]

  const formatDate = useCallback(
    (iso: string) => {
      if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(iso)) return iso || '—'
      const [y, m, d] = iso.slice(0, 10).split('-').map(Number)
      const dt = new Date(y, m - 1, d)
      if (Number.isNaN(dt.getTime())) return iso
      return new Intl.DateTimeFormat(locale, {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(dt)
    },
    [locale]
  )

  const formatCurrency = useCallback(
    (amount: number) => {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency: 'EUR',
      }).format(amount)
    },
    [locale]
  )

  const formatNumber = useCallback(
    (num: number) => new Intl.NumberFormat(locale).format(num),
    [locale]
  )

  return (
    <I18nContext.Provider
      value={{ language, t, formatDate, formatCurrency, formatNumber }}
    >
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext)
  if (!ctx) {
    throw new Error('useI18n must be used inside I18nProvider')
  }
  return ctx
}
