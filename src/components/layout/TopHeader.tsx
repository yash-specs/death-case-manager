import { useEffect, useRef, useState } from 'react'
import {
  Bell,
  ChevronDown,
  ChevronRight,
  Database,
  Globe,
  LogOut,
  Menu,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  User,
  Users,
  X,
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { useData } from '../../contexts/DataContext'
import { useSettings } from '../../contexts/SettingsContext'
import { useI18n } from '../../i18n'
import type { FontSizeMode, LanguageCode } from '../../types/case'
import type { AppRouteSection } from './Sidebar'
import { StatusBadge } from '../ui/StatusBadge'

interface TopHeaderProps {
  breadcrumbs: string[]
  pageTitle: string
  onOpenCase: (orderNo: string) => void
  onStartWizard: () => void
  onNavigate: (section: AppRouteSection) => void
  onOpenMobileMenu: () => void
}

export function TopHeader({
  breadcrumbs,
  pageTitle,
  onOpenCase,
  onStartWizard,
  onNavigate,
  onOpenMobileMenu,
}: TopHeaderProps) {
  const { t } = useI18n()
  const { user, signOut, canEdit } = useAuth()
  const { settings, updateSettings } = useSettings()
  const {
    cases,
    clients,
    notifications,
    markAllNotificationsRead,
    markNotificationRead,
  } = useData()

  const [searchQuery, setSearchQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [notifOpen, setNotifOpen] = useState(false)
  const [a11yOpen, setA11yOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)

  const searchRef = useRef<HTMLDivElement>(null)
  const notifRef = useRef<HTMLDivElement>(null)
  const a11yRef = useRef<HTMLDivElement>(null)
  const profileRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)

  const unreadCount = notifications.filter((n) => !n.read).length

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchOpen(false)
      }
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false)
      }
      if (a11yRef.current && !a11yRef.current.contains(e.target as Node)) {
        setA11yOpen(false)
      }
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    const handleShortcut = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchInputRef.current?.focus()
        setSearchOpen(true)
      }
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleShortcut)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleShortcut)
    }
  }, [])

  const q = searchQuery.trim().toLowerCase()
  const matchedCases = cases
    .filter((c) => {
      if (!q) return true
      return (
        c.orderNo.toLowerCase().includes(q) ||
        c.lastName.toLowerCase().includes(q) ||
        c.firstNames.toLowerCase().includes(q) ||
        c.client.toLowerCase().includes(q) ||
        c.branch.toLowerCase().includes(q)
      )
    })
    .slice(0, 6)

  const matchedClients = q
    ? clients
        .filter(
          (cl) =>
            cl.name.toLowerCase().includes(q) ||
            cl.email.toLowerCase().includes(q) ||
            cl.zipCity.toLowerCase().includes(q)
        )
        .slice(0, 3)
    : []

  return (
    <header className="no-print sticky top-0 z-30 border-b border-[#E7EAF0] bg-white/95 backdrop-blur-sm">
      <div className="flex min-h-[64px] items-center justify-between gap-3 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-[#E7EAF0] text-slate-600 hover:bg-slate-50 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <nav
              aria-label="Breadcrumb"
              className="hidden items-center gap-1 text-[14px] text-slate-500 sm:flex"
            >
              {breadcrumbs.map((crumb, idx) => (
                <span key={`${crumb}-${idx}`} className="flex items-center gap-1">
                  {idx > 0 && <ChevronRight className="h-3.5 w-3.5 text-slate-400" />}
                  <span
                    className={
                      idx === breadcrumbs.length - 1
                        ? 'font-medium text-[#263B63]'
                        : ''
                    }
                  >
                    {crumb}
                  </span>
                </span>
              ))}
            </nav>
            <h1 className="truncate text-[16px] font-semibold tracking-tight text-[#202939] sm:text-lg">
              {pageTitle}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Global Search */}
          <div ref={searchRef} className="relative hidden w-64 md:block xl:w-80">
            <div className="flex min-h-[40px] items-center gap-2 rounded-[10px] border border-[#E7EAF0] bg-[#F7F8FA] px-3 focus-within:border-[#4778C7] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#4778C7]/15">
              <Search className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onFocus={() => setSearchOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setSearchOpen(true)
                }}
                placeholder={t('header.searchPlaceholder')}
                className="w-full min-w-0 bg-transparent text-[14px] text-[#202939] placeholder:text-slate-400 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {searchOpen && (
              <div className="absolute right-0 mt-1.5 w-96 overflow-hidden rounded-[12px] border border-[#E7EAF0] bg-white shadow-lg shadow-slate-900/10">
                <div className="flex items-center justify-between border-b border-[#E7EAF0] px-3.5 py-2.5">
                  <span className="text-[13px] font-semibold uppercase tracking-wider text-slate-500">
                    {t('nav.cases')} ({matchedCases.length})
                  </span>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => {
                        onStartWizard()
                        setSearchOpen(false)
                      }}
                      className="inline-flex items-center gap-1 text-[14px] font-medium text-[#4778C7] hover:underline"
                    >
                      <Plus className="h-4 w-4" />
                      {t('actions.newCase')}
                    </button>
                  )}
                </div>

                <div className="max-h-80 overflow-y-auto p-1.5">
                  {matchedCases.length === 0 && matchedClients.length === 0 ? (
                    <div className="px-3 py-5 text-center text-[14px] text-slate-500">
                      {t('header.noSearchResults')}
                    </div>
                  ) : (
                    <>
                      {matchedCases.map((c) => (
                        <button
                          key={c.orderNo}
                          type="button"
                          onClick={() => {
                            onOpenCase(c.orderNo)
                            setSearchOpen(false)
                            setSearchQuery('')
                          }}
                          className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-[9px] px-3 py-2 text-left hover:bg-slate-50"
                        >
                          <div className="min-w-0">
                            <div className="flex items-center gap-2 text-[14px]">
                              <span className="font-semibold text-[#263B63]">
                                {c.orderNo}
                              </span>
                              <span className="truncate font-medium text-[#202939]">
                                {c.lastName
                                  ? `${c.lastName}, ${c.firstNames}`
                                  : 'Draft'}
                              </span>
                            </div>
                            <div className="truncate text-[13px] text-slate-500">
                              {c.client || '—'} · {c.branch}
                            </div>
                          </div>
                          <StatusBadge status={c.status} showLabel={false} />
                        </button>
                      ))}

                      {matchedClients.length > 0 && (
                        <div className="mt-1 border-t border-[#E7EAF0] pt-1">
                          <div className="px-3 py-1 text-[13px] font-semibold text-slate-400">
                            {t('nav.clients')}
                          </div>
                          {matchedClients.map((cl) => (
                            <button
                              key={cl.id}
                              type="button"
                              onClick={() => {
                                onNavigate('clients')
                                setSearchOpen(false)
                                setSearchQuery('')
                              }}
                              className="flex min-h-[44px] w-full items-center gap-2.5 rounded-[9px] px-3 py-2 text-left text-[14px] hover:bg-slate-50"
                            >
                              <Users className="h-4 w-4 text-[#4778C7]" />
                              <div className="min-w-0">
                                <div className="truncate font-medium text-[#202939]">
                                  {cl.name}
                                </div>
                                <div className="truncate text-[13px] text-slate-500">
                                  {cl.zipCity}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Language Switcher */}
          <div className="hidden items-center gap-1 rounded-[10px] border border-[#E7EAF0] bg-white px-2 sm:flex min-h-[40px]">
            <Globe className="h-4 w-4 text-slate-500" />
            <select
              aria-label={t('header.language')}
              value={settings.language}
              onChange={(e) =>
                updateSettings({ language: e.target.value as LanguageCode })
              }
              className="bg-transparent py-1 text-[14px] font-medium text-[#202939] focus:outline-none cursor-pointer"
            >
              <option value="en">EN</option>
              <option value="hi">HI</option>
              <option value="es">ES</option>
              <option value="fr">FR</option>
            </select>
          </div>

          {/* Accessibility Quick Menu */}
          <div ref={a11yRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setA11yOpen((p) => !p)
                setNotifOpen(false)
                setProfileOpen(false)
              }}
              aria-label={t('header.accessibility')}
              title={t('header.accessibility')}
              className="flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E7EAF0] bg-white text-slate-600 hover:bg-slate-50 hover:text-[#202939]"
            >
              <SlidersHorizontal className="h-4 w-4" />
            </button>

            {a11yOpen && (
              <div className="absolute right-0 mt-1.5 w-72 rounded-[12px] border border-[#E7EAF0] bg-white p-4 shadow-lg shadow-slate-900/10 space-y-3">
                <div className="text-[14px] font-semibold text-[#202939]">
                  {t('header.accessibility')}
                </div>
                <div>
                  <div className="mb-1.5 text-[13px] font-medium text-slate-500">
                    {t('a11y.fontSize')}
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(['small', 'standard', 'large', 'xlarge'] as FontSizeMode[]).map(
                      (sz) => (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => updateSettings({ fontSize: sz })}
                          className={`min-h-[36px] rounded-[8px] border px-2 text-[13px] font-medium ${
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
                </div>
                <div className="space-y-2 border-t border-[#E7EAF0] pt-2.5 text-[14px]">
                  <label className="flex min-h-[36px] cursor-pointer items-center justify-between">
                    <span>{t('a11y.highContrast')}</span>
                    <input
                      type="checkbox"
                      checked={settings.highContrast}
                      onChange={(e) =>
                        updateSettings({ highContrast: e.target.checked })
                      }
                    />
                  </label>
                  <label className="flex min-h-[36px] cursor-pointer items-center justify-between">
                    <span>{t('a11y.simplifiedMode')}</span>
                    <input
                      type="checkbox"
                      checked={settings.simplifiedMode}
                      onChange={(e) =>
                        updateSettings({ simplifiedMode: e.target.checked })
                      }
                    />
                  </label>
                  <label className="flex min-h-[36px] cursor-pointer items-center justify-between">
                    <span>{t('a11y.reducedMotion')}</span>
                    <input
                      type="checkbox"
                      checked={settings.reducedMotion}
                      onChange={(e) =>
                        updateSettings({ reducedMotion: e.target.checked })
                      }
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Notifications */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((p) => !p)
                setA11yOpen(false)
                setProfileOpen(false)
              }}
              aria-label={t('header.notifications')}
              className="relative flex h-10 w-10 items-center justify-center rounded-[10px] border border-[#E7EAF0] bg-white text-slate-600 hover:bg-slate-50"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-[20px] items-center justify-center rounded-full bg-[#263B63] px-1 text-[12px] font-bold text-white">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-1.5 w-80 max-w-[90vw] overflow-hidden rounded-[12px] border border-[#E7EAF0] bg-white shadow-lg shadow-slate-900/10">
                <div className="flex items-center justify-between border-b border-[#E7EAF0] px-4 py-3">
                  <span className="text-[14px] font-semibold text-[#202939]">
                    {t('header.notifications')} ({unreadCount})
                  </span>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-[13px] font-medium text-[#4778C7] hover:underline"
                  >
                    {t('header.markAllRead')}
                  </button>
                </div>
                <div className="max-h-80 divide-y divide-[#E7EAF0] overflow-y-auto">
                  {notifications.length === 0 ? (
                    <div className="p-4 text-center text-[14px] text-slate-500">
                      {t('header.noNotifications')}
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          markNotificationRead(n.id)
                          if (n.caseNumber) onOpenCase(n.caseNumber)
                          setNotifOpen(false)
                        }}
                        className="flex w-full items-start gap-2.5 px-4 py-3 text-left hover:bg-slate-50"
                      >
                        <span
                          className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                            n.read ? 'bg-slate-200' : 'bg-[#4778C7]'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="text-[14px] font-medium text-[#202939]">
                            {n.title}
                          </div>
                          <div className="text-[13px] text-slate-500">{n.message}</div>
                          <div className="mt-0.5 text-[13px] text-slate-400">
                            {n.time}
                          </div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Menu */}
          <div ref={profileRef} className="relative">
            <button
              type="button"
              onClick={() => {
                setProfileOpen((p) => !p)
                setA11yOpen(false)
                setNotifOpen(false)
              }}
              className="flex min-h-[40px] items-center gap-2 rounded-[10px] border border-[#E7EAF0] bg-white px-2.5 text-left hover:bg-slate-50"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-[7px] bg-[#263B63] text-[12px] font-semibold text-white">
                {user?.code ?? 'SBK'}
              </span>
              <span className="hidden text-[14px] font-medium text-[#202939] sm:inline">
                {user?.name ?? 'Sabine Becker'}
              </span>
              <ChevronDown className="h-4 w-4 text-slate-400" />
            </button>

            {profileOpen && (
              <div className="absolute right-0 mt-1.5 w-64 overflow-hidden rounded-[12px] border border-[#E7EAF0] bg-white shadow-lg shadow-slate-900/10">
                <div className="border-b border-[#E7EAF0] px-4 py-3">
                  <div className="text-[14px] font-semibold text-[#202939]">
                    {user?.name} ({user?.code})
                  </div>
                  <div className="text-[13px] text-slate-500">
                    {user?.title} · {user?.branch}
                  </div>
                </div>
                <div className="p-1.5 space-y-0.5">
                  <div className="flex items-center gap-2 rounded-[8px] bg-[#F7F8FA] px-3 py-2 text-[13px] text-slate-600">
                    <Database className="h-4 w-4 text-[#4778C7]" />
                    <span>{t('app.localDemoNotice')}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('settings')
                      setProfileOpen(false)
                    }}
                    className="flex min-h-[40px] w-full items-center gap-2 rounded-[8px] px-3 py-2 text-[14px] text-[#202939] hover:bg-slate-50"
                  >
                    <User className="h-4 w-4 text-slate-400" />
                    {t('header.profile')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onNavigate('settings')
                      setProfileOpen(false)
                    }}
                    className="flex min-h-[40px] w-full items-center gap-2 rounded-[8px] px-3 py-2 text-[14px] text-[#202939] hover:bg-slate-50"
                  >
                    <Settings className="h-4 w-4 text-slate-400" />
                    {t('nav.settings')}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileOpen(false)
                      signOut()
                    }}
                    className="flex min-h-[40px] w-full items-center gap-2 rounded-[8px] px-3 py-2 text-[14px] font-medium text-[#B42318] hover:bg-red-50"
                  >
                    <LogOut className="h-4 w-4" />
                    {t('header.logout')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  )
}
