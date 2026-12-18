import { useEffect, useState } from 'react'
import {
  Archive,
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  FileWarning,
  Plus,
  Receipt,
  Sparkles,
  UserPlus,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useData } from '../../contexts/DataContext'
import { useAuth } from '../../contexts/AuthContext'
import { useSettings } from '../../contexts/SettingsContext'
import { useI18n } from '../../i18n'
import { STATUS_META } from '../../data/seedCatalogs'
import { StatusBadge } from '../ui/StatusBadge'
import {
  DashboardSkeleton,
  EmptyState,
  ErrorState,
} from '../ui/FeedbackPrimitives'
import type { CaseStatus } from '../../types/case'

export function DashboardView({
  onOpenCase,
  onOpenCasesFiltered,
  onStartWizard,
  onGoToClients,
  onGoToBilling,
}: {
  onOpenCase: (orderNo: string) => void
  onOpenCasesFiltered: (filter: { status?: CaseStatus | 'ALL'; archived?: boolean }) => void
  onStartWizard: () => void
  onGoToClients: () => void
  onGoToBilling: () => void
}) {
  const { t, formatCurrency, formatDate } = useI18n()
  const { canEdit } = useAuth()
  const { settings } = useSettings()
  const { cases, invoices, calendar, reloadData } = useData()

  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState(false)

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (settings.simulateFailure) {
        setLoadError(true)
      } else {
        setLoadError(false)
      }
      setLoading(false)
    }, 180)
    return () => window.clearTimeout(timer)
  }, [settings.simulateFailure])

  if (loading) return <DashboardSkeleton />

  if (loadError) {
    return (
      <ErrorState
        title="Could Not Load Dashboard"
        description="Simulated failure mode is enabled in Settings > System preferences."
        onRetry={() => {
          setLoading(true)
          try {
            reloadData()
            setLoadError(false)
          } catch {
            setLoadError(true)
          } finally {
            setLoading(false)
          }
        }}
      />
    )
  }

  if (cases.length === 0) {
    return (
      <EmptyState
        title="No Death Cases Yet"
        description="Get started by creating your first death case registration."
        actionLabel={canEdit ? t('actions.newCase') : undefined}
        onAction={canEdit ? onStartWizard : undefined}
      />
    )
  }

  const totalCount = cases.filter((c) => !c.archived).length
  const newCount = cases.filter((c) => c.status === 'ST_NEW').length
  const activeCount = cases.filter(
    (c) =>
      !c.archived &&
      ['ST_IN_REVIEW', 'ST_PLANNED', 'ST_CONFIRMED'].includes(c.status)
  ).length
  const pendingCount = cases.filter((c) =>
    ['ST_INFO_PENDING', 'ST_DOCS_PENDING'].includes(c.status)
  ).length
  const completedCount = cases.filter((c) =>
    ['ST_COMPLETED', 'ST_CLOSED'].includes(c.status)
  ).length
  const archivedCount = cases.filter((c) => c.archived).length
  const outstandingTotal = invoices.reduce((s, i) => s + i.balanceDue, 0)

  const kpis = [
    {
      label: 'Total Active Cases',
      value: String(totalCount),
      icon: Briefcase,
      onClick: () => onOpenCasesFiltered({ status: 'ALL', archived: false }),
    },
    {
      label: 'New Intake (ST_NEW)',
      value: String(newCount),
      icon: Sparkles,
      onClick: () => onOpenCasesFiltered({ status: 'ST_NEW' }),
    },
    {
      label: 'Active Scheduled',
      value: String(activeCount),
      icon: Calendar,
      onClick: () => onOpenCasesFiltered({ status: 'ST_CONFIRMED' }),
    },
    {
      label: 'Pending Info / Docs',
      value: String(pendingCount),
      icon: FileWarning,
      onClick: () => onOpenCasesFiltered({ status: 'ST_DOCS_PENDING' }),
    },
    {
      label: 'Completed / Closed',
      value: String(completedCount),
      icon: CheckCircle2,
      onClick: () => onOpenCasesFiltered({ status: 'ST_COMPLETED' }),
    },
    {
      label: 'Archived',
      value: String(archivedCount),
      icon: Archive,
      onClick: () => onOpenCasesFiltered({ archived: true }),
    },
    {
      label: 'Outstanding Payments',
      value: formatCurrency(outstandingTotal),
      icon: Receipt,
      onClick: onGoToBilling,
    },
  ]

  const statusChartData = Object.values(STATUS_META).map((meta) => ({
    code: meta.code.replace('ST_', ''),
    count: cases.filter((c) => c.status === meta.code).length,
  }))

  const revenueData = invoices.slice(0, 6).map((inv) => ({
    caseNo: inv.caseNumber,
    gross: inv.grossTotal,
    paid: inv.paidAmount,
  }))

  const recentCases = cases.slice(0, 6)
  const recentActivity = cases
    .flatMap((c) => c.history.map((h) => ({ ...h, orderNo: c.orderNo })))
    .slice(0, 5)

  return (
    <div className="space-y-6">
      {/* Quick Actions */}
      {canEdit && (
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onStartWizard}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-[#263B63] px-4 text-[14px] font-semibold text-white hover:bg-[#1D2D4C]"
          >
            <Plus className="h-4 w-4" />
            <span>{t('actions.newCase')}</span>
          </button>
          <button
            type="button"
            onClick={onGoToClients}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[#E7EAF0] bg-white px-4 text-[14px] font-medium text-[#202939] hover:bg-slate-50"
          >
            <UserPlus className="h-4 w-4 text-[#4778C7]" />
            <span>Add / View Clients</span>
          </button>
          <button
            type="button"
            onClick={onGoToBilling}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[#E7EAF0] bg-white px-4 text-[14px] font-medium text-[#202939] hover:bg-slate-50"
          >
            <Receipt className="h-4 w-4 text-[#4778C7]" />
            <span>{t('actions.createInvoice')}</span>
          </button>
        </div>
      )}

      {/* KPI Grid (clickable) */}
      <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        {kpis.map((kpi) => {
          const Icon = kpi.icon
          return (
            <button
              key={kpi.label}
              type="button"
              onClick={kpi.onClick}
              className="rounded-[12px] border border-[#E7EAF0] bg-white p-4 text-left shadow-[0_1px_2px_rgba(16,24,40,0.04)] transition-colors hover:border-[#4778C7] hover:bg-[#F7F8FA]"
            >
              <div className="flex items-center justify-between text-[13px] font-medium text-slate-500">
                <span className="truncate">{kpi.label}</span>
                <Icon className="h-4 w-4 shrink-0 text-[#263B63]" />
              </div>
              <div className="mt-2 text-xl font-bold text-[#202939]">
                {kpi.value}
              </div>
            </button>
          )
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5">
          <h2 className="text-[16px] font-semibold text-[#202939]">
            Status Distribution
          </h2>
          <p className="text-[14px] text-slate-500">
            Live distribution across all {cases.length} stored cases
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7EAF0" />
                <XAxis dataKey="code" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="count" name="Cases" fill="#263B63" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5">
          <h2 className="text-[16px] font-semibold text-[#202939]">
            Revenue &amp; Payments Overview
          </h2>
          <p className="text-[14px] text-slate-500">
            Invoiced gross vs. paid amounts
          </p>
          <div className="mt-4 h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E7EAF0" />
                <XAxis dataKey="caseNo" tick={{ fontSize: 12, fill: '#64748B' }} />
                <YAxis tick={{ fontSize: 12, fill: '#64748B' }} />
                <Tooltip />
                <Bar dataKey="gross" name="Gross (€)" fill="#263B63" radius={[5, 5, 0, 0]} />
                <Bar dataKey="paid" name="Paid (€)" fill="#4778C7" radius={[5, 5, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom 3 Columns: Recent Cases, Upcoming Services, Activity Feed */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-[#202939]">
              Recent Cases
            </h2>
            <button
              type="button"
              onClick={() => onOpenCasesFiltered({ status: 'ALL', archived: false })}
              className="text-[14px] font-medium text-[#4778C7] hover:underline"
            >
              View all
            </button>
          </div>
          <div className="divide-y divide-[#E7EAF0]">
            {recentCases.map((c) => (
              <div key={c.orderNo} className="flex items-center justify-between gap-2 py-2.5">
                <div className="min-w-0">
                  <div className="truncate text-[14px] font-semibold text-[#263B63]">
                    {c.orderNo} · {c.lastName}, {c.firstNames}
                  </div>
                  <div className="text-[13px] text-slate-500">
                    {c.client || '—'} · {formatDate(c.dateOfDeath)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenCase(c.orderNo)}
                  aria-label={`Open case ${c.orderNo}`}
                  className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E7EAF0] hover:bg-slate-50"
                >
                  <ArrowRight className="h-4 w-4 text-[#263B63]" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5">
          <h2 className="mb-3 text-[16px] font-semibold text-[#202939]">
            Upcoming Services &amp; Transfers
          </h2>
          <div className="space-y-2.5">
            {calendar.slice(0, 4).map((ev) => (
              <button
                key={ev.id}
                type="button"
                onClick={() => ev.caseNumber && onOpenCase(ev.caseNumber)}
                className="w-full rounded-[10px] border border-[#E7EAF0] bg-[#F7F8FA] p-3 text-left hover:bg-[#EEF3FA]"
              >
                <div className="text-[14px] font-semibold text-[#202939]">
                  {ev.title}
                </div>
                <div className="mt-0.5 text-[13px] text-slate-500">
                  {formatDate(ev.date)} · {ev.startTime}–{ev.endTime} · {ev.location}
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5">
          <h2 className="mb-3 text-[16px] font-semibold text-[#202939]">
            Activity Feed
          </h2>
          <div className="space-y-3">
            {recentActivity.map((act) => (
              <div key={act.id} className="flex items-start gap-2.5 text-[14px]">
                <Clock className="mt-0.5 h-4 w-4 shrink-0 text-[#4778C7]" />
                <div className="min-w-0">
                  <div className="font-medium text-[#202939]">
                    {act.orderNo}: {act.action}
                  </div>
                  <div className="text-[13px] text-slate-500">
                    {act.actor} · {act.timestamp}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Status Legend */}
      <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-4">
        <div className="mb-2 text-[13px] font-semibold uppercase tracking-wider text-slate-500">
          Lifecycle Status Reference
        </div>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(STATUS_META) as CaseStatus[]).map((st) => (
            <StatusBadge key={st} status={st} />
          ))}
        </div>
      </div>
    </div>
  )
}
