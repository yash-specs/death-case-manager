import {
  BarChart3,
  Briefcase,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FileText,
  FolderOpen,
  HelpCircle,
  LayoutDashboard,
  Package,
  Receipt,
  Settings,
  Truck,
  Users,
  X,
} from 'lucide-react'
import { useI18n } from '../../i18n'
import { useAuth } from '../../contexts/AuthContext'
import { useSettings } from '../../contexts/SettingsContext'

export type AppRouteSection =
  | 'dashboard'
  | 'cases'
  | 'wizard'
  | 'clients'
  | 'services'
  | 'billing'
  | 'documents'
  | 'staff-vehicles'
  | 'calendar'
  | 'reports'
  | 'settings'
  | 'help'

interface SidebarProps {
  activeSection: AppRouteSection
  onNavigate: (section: AppRouteSection) => void
  collapsed: boolean
  onToggleCollapse: () => void
  mobileOpen: boolean
  onCloseMobile: () => void
  caseCount: number
}

export function Sidebar({
  activeSection,
  onNavigate,
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  caseCount,
}: SidebarProps) {
  const { t } = useI18n()
  const { user } = useAuth()
  const { settings } = useSettings()

  const navItems: Array<{
    id: AppRouteSection
    label: string
    icon: typeof LayoutDashboard
    essential?: boolean
  }> = [
    { id: 'dashboard', label: t('nav.dashboard'), icon: LayoutDashboard, essential: true },
    { id: 'cases', label: t('nav.cases'), icon: Briefcase, essential: true },
    { id: 'clients', label: t('nav.clients'), icon: Users, essential: true },
    { id: 'services', label: t('nav.services'), icon: Package },
    { id: 'billing', label: t('nav.billing'), icon: Receipt, essential: true },
    { id: 'documents', label: t('nav.documents'), icon: FolderOpen },
    { id: 'reports', label: t('nav.reports'), icon: BarChart3 },
    { id: 'staff-vehicles', label: t('nav.staffVehicles'), icon: Truck },
    { id: 'calendar', label: t('nav.calendar'), icon: CalendarDays },
    { id: 'settings', label: t('nav.settings'), icon: Settings, essential: true },
    { id: 'help', label: t('nav.help'), icon: HelpCircle, essential: true },
  ]

  const visibleItems = settings.simplifiedMode
    ? navItems.filter((i) => i.essential)
    : navItems

  const handleNavClick = (section: AppRouteSection) => {
    onNavigate(section)
    onCloseMobile()
  }

  const sidebarContent = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && collapsed

    return (
      <div className="flex h-full flex-col border-r border-[#E7EAF0] bg-white">
        <div
          className={`flex h-16 shrink-0 items-center border-b border-[#E7EAF0] px-4 ${
            isCompact ? 'justify-center' : 'justify-between'
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[10px] bg-[#263B63] text-white shadow-sm">
              <FileText className="h-4.5 w-4.5" />
            </div>
            {!isCompact && (
              <div className="min-w-0">
                <div className="truncate text-[14px] font-semibold tracking-tight text-[#202939]">
                  {t('app.name')}
                </div>
                <div className="truncate text-[13px] text-slate-500">
                  {t('app.subtitle')}
                </div>
              </div>
            )}
          </div>

          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-[#202939]"
            >
              <X className="h-5 w-5" />
            </button>
          ) : (
            !isCompact && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                title="Collapse sidebar"
                className="hidden h-8 w-8 items-center justify-center rounded-lg border border-[#E7EAF0] text-slate-500 hover:bg-slate-50 hover:text-[#202939] lg:flex"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
            )
          )}
        </div>

        <nav
          aria-label="Primary Navigation"
          className="flex-1 space-y-1 overflow-y-auto px-3 py-3"
        >
          {visibleItems.map((item) => {
            const Icon = item.icon
            const isActive =
              activeSection === item.id ||
              (item.id === 'cases' && activeSection === 'wizard')

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                title={isCompact ? item.label : undefined}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative flex min-h-[44px] w-full items-center gap-3 rounded-[10px] px-3 py-2 text-[14px] font-medium transition-colors ${
                  isCompact ? 'justify-center px-0' : ''
                } ${
                  isActive
                    ? 'bg-[#EEF3FA] text-[#263B63]'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-[#202939]'
                }`}
              >
                {isActive && (
                  <span
                    className="absolute bottom-2 left-0 top-2 w-1 rounded-r bg-[#263B63]"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={`h-4.5 w-4.5 shrink-0 ${
                    isActive
                      ? 'text-[#263B63]'
                      : 'text-slate-400 group-hover:text-slate-600'
                  }`}
                />
                {!isCompact && (
                  <>
                    <span className="min-w-0 flex-1 truncate text-left">
                      {item.label}
                    </span>
                    {item.id === 'cases' && (
                      <span
                        className={`rounded-[6px] px-1.5 py-0.5 text-[13px] font-semibold ${
                          isActive
                            ? 'bg-[#263B63] text-white'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {caseCount}
                      </span>
                    )}
                  </>
                )}
              </button>
            )
          })}
        </nav>

        {isCompact && (
          <div className="hidden justify-center border-t border-[#E7EAF0] py-2.5 lg:flex">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              title="Expand sidebar"
              className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#E7EAF0] text-slate-500 hover:bg-slate-50 hover:text-[#202939]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}

        <div className="border-t border-[#E7EAF0] p-3">
          <div
            className={`flex items-center gap-3 rounded-[10px] bg-[#F7F8FA] p-2.5 ${
              isCompact ? 'justify-center p-2' : ''
            }`}
          >
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] bg-[#263B63] text-[13px] font-semibold text-white">
              {user?.code ?? 'SBK'}
            </div>
            {!isCompact && (
              <div className="min-w-0 flex-1">
                <div className="truncate text-[14px] font-semibold text-[#202939]">
                  {user?.name ?? 'Sabine Becker'}
                </div>
                <div className="truncate text-[13px] text-slate-500">
                  {user?.role === 'viewer' ? 'Read-Only Viewer' : user?.branch ?? '01 - Head office'}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    )
  }

  return (
    <>
      <aside
        className={`no-print hidden shrink-0 transition-all duration-200 lg:block ${
          collapsed ? 'w-[76px]' : 'w-[260px]'
        }`}
      >
        <div className="sticky top-0 h-screen">{sidebarContent(false)}</div>
      </aside>

      {mobileOpen && (
        <div className="no-print fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 h-full w-72 max-w-[85vw] shadow-xl">
            {sidebarContent(true)}
          </aside>
        </div>
      )}
    </>
  )
}
