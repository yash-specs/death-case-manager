import { useMemo, useState } from 'react'
import {
  Archive,
  ArrowUpDown,
  Edit3,
  Plus,
  Search,
  Trash2,
  Wand2,
} from 'lucide-react'
import type { CasePriority, CaseStatus, DeathCaseRecord } from '../../types/case'
import { useData } from '../../contexts/DataContext'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { useI18n } from '../../i18n'
import { StatusBadge } from '../ui/StatusBadge'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { EmptyState } from '../ui/FeedbackPrimitives'

export function CasesListView({
  initialStatus = 'ALL',
  initialArchived = false,
  onOpenCase,
  onStartWizard,
  onCreateBlankCase,
}: {
  initialStatus?: CaseStatus | 'ALL'
  initialArchived?: boolean
  onOpenCase: (orderNo: string) => void
  onStartWizard: () => void
  onCreateBlankCase: () => void
}) {
  const { t, formatDate } = useI18n()
  const { canEdit, canDelete } = useAuth()
  const { cases, dropdowns, archiveCaseRecord, deleteCaseRecord } = useData()
  const { addToast } = useToast()

  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<CaseStatus | 'ALL'>(initialStatus)
  const [branchFilter, setBranchFilter] = useState('ALL')
  const [workerFilter, setWorkerFilter] = useState('ALL')
  const [priorityFilter, setPriorityFilter] = useState<CasePriority | 'ALL'>('ALL')
  const [dateFrom, setDateFrom] = useState('')
  const [dateTo, setDateTo] = useState('')
  const [showArchived, setShowArchived] = useState(initialArchived)
  const [sortField, setSortField] = useState<'orderNo' | 'lastName' | 'dateOfDeath'>('orderNo')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [page, setPage] = useState(1)
  const pageSize = 10

  const [archiveTarget, setArchiveTarget] = useState<DeathCaseRecord | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<DeathCaseRecord | null>(null)

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return cases
      .filter((c) => (showArchived ? c.archived : !c.archived))
      .filter((c) => statusFilter === 'ALL' || c.status === statusFilter)
      .filter((c) => branchFilter === 'ALL' || c.branch === branchFilter)
      .filter((c) => workerFilter === 'ALL' || c.caseWorker === workerFilter)
      .filter((c) => priorityFilter === 'ALL' || c.casePriority === priorityFilter)
      .filter((c) => !dateFrom || (c.dateOfDeath && c.dateOfDeath >= dateFrom))
      .filter((c) => !dateTo || (c.dateOfDeath && c.dateOfDeath <= dateTo))
      .filter((c) => {
        if (!q) return true
        return (
          c.orderNo.toLowerCase().includes(q) ||
          c.lastName.toLowerCase().includes(q) ||
          c.firstNames.toLowerCase().includes(q) ||
          c.client.toLowerCase().includes(q)
        )
      })
      .sort((a, b) => {
        const av = a[sortField] || ''
        const bv = b[sortField] || ''
        const cmp = av.localeCompare(bv)
        return sortDir === 'asc' ? cmp : -cmp
      })
  }, [
    cases,
    showArchived,
    statusFilter,
    branchFilter,
    workerFilter,
    priorityFilter,
    dateFrom,
    dateTo,
    search,
    sortField,
    sortDir,
  ])

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, totalPages)
  const paged = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)

  const toggleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortField(field)
      setSortDir('asc')
    }
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-4 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setShowArchived(false)
                setPage(1)
              }}
              className={`min-h-[40px] rounded-[9px] px-3.5 text-[14px] font-medium ${
                !showArchived
                  ? 'bg-[#263B63] text-white'
                  : 'border border-[#E7EAF0] bg-white text-slate-600'
              }`}
            >
              Active Cases ({cases.filter((c) => !c.archived).length})
            </button>
            <button
              type="button"
              onClick={() => {
                setShowArchived(true)
                setPage(1)
              }}
              className={`min-h-[40px] rounded-[9px] px-3.5 text-[14px] font-medium ${
                showArchived
                  ? 'bg-[#263B63] text-white'
                  : 'border border-[#E7EAF0] bg-white text-slate-600'
              }`}
            >
              Archived ({cases.filter((c) => c.archived).length})
            </button>
          </div>

          {canEdit && (
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={onCreateBlankCase}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] border border-[#E7EAF0] bg-white px-3.5 text-[14px] font-medium text-[#202939] hover:bg-slate-50"
              >
                <Plus className="h-4 w-4" />
                Quick Master Form
              </button>
              <button
                type="button"
                onClick={onStartWizard}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] bg-[#263B63] px-4 text-[14px] font-semibold text-white hover:bg-[#1D2D4C]"
              >
                <Wand2 className="h-4 w-4" />
                {t('caseHeader.openWizard')}
              </button>
            </div>
          )}
        </div>

        {/* Filters */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="flex min-h-[42px] items-center gap-2 rounded-[10px] border border-[#E7EAF0] bg-[#F7F8FA] px-3 lg:col-span-2">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value)
                setPage(1)
              }}
              placeholder="Search order no., name, client..."
              className="w-full bg-transparent text-[14px] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value as CaseStatus | 'ALL')
              setPage(1)
            }}
            className="min-h-[42px] rounded-[10px] border border-[#E7EAF0] bg-white px-3 text-[14px]"
          >
            <option value="ALL">All Statuses</option>
            {dropdowns.status.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by branch"
            value={branchFilter}
            onChange={(e) => {
              setBranchFilter(e.target.value)
              setPage(1)
            }}
            className="min-h-[42px] rounded-[10px] border border-[#E7EAF0] bg-white px-3 text-[14px]"
          >
            <option value="ALL">All Branches</option>
            {dropdowns.branch.map((b) => (
              <option key={b.value} value={b.value}>
                {b.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by case worker"
            value={workerFilter}
            onChange={(e) => {
              setWorkerFilter(e.target.value)
              setPage(1)
            }}
            className="min-h-[42px] rounded-[10px] border border-[#E7EAF0] bg-white px-3 text-[14px]"
          >
            <option value="ALL">All Workers</option>
            {dropdowns.caseWorker.map((w) => (
              <option key={w.value} value={w.value}>
                {w.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by priority"
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value as CasePriority | 'ALL')
              setPage(1)
            }}
            className="min-h-[42px] rounded-[10px] border border-[#E7EAF0] bg-white px-3 text-[14px]"
          >
            <option value="ALL">All Priorities</option>
            {dropdowns.casePriority.map((p) => (
              <option key={p.value} value={p.value}>
                {p.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3 text-[14px]">
          <span className="text-slate-500">Date of death range:</span>
          <input
            type="date"
            aria-label="Date from"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="h-9 rounded-lg border border-[#E7EAF0] px-2.5 text-[14px]"
          />
          <span>to</span>
          <input
            type="date"
            aria-label="Date to"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="h-9 rounded-lg border border-[#E7EAF0] px-2.5 text-[14px]"
          />
          {(search || statusFilter !== 'ALL' || branchFilter !== 'ALL' || workerFilter !== 'ALL' || priorityFilter !== 'ALL' || dateFrom || dateTo) && (
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setStatusFilter('ALL')
                setBranchFilter('ALL')
                setWorkerFilter('ALL')
                setPriorityFilter('ALL')
                setDateFrom('')
                setDateTo('')
              }}
              className="font-medium text-[#4778C7] hover:underline"
            >
              Reset filters
            </button>
          )}
        </div>
      </div>

      {/* Results */}
      {paged.length === 0 ? (
        <EmptyState
          title="No Matching Cases Found"
          description="Try clearing or adjusting your search filters."
          actionLabel="Clear Filters"
          onAction={() => {
            setSearch('')
            setStatusFilter('ALL')
            setBranchFilter('ALL')
            setWorkerFilter('ALL')
            setPriorityFilter('ALL')
            setDateFrom('')
            setDateTo('')
          }}
        />
      ) : (
        <div className="rounded-[12px] border border-[#E7EAF0] bg-white overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left text-[14px]">
              <thead className="border-b border-[#E7EAF0] bg-[#F7F8FA] text-[13px] font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('orderNo')}
                      className="inline-flex items-center gap-1 hover:text-[#202939]"
                    >
                      Order no. <ArrowUpDown className="h-3.5 w-3.5" />
                    </button>
                  </th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('lastName')}
                      className="inline-flex items-center gap-1 hover:text-[#202939]"
                    >
                      Deceased <ArrowUpDown className="h-3.5 w-3.5" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Client</th>
                  <th className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleSort('dateOfDeath')}
                      className="inline-flex items-center gap-1 hover:text-[#202939]"
                    >
                      Date of death <ArrowUpDown className="h-3.5 w-3.5" />
                    </button>
                  </th>
                  <th className="px-4 py-3">Branch / Worker</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7EAF0]">
                {paged.map((c) => (
                  <tr key={c.orderNo} className="hover:bg-[#F7F8FA]/70">
                    <td className="px-4 py-3 font-semibold text-[#263B63]">
                      <button
                        type="button"
                        onClick={() => onOpenCase(c.orderNo)}
                        className="hover:underline"
                      >
                        {c.orderNo}
                      </button>
                      {c.isDraft && (
                        <span className="ml-2 rounded bg-amber-100 px-1.5 py-0.5 text-[12px] font-semibold text-amber-800">
                          Draft
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-[#202939]">
                      {c.lastName ? `${c.lastName}, ${c.firstNames}` : 'Draft Case'}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{c.client || '—'}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDate(c.dateOfDeath)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {c.branch} · {c.caseWorker}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={c.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onOpenCase(c.orderNo)}
                          className="inline-flex h-8 items-center gap-1 rounded-[8px] border border-[#E7EAF0] bg-white px-2.5 text-[13px] font-medium hover:bg-slate-50"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                          Open
                        </button>
                        {canEdit && !c.archived && (
                          <button
                            type="button"
                            onClick={() => setArchiveTarget(c)}
                            aria-label={`Archive ${c.orderNo}`}
                            className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-[#E7EAF0] text-slate-500 hover:bg-slate-50"
                          >
                            <Archive className="h-3.5 w-3.5" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(c)}
                            aria-label={`Delete ${c.orderNo}`}
                            className="flex h-8 w-8 items-center justify-center rounded-[8px] border border-red-200 text-[#B42318] hover:bg-red-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="divide-y divide-[#E7EAF0] md:hidden">
            {paged.map((c) => (
              <div key={c.orderNo} className="p-4 space-y-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-[15px] font-bold text-[#263B63]">
                      {c.orderNo}
                    </div>
                    <div className="text-[15px] font-semibold text-[#202939]">
                      {c.lastName ? `${c.lastName}, ${c.firstNames}` : 'Draft Case'}
                    </div>
                  </div>
                  <StatusBadge status={c.status} showLabel={false} />
                </div>
                <div className="text-[14px] text-slate-600">
                  Client: {c.client || '—'} · {formatDate(c.dateOfDeath)}
                </div>
                <div className="flex flex-wrap gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenCase(c.orderNo)}
                    className="min-h-[40px] flex-1 rounded-[9px] bg-[#263B63] px-3 text-[14px] font-semibold text-white"
                  >
                    Open Case
                  </button>
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(c)}
                      className="min-h-[40px] rounded-[9px] border border-red-200 px-3 text-[14px] font-medium text-[#B42318]"
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E7EAF0] px-4 py-3 text-[14px]">
            <span className="text-slate-500">
              Showing {(safePage - 1) * pageSize + 1}–
              {Math.min(safePage * pageSize, filtered.length)} of {filtered.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="min-h-[38px] rounded-[8px] border border-[#E7EAF0] px-3 font-medium disabled:opacity-40"
              >
                Previous
              </button>
              <span className="font-medium">
                Page {safePage} of {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="min-h-[38px] rounded-[8px] border border-[#E7EAF0] px-3 font-medium disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(archiveTarget)}
        title={`Archive Case ${archiveTarget?.orderNo}?`}
        description="Archived cases can still be viewed under the Archived tab."
        confirmLabel="Archive"
        onConfirm={() => {
          if (archiveTarget) {
            archiveCaseRecord(archiveTarget.orderNo)
            addToast({ type: 'info', title: `Case ${archiveTarget.orderNo} Archived` })
          }
          setArchiveTarget(null)
        }}
        onCancel={() => setArchiveTarget(null)}
      />

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete Case ${deleteTarget?.orderNo}?`}
        description="This permanently removes the case from local demo storage."
        confirmLabel="Delete"
        variant="danger"
        onConfirm={() => {
          if (deleteTarget) {
            deleteCaseRecord(deleteTarget.orderNo)
            addToast({ type: 'info', title: `Case ${deleteTarget.orderNo} Deleted` })
          }
          setDeleteTarget(null)
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
