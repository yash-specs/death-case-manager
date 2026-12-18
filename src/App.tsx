import { useEffect, useState } from 'react'
import {
  BrowserRouter,
  Navigate,
  Route,
  Routes,
  useNavigate,
  useParams,
} from 'react-router-dom'
import type { CaseStatus } from './types/case'
import { createEmptyCaseValues } from './data/seedCases'
import { SettingsProvider, useSettings } from './contexts/SettingsContext'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { ToastProvider } from './contexts/ToastContext'
import { DataProvider, useData } from './contexts/DataContext'
import { I18nProvider, useI18n } from './i18n'
import { ErrorBoundary } from './components/ui/FeedbackPrimitives'
import {
  LoginScreen,
  SplashScreen,
  SystemStatusScreen,
} from './components/auth/AuthAndSystemScreens'
import { Sidebar, type AppRouteSection } from './components/layout/Sidebar'
import { TopHeader } from './components/layout/TopHeader'
import { CaseWorkspace } from './components/case/CaseWorkspace'
import { RegistrationWizard } from './components/wizard/RegistrationWizard'
import { DashboardView } from './components/views/DashboardView'
import { CasesListView } from './components/views/CasesListView'
import {
  BillingCenterView,
  ClientsView,
  DocumentsCenterView,
  ServicesCatalogView,
} from './components/views/ClientsServicesBillingDocsViews'
import {
  CalendarView,
  HelpCenterView,
  ReportsView,
  SettingsView,
  StaffAndVehiclesView,
} from './components/views/StaffCalendarReportsSettingsHelpViews'

function I18nShell({ children }: { children: React.ReactNode }) {
  const { settings } = useSettings()
  return <I18nProvider language={settings.language}>{children}</I18nProvider>
}

function CaseRouteWrapper({
  onOpenWizard,
  onBackToList,
}: {
  onOpenWizard: () => void
  onBackToList: () => void
}) {
  const { orderNo } = useParams<{ orderNo: string }>()
  const navigate = useNavigate()
  const { cases } = useData()

  const found = cases.find((c) => c.orderNo === orderNo)
  if (!found) {
    return (
      <SystemStatusScreen
        kind="404"
        onPrimaryAction={() => navigate('/cases')}
      />
    )
  }

  return (
    <CaseWorkspace
      key={found.orderNo}
      selectedOrderNo={found.orderNo}
      onSelectOrderNo={(nextOrder) => navigate(`/cases/${nextOrder}`)}
      onOpenWizard={onOpenWizard}
      onBackToList={onBackToList}
    />
  )
}

function AuthenticatedApp() {
  const navigate = useNavigate()
  const { t } = useI18n()
  const { user, canEdit, expireSession } = useAuth()
  const { cases, createCaseRecord } = useData()
  const { settings } = useSettings()

  const [splashDone, setSplashDone] = useState(false)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [isOnline, setIsOnline] = useState(() => navigator.onLine)
  const [caseFilterPreset, setCaseFilterPreset] = useState<{
    status: CaseStatus | 'ALL'
    archived: boolean
  }>({ status: 'ALL', archived: false })

  useEffect(() => {
    const onOffline = () => setIsOnline(false)
    const onOnline = () => setIsOnline(true)
    window.addEventListener('offline', onOffline)
    window.addEventListener('online', onOnline)
    return () => {
      window.removeEventListener('offline', onOffline)
      window.removeEventListener('online', onOnline)
    }
  }, [])

  if (!splashDone) {
    return <SplashScreen onComplete={() => setSplashDone(true)} />
  }

  if (!user) {
    return <LoginScreen onSuccess={() => navigate('/dashboard')} />
  }

  const routeMap: Record<AppRouteSection, string> = {
    dashboard: '/dashboard',
    cases: '/cases',
    wizard: '/cases/new',
    clients: '/clients',
    services: '/services',
    billing: '/billing',
    documents: '/documents',
    'staff-vehicles': '/staff-vehicles',
    calendar: '/calendar',
    reports: '/reports',
    settings: '/settings',
    help: '/help',
  }

  const path = window.location.pathname
  const currentSection: AppRouteSection = path.startsWith('/cases/new')
    ? 'wizard'
    : path.startsWith('/cases')
      ? 'cases'
      : path.startsWith('/clients')
        ? 'clients'
        : path.startsWith('/services')
          ? 'services'
          : path.startsWith('/billing')
            ? 'billing'
            : path.startsWith('/documents')
              ? 'documents'
              : path.startsWith('/staff-vehicles')
                ? 'staff-vehicles'
                : path.startsWith('/calendar')
                  ? 'calendar'
                  : path.startsWith('/reports')
                    ? 'reports'
                    : path.startsWith('/settings')
                      ? 'settings'
                      : path.startsWith('/help')
                        ? 'help'
                        : 'dashboard'

  const sectionTitleMap: Record<AppRouteSection, string> = {
    dashboard: t('nav.dashboard'),
    cases: t('nav.cases'),
    wizard: t('nav.newWizard'),
    clients: t('nav.clients'),
    services: t('nav.services'),
    billing: t('nav.billing'),
    documents: t('nav.documents'),
    'staff-vehicles': t('nav.staffVehicles'),
    calendar: t('nav.calendar'),
    reports: t('nav.reports'),
    settings: t('nav.settings'),
    help: t('nav.help'),
  }

  const handleCreateBlankCase = () => {
    if (!canEdit) {
      navigate('/403')
      return
    }
    const blank = createEmptyCaseValues(
      '',
      settings.defaultBranch,
      user.code
    )
    const created = createCaseRecord(blank, { isDraft: true })
    navigate(`/cases/${created.orderNo}`)
  }

  return (
    <div className="flex min-h-screen bg-[#F7F8FA] text-[#202939]">
      <a href="#main-content" className="skip-link">
        {t('app.skipToContent')}
      </a>

      <Sidebar
        activeSection={currentSection}
        onNavigate={(sec) => {
          if (sec === 'cases') {
            setCaseFilterPreset({ status: 'ALL', archived: false })
          }
          navigate(routeMap[sec])
        }}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((p) => !p)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        caseCount={cases.filter((c) => !c.archived).length}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader
          breadcrumbs={[t('app.name'), sectionTitleMap[currentSection]]}
          pageTitle={sectionTitleMap[currentSection]}
          onOpenCase={(orderNo) => navigate(`/cases/${orderNo}`)}
          onStartWizard={() => navigate(canEdit ? '/cases/new' : '/403')}
          onNavigate={(sec) => navigate(routeMap[sec])}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
        />

        {!isOnline && (
          <div className="bg-amber-100 px-4 py-2 text-center text-[14px] font-medium text-amber-950">
            {t('auth.offlineTitle')} — {t('auth.offlineDesc')}
          </div>
        )}

        <main id="main-content" className="flex-1 px-4 py-5 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1440px]">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route
                path="/dashboard"
                element={
                  <DashboardView
                    onOpenCase={(orderNo) => navigate(`/cases/${orderNo}`)}
                    onOpenCasesFiltered={(f) => {
                      setCaseFilterPreset({
                        status: f.status ?? 'ALL',
                        archived: f.archived ?? false,
                      })
                      navigate('/cases')
                    }}
                    onStartWizard={() => navigate(canEdit ? '/cases/new' : '/403')}
                    onGoToClients={() => navigate('/clients')}
                    onGoToBilling={() => navigate('/billing')}
                  />
                }
              />
              <Route
                path="/cases"
                element={
                  <CasesListView
                    key={`${caseFilterPreset.status}-${caseFilterPreset.archived}`}
                    initialStatus={caseFilterPreset.status}
                    initialArchived={caseFilterPreset.archived}
                    onOpenCase={(orderNo) => navigate(`/cases/${orderNo}`)}
                    onStartWizard={() => navigate(canEdit ? '/cases/new' : '/403')}
                    onCreateBlankCase={handleCreateBlankCase}
                  />
                }
              />
              <Route
                path="/cases/new"
                element={
                  canEdit ? (
                    <RegistrationWizard
                      onViewCase={(orderNo) => navigate(`/cases/${orderNo}`)}
                      onReturnDashboard={() => navigate('/dashboard')}
                    />
                  ) : (
                    <SystemStatusScreen
                      kind="403"
                      onPrimaryAction={() => navigate('/dashboard')}
                    />
                  )
                }
              />
              <Route
                path="/cases/:orderNo"
                element={
                  <CaseRouteWrapper
                    onOpenWizard={() => navigate(canEdit ? '/cases/new' : '/403')}
                    onBackToList={() => navigate('/cases')}
                  />
                }
              />
              <Route
                path="/clients"
                element={
                  <ClientsView
                    onOpenCase={(orderNo) => navigate(`/cases/${orderNo}`)}
                  />
                }
              />
              <Route path="/services" element={<ServicesCatalogView />} />
              <Route
                path="/billing"
                element={
                  <BillingCenterView
                    onOpenCase={(orderNo) => navigate(`/cases/${orderNo}`)}
                  />
                }
              />
              <Route
                path="/documents"
                element={
                  <DocumentsCenterView
                    onOpenCase={(orderNo) => navigate(`/cases/${orderNo}`)}
                  />
                }
              />
              <Route path="/staff-vehicles" element={<StaffAndVehiclesView />} />
              <Route
                path="/calendar"
                element={
                  <CalendarView
                    onOpenCase={(orderNo) => navigate(`/cases/${orderNo}`)}
                  />
                }
              />
              <Route path="/reports" element={<ReportsView />} />
              <Route
                path="/settings"
                element={
                  <SettingsView
                    onSimulateSessionExpired={expireSession}
                    onTriggerSystemErrorScreen={() => navigate('/500')}
                  />
                }
              />
              <Route path="/help" element={<HelpCenterView />} />
              <Route
                path="/403"
                element={
                  <SystemStatusScreen
                    kind="403"
                    onPrimaryAction={() => navigate('/dashboard')}
                  />
                }
              />
              <Route
                path="/500"
                element={
                  <SystemStatusScreen
                    kind="500"
                    onPrimaryAction={() => navigate('/dashboard')}
                  />
                }
              />
              <Route
                path="*"
                element={
                  <SystemStatusScreen
                    kind="404"
                    onPrimaryAction={() => navigate('/dashboard')}
                  />
                }
              />
            </Routes>
          </div>
        </main>
      </div>
    </div>
  )
}

export function App() {
  return (
    <ErrorBoundary>
      <SettingsProvider>
        <AuthProvider>
          <I18nShell>
            <ToastProvider>
              <DataProvider>
                <BrowserRouter>
                  <AuthenticatedApp />
                </BrowserRouter>
              </DataProvider>
            </ToastProvider>
          </I18nShell>
        </AuthProvider>
      </SettingsProvider>
    </ErrorBoundary>
  )
}

export default App
