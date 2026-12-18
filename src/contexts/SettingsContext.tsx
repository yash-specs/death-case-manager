import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { AppSettings } from '../types/case'
import { storageService } from '../services/storageService'

interface SettingsContextValue {
  settings: AppSettings
  updateSettings: (patch: Partial<AppSettings>) => void
  resetSettings: () => void
}

const SettingsContext = createContext<SettingsContextValue | null>(null)

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>(() =>
    storageService.loadSettings()
  )

  useEffect(() => {
    const root = document.documentElement
    root.classList.remove(
      'a11y-font-small',
      'a11y-font-standard',
      'a11y-font-large',
      'a11y-font-xlarge'
    )
    root.classList.add(`a11y-font-${settings.fontSize}`)
    root.classList.toggle('a11y-high-contrast', settings.highContrast)
    root.classList.toggle('a11y-reduced-motion', settings.reducedMotion)
    root.lang = settings.language
  }, [
    settings.fontSize,
    settings.highContrast,
    settings.reducedMotion,
    settings.language,
  ])

  const updateSettings = useCallback((patch: Partial<AppSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch }
      storageService.saveSettings(next)
      return next
    })
  }, [])

  const resetSettings = useCallback(() => {
    const defaults = storageService.loadSettings()
    storageService.saveSettings(defaults)
    setSettings(defaults)
  }, [])

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, resetSettings }}>
      {children}
    </SettingsContext.Provider>
  )
}

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext)
  if (!ctx) throw new Error('useSettings must be used inside SettingsProvider')
  return ctx
}
