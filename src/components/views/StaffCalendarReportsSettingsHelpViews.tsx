import { useState } from 'react'
import {
  AlertTriangle,
  CalendarDays,
  Download,
  HelpCircle,
  Plus,
  Printer,
  RefreshCw,
  Search,
  Send,
  Truck,
  Users,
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
import type { DropdownKey, FontSizeMode, LanguageCode } from '../../types/case'
import { useData } from '../../contexts/DataContext'
import { useAuth } from '../../contexts/AuthContext'
import { useSettings } from '../../contexts/SettingsContext'
import { useToast } from '../../contexts/ToastContext'
import { useI18n } from '../../i18n'
import { storageService } from '../../services/storageService'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Field } from '../ui/Field'
import { Modal } from '../ui/FeedbackPrimitives'
import { TextArea, TextInput } from '../ui/TextInput'

/* ======================== STAFF & VEHICLES VIEW ========================= */
export function StaffAndVehiclesView() {
  const { staff, vehicles, cases } = useData()

  const openTasks = cases.flatMap((c) =>
    c.tasks
      .filter((t) => !t.completed)
      .map((t) => ({ ...t, orderNo: c.orderNo }))
  )

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5">
          <div className="mb-4 flex items-center gap-2">
            <Users className="h-5 w-5 text-[#263B63]" />
            <h2 className="text-[16px] font-semibold text-[#202939]">
              Staff &amp; Drivers ({staff.length})
            </h2>
          </div>
          <div className="divide-y divide-[#E7EAF0]">
            {staff.map((st) => (
              <div
                key={st.code}
                className="flex items-center justify-between gap-3 py-3 text-[14px]"
              >
                <div>
                  <div className="font-semibold text-[#202939]">
                    {st.name} ({st.code})
                  </div>
                  <div className="text-[13px] text-slate-500">
                    {st.role} · {st.branch} · {st.phone}
                  </div>
                </div>
                <span className="rounded-[7px] border border-[#E7EAF0] bg-[#F7F8FA] px-2.5 py-1 text-[13px] font-semibold">
                  {st.availability}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5">
          <div className="mb-4 flex items-center gap-2">
            <Truck className="h-5 w-5 text-[#263B63]" />
            <h2 className="text-[16px] font-semibold text-[#202939]">
              Fleet &amp; Transfer Vehicles ({vehicles.length})
            </h2>
          </div>
          <div className="divide-y divide-[#E7EAF0]">
            {vehicles.map((v) => (
              <div
                key={v.plate}
                className="flex items-center justify-between gap-3 py-3 text-[14px]"
              >
                <div>
                  <div className="font-semibold text-[#263B63]">
                    {v.plate} — {v.model}
                  </div>
                  <div className="text-[13px] text-slate-500">
                    {v.type} · {v.branch}
                    {v.assignedCase ? ` · Case ${v.assignedCase}` : ''}
                  </div>
                </div>
                <span
                  className={`rounded-[7px] border px-2.5 py-1 text-[13px] font-semibold ${
                    v.status === 'Available'
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                      : 'border-amber-200 bg-amber-50 text-amber-800'
                  }`}
                >
                  {v.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5">
        <h2 className="mb-3 text-[16px] font-semibold text-[#202939]">
          Active Assigned Tasks ({openTasks.length})
        </h2>
        <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
          {openTasks.slice(0, 8).map((tk) => (
            <div
              key={tk.id}
              className="flex items-center justify-between rounded-[9px] border border-[#E7EAF0] bg-[#F7F8FA] px-3.5 py-2.5 text-[14px]"
            >
              <div>
                <div className="font-medium text-[#202939]">{tk.title}</div>
                <div className="text-[13px] text-slate-500">
                  Case {tk.orderNo} · Owner: {tk.assignedTo}
                </div>
              </div>
              <span className="text-[13px] text-slate-500">{tk.dueDate}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ============================ CALENDAR VIEW ============================= */
export function CalendarView({
  onOpenCase,
}: {
  onOpenCase: (orderNo: string) => void
}) {
  const { canEdit } = useAuth()
  const { calendar, cases, addCalendarEvent } = useData()
  const { formatDate } = useI18n()
  const { addToast } = useToast()

  const [viewMode, setViewMode] = useState<'month' | 'week'>('month')
  const [modalOpen, setModalOpen] = useState(false)
  const [title, setTitle] = useState('')
  const [type, setType] = useState<'Funeral' | 'Transfer' | 'Appointment'>('Funeral')
  const [date, setDate] = useState('2026-12-20')
  const [startTime, setStartTime] = useState('10:00')
  const [endTime, setEndTime] = useState('11:00')
  const [vehicle, setVehicle] = useState('S-BK 112')
  const [caseNumber, setCaseNumber] = useState(cases[0]?.orderNo ?? '')

  const hasConflict = calendar.some(
    (ev) => ev.date === date && ev.vehicle === vehicle && ev.startTime === startTime
  )

  const handleAdd = () => {
    if (!title.trim()) return
    addCalendarEvent({
      id: `ev-${Date.now()}`,
      title: title.trim(),
      type,
      date,
      startTime,
      endTime,
      caseNumber: caseNumber || undefined,
      vehicle,
      location: '01 - Head office / Chapel',
    })
    setModalOpen(false)
    setTitle('')
    addToast({ type: 'success', title: 'Calendar Event Scheduled' })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#E7EAF0] bg-white p-4">
        <div className="flex items-center gap-2">
          <CalendarDays className="h-5 w-5 text-[#263B63]" />
          <div className="flex rounded-[9px] border border-[#E7EAF0] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode('month')}
              className={`rounded-[7px] px-3 py-1.5 text-[14px] font-medium ${
                viewMode === 'month' ? 'bg-[#263B63] text-white' : 'text-slate-600'
              }`}
            >
              Month View
            </button>
            <button
              type="button"
              onClick={() => setViewMode('week')}
              className={`rounded-[7px] px-3 py-1.5 text-[14px] font-medium ${
                viewMode === 'week' ? 'bg-[#263B63] text-white' : 'text-slate-600'
              }`}
            >
              Week View
            </button>
          </div>
        </div>

        {canEdit && (
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[10px] bg-[#263B63] px-4 text-[14px] font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            Add Event
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {calendar
          .filter((ev) =>
            viewMode === 'week' ? ev.date >= '2026-12-18' && ev.date <= '2026-12-25' : true
          )
          .map((ev) => (
            <button
              key={ev.id}
              type="button"
              onClick={() => ev.caseNumber && onOpenCase(ev.caseNumber)}
              className="rounded-[12px] border border-[#E7EAF0] bg-white p-4 text-left hover:border-[#4778C7]"
            >
              <div className="flex items-center justify-between text-[13px] font-semibold text-[#4778C7]">
                <span>{ev.type}</span>
                <span>{formatDate(ev.date)}</span>
              </div>
              <div className="mt-1 text-[15px] font-semibold text-[#202939]">
                {ev.title}
              </div>
              <div className="mt-1 text-[14px] text-slate-600">
                {ev.startTime}–{ev.endTime} · {ev.location}
              </div>
              {(ev.vehicle || ev.driver) && (
                <div className="mt-1 text-[13px] text-slate-500">
                  {ev.vehicle} {ev.driver ? `· ${ev.driver}` : ''}
                </div>
              )}
            </button>
          ))}
      </div>

      <Modal
        open={modalOpen}
        title="Schedule Funeral / Transfer Event"
        onClose={() => setModalOpen(false)}
      >
        <div className="space-y-4">
          {hasConflict && (
            <div className="flex items-center gap-2 rounded-[9px] border border-amber-300 bg-amber-50 p-3 text-[14px] text-amber-950">
              <AlertTriangle className="h-4 w-4 text-amber-700" />
              <span>Conflict warning: {vehicle} is already booked at {startTime} on {date}.</span>
            </div>
          )}
          <Field label="Event Title" required>
            <TextInput value={title} onChange={(e) => setTitle(e.target.value)} />
          </Field>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Type">
              <select
                value={type}
                onChange={(e) => setType(e.target.value as typeof type)}
                className="min-h-[44px] w-full rounded-[10px] border border-[#E7EAF0] px-3 text-[14px]"
              >
                <option value="Funeral">Funeral</option>
                <option value="Transfer">Transfer</option>
                <option value="Appointment">Appointment</option>
              </select>
            </Field>
            <Field label="Linked Case">
              <select
                value={caseNumber}
                onChange={(e) => setCaseNumber(e.target.value)}
                className="min-h-[44px] w-full rounded-[10px] border border-[#E7EAF0] px-3 text-[14px]"
              >
                {cases.map((c) => (
                  <option key={c.orderNo} value={c.orderNo}>
                    {c.orderNo} — {c.lastName}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Date">
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="min-h-[44px] w-full rounded-[10px] border border-[#E7EAF0] px-3 text-[14px]"
              />
            </Field>
            <Field label="Vehicle">
              <input
                type="text"
                value={vehicle}
                onChange={(e) => setVehicle(e.target.value)}
                className="min-h-[44px] w-full rounded-[10px] border border-[#E7EAF0] px-3 text-[14px]"
              />
            </Field>
            <Field label="Start Time">
              <input
                type="time"
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="min-h-[44px] w-full rounded-[10px] border border-[#E7EAF0] px-3 text-[14px]"
              />
            </Field>
            <Field label="End Time">
              <input
                type="time"
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="min-h-[44px] w-full rounded-[10px] border border-[#E7EAF0] px-3 text-[14px]"
              />
            </Field>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-[44px] rounded-[10px] border border-[#E7EAF0] px-4 text-[14px]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleAdd}
              className="min-h-[44px] rounded-[10px] bg-[#263B63] px-5 text-[14px] font-semibold text-white"
            >
              Save Event
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

/* ============================= REPORTS VIEW ============================= */
export function ReportsView() {
  const { cases, invoices } = useData()
  const { formatCurrency } = useI18n()
  const { addToast } = useToast()

  const totalGross = invoices.reduce((s, i) => s + i.grossTotal, 0)
  const totalPaid = invoices.reduce((s, i) => s + i.paidAmount, 0)
  const totalOutstanding = invoices.reduce((s, i) => s + i.balanceDue, 0)

  const byBranch = ['01 - Head office', '02 - North', '03 - South'].map((b) => ({
    branch: b,
    cases: cases.filter((c) => c.branch === b).length,
  }))

  const exportCsv = () => {
    const headers = ['OrderNo', 'Deceased', 'Client', 'Branch', 'Status', 'DateOfDeath', 'FuneralType']
    const rows = cases.map((c) => [
      c.orderNo,
      `${c.lastName} ${c.firstNames}`,
      c.client,
      c.branch,
      c.status,
      c.dateOfDeath,
      c.funeralType,
    ])
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(','))
      .join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `death_cases_report_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    addToast({ type: 'success', title: 'CSV Export Downloaded' })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#E7EAF0] bg-white p-4">
        <div className="text-[16px] font-semibold text-[#202939]">
          Operational &amp; Financial Reports
        </div>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={exportCsv}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[10px] bg-[#263B63] px-4 text-[14px] font-semibold text-white"
          >
            <Download className="h-4 w-4" />
            Export CSV
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[10px] border border-[#E7EAF0] px-4 text-[14px] font-medium"
          >
            <Printer className="h-4 w-4" />
            Print
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5">
          <div className="text-[14px] text-slate-500">Total Invoiced Gross</div>
          <div className="mt-1 text-2xl font-bold text-[#202939]">
            {formatCurrency(totalGross)}
          </div>
        </div>
        <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5">
          <div className="text-[14px] text-slate-500">Collected Payments</div>
          <div className="mt-1 text-2xl font-bold text-emerald-700">
            {formatCurrency(totalPaid)}
          </div>
        </div>
        <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5">
          <div className="text-[14px] text-slate-500">Outstanding Receivables</div>
          <div className="mt-1 text-2xl font-bold text-[#263B63]">
            {formatCurrency(totalOutstanding)}
          </div>
        </div>
      </div>

      <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5">
        <h3 className="mb-4 text-[16px] font-semibold text-[#202939]">
          Cases by Branch
        </h3>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={byBranch}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E7EAF0" />
              <XAxis dataKey="branch" tick={{ fontSize: 12, fill: '#64748B' }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748B' }} />
              <Tooltip />
              <Bar dataKey="cases" name="Cases" fill="#263B63" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

/* ============================ SETTINGS VIEW ============================= */
export function SettingsView({
  onSimulateSessionExpired,
  onTriggerSystemErrorScreen,
}: {
  onSimulateSessionExpired: () => void
  onTriggerSystemErrorScreen: () => void
}) {
  const { user, isAdmin } = useAuth()
  const { settings, updateSettings } = useSettings()
  const { dropdowns, updateDropdownConfig, resetAllDemoData } = useData()
  const { addToast } = useToast()
  const { t } = useI18n()

  const [selectedDropdownKey, setSelectedDropdownKey] =
    useState<DropdownKey>('graveType')
  const [newOptLabel, setNewOptLabel] = useState('')
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false)

  const currentOpts = dropdowns[selectedDropdownKey] ?? []

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* Language & Accessibility */}
        <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5 space-y-4">
          <h2 className="text-[16px] font-semibold text-[#202939]">
            Language &amp; Accessibility
          </h2>
          <Field label={t('header.language')}>
            <select
              value={settings.language}
              onChange={(e) =>
                updateSettings({ language: e.target.value as LanguageCode })
              }
              className="min-h-[44px] w-full rounded-[10px] border border-[#E7EAF0] px-3 text-[14px]"
            >
              <option value="en">English</option>
              <option value="hi">हिन्दी (Hindi)</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
            </select>
          </Field>

          <Field label={t('a11y.fontSize')}>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(['small', 'standard', 'large', 'xlarge'] as FontSizeMode[]).map(
                (sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => updateSettings({ fontSize: sz })}
                    className={`min-h-[40px] rounded-[9px] border px-2 text-[14px] font-medium ${
                      settings.fontSize === sz
                        ? 'border-[#263B63] bg-[#263B63] text-white'
                        : 'border-[#E7EAF0] bg-[#F7F8FA]'
                    }`}
                  >
                    {t(`a11y.${sz}`)}
                  </button>
                )
              )}
            </div>
          </Field>

          <div className="space-y-2.5 text-[14px]">
            <label className="flex min-h-[40px] items-center justify-between">
              <span>{t('a11y.highContrast')}</span>
              <input
                type="checkbox"
                checked={settings.highContrast}
                onChange={(e) => updateSettings({ highContrast: e.target.checked })}
              />
            </label>
            <label className="flex min-h-[40px] items-center justify-between">
              <span>{t('a11y.simplifiedMode')}</span>
              <input
                type="checkbox"
                checked={settings.simplifiedMode}
                onChange={(e) => updateSettings({ simplifiedMode: e.target.checked })}
              />
            </label>
            <label className="flex min-h-[40px] items-center justify-between">
              <span>{t('a11y.reducedMotion')}</span>
              <input
                type="checkbox"
                checked={settings.reducedMotion}
                onChange={(e) => updateSettings({ reducedMotion: e.target.checked })}
              />
            </label>
          </div>
        </div>

        {/* System Preferences & Demo Simulation */}
        <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5 space-y-4">
          <h2 className="text-[16px] font-semibold text-[#202939]">
            System Preferences &amp; Persistence ({t('app.localDemoNotice')})
          </h2>
          <p className="text-[14px] text-slate-600">
            Signed in as <strong>{user?.name}</strong> (Role: <strong>{user?.role}</strong>).
            Storage uses browser <code>localStorage</code>.
          </p>

          <div className="space-y-2.5 text-[14px]">
            <label className="flex min-h-[40px] items-center justify-between">
              <span>Auto-save drafts every 30s</span>
              <input
                type="checkbox"
                checked={settings.autoSaveDrafts}
                onChange={(e) =>
                  updateSettings({ autoSaveDrafts: e.target.checked })
                }
              />
            </label>
            <label className="flex min-h-[40px] items-center justify-between">
              <span>Email notifications (Mock)</span>
              <input
                type="checkbox"
                checked={settings.emailNotifications}
                onChange={(e) =>
                  updateSettings({ emailNotifications: e.target.checked })
                }
              />
            </label>
            <label className="flex min-h-[40px] items-center justify-between rounded-[9px] border border-amber-200 bg-amber-50 px-3 py-2 font-medium text-amber-950">
              <span>Simulate Failure (Demo QA Error Mode)</span>
              <input
                type="checkbox"
                checked={settings.simulateFailure}
                onChange={(e) =>
                  updateSettings({ simulateFailure: e.target.checked })
                }
              />
            </label>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={() => {
                const json = storageService.exportAllJson()
                const blob = new Blob([json], { type: 'application/json' })
                const url = URL.createObjectURL(blob)
                const a = document.createElement('a')
                a.href = url
                a.download = 'death_case_manager_backup.json'
                a.click()
                URL.revokeObjectURL(url)
                addToast({ type: 'success', title: 'All Demo Data Exported (JSON)' })
              }}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] border border-[#E7EAF0] px-3.5 text-[14px] font-medium"
            >
              <Download className="h-4 w-4" />
              Export All Data
            </button>
            <button
              type="button"
              onClick={() => setResetConfirmOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] border border-red-200 bg-red-50 px-3.5 text-[14px] font-medium text-[#B42318]"
            >
              <RefreshCw className="h-4 w-4" />
              Reset Demo Data
            </button>
            <button
              type="button"
              onClick={onSimulateSessionExpired}
              className="min-h-[40px] rounded-[9px] border border-[#E7EAF0] px-3 text-[13px]"
            >
              Test Session Expired
            </button>
            <button
              type="button"
              onClick={onTriggerSystemErrorScreen}
              className="min-h-[40px] rounded-[9px] border border-[#E7EAF0] px-3 text-[13px]"
            >
              Test 500 Screen
            </button>
          </div>
        </div>
      </div>

      {/* Dropdown Configuration */}
      <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[16px] font-semibold text-[#202939]">
              Dropdown Configuration
            </h2>
            <p className="text-[14px] text-slate-500">
              {isAdmin
                ? 'Add, disable, or reorder options for every form dropdown'
                : 'View dropdown lists (Admin role required to modify)'}
            </p>
          </div>
          <select
            aria-label="Choose dropdown to configure"
            value={selectedDropdownKey}
            onChange={(e) => setSelectedDropdownKey(e.target.value as DropdownKey)}
            className="min-h-[42px] rounded-[10px] border border-[#E7EAF0] px-3 text-[14px]"
          >
            {Object.keys(dropdowns).map((k) => (
              <option key={k} value={k}>
                {k}
              </option>
            ))}
          </select>
        </div>

        {isAdmin && (
          <div className="flex gap-2">
            <input
              type="text"
              value={newOptLabel}
              onChange={(e) => setNewOptLabel(e.target.value)}
              placeholder={`Add new option to ${selectedDropdownKey}...`}
              className="h-11 flex-1 rounded-[10px] border border-[#E7EAF0] px-3 text-[14px]"
            />
            <button
              type="button"
              disabled={!newOptLabel.trim()}
              onClick={() => {
                const v = newOptLabel.trim()
                updateDropdownConfig(selectedDropdownKey, [
                  ...currentOpts,
                  { value: v, label: v, custom: true },
                ])
                setNewOptLabel('')
                addToast({ type: 'success', title: `Added "${v}" to ${selectedDropdownKey}` })
              }}
              className="min-h-[44px] rounded-[10px] bg-[#263B63] px-4 text-[14px] font-semibold text-white disabled:opacity-50"
            >
              Add Option
            </button>
          </div>
        )}

        <div className="divide-y divide-[#E7EAF0] rounded-[10px] border border-[#E7EAF0]">
          {currentOpts.map((opt, idx) => (
            <div
              key={`${opt.value}-${idx}`}
              className="flex items-center justify-between gap-3 px-4 py-2.5 text-[14px]"
            >
              <div>
                <span className={opt.disabled ? 'line-through text-slate-400' : 'font-medium'}>
                  {opt.label}
                </span>
                {opt.description && (
                  <span className="ml-2 text-[13px] text-slate-500">
                    ({opt.description})
                  </span>
                )}
              </div>
              {isAdmin && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => {
                      const copy = [...currentOpts]
                      const tmp = copy[idx - 1]
                      copy[idx - 1] = copy[idx]
                      copy[idx] = tmp
                      updateDropdownConfig(selectedDropdownKey, copy)
                    }}
                    className="rounded border border-[#E7EAF0] px-2 py-1 text-[12px] disabled:opacity-40"
                  >
                    Up
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateDropdownConfig(
                        selectedDropdownKey,
                        currentOpts.map((o, i) =>
                          i === idx ? { ...o, disabled: !o.disabled } : o
                        )
                      )
                    }
                    className="rounded border border-[#E7EAF0] px-2 py-1 text-[12px]"
                  >
                    {opt.disabled ? 'Enable' : 'Disable'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        title="Reset All Demo Data?"
        description="Restores the 26 seeded cases, clients, services, and dropdowns to initial factory state."
        confirmLabel="Reset Demo Data"
        variant="danger"
        onConfirm={() => {
          resetAllDemoData()
          setResetConfirmOpen(false)
          addToast({ type: 'info', title: 'Demo Data Reset to Defaults' })
        }}
        onCancel={() => setResetConfirmOpen(false)}
      />
    </div>
  )
}

/* ============================= HELP CENTRE ============================== */
const FAQ_ARTICLES = [
  {
    q: 'Why is the "Save & New" button disabled?',
    a: 'Per operational rules ("Only use Save & New AFTER billing!!"), Save & New stays disabled until Invoice recipient and VAT code are filled in the Billing card.',
  },
  {
    q: 'What happens when Manner of death is not "natural"?',
    a: 'A prominent warning banner reminds staff to verify the case with Ms. Kessler (ext. -14) before continuing.',
  },
  {
    q: 'How do I add an option that is missing from a dropdown?',
    a: 'Open any dropdown and click "Other... (add custom option)". Your new entry is saved into local storage and appears automatically next time.',
  },
  {
    q: 'Where is my data stored?',
    a: 'This prototype uses browser localStorage ("Local demo storage"). Data survives page refreshes; you can export or reset all data in Settings.',
  },
]

export function HelpCenterView() {
  const { addToast } = useToast()
  const [query, setQuery] = useState('')
  const [supportMsg, setSupportMsg] = useState('')

  const matches = FAQ_ARTICLES.filter(
    (item) =>
      !query.trim() ||
      item.q.toLowerCase().includes(query.toLowerCase()) ||
      item.a.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div className="space-y-6">
      <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5 space-y-4">
        <div className="flex items-center gap-2">
          <HelpCircle className="h-5 w-5 text-[#263B63]" />
          <h2 className="text-[16px] font-semibold text-[#202939]">
            Help Centre &amp; Operational Guides
          </h2>
        </div>

        <div className="flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[#E7EAF0] bg-[#F7F8FA] px-3">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search help articles and FAQs..."
            className="w-full bg-transparent text-[14px] focus:outline-none"
          />
        </div>

        <div className="space-y-3">
          {matches.map((f) => (
            <div
              key={f.q}
              className="rounded-[10px] border border-[#E7EAF0] bg-[#F7F8FA] p-4"
            >
              <div className="font-semibold text-[#202939]">{f.q}</div>
              <p className="mt-1 text-[14px] text-slate-600">{f.a}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5 space-y-4">
        <h3 className="text-[16px] font-semibold text-[#202939]">
          Contact Support (Mock)
        </h3>
        <TextArea
          rows={3}
          value={supportMsg}
          onChange={(e) => setSupportMsg(e.target.value)}
          placeholder="Describe your question or issue..."
        />
        <button
          type="button"
          disabled={!supportMsg.trim()}
          onClick={() => {
            setSupportMsg('')
            addToast({
              type: 'success',
              title: 'Support Request Logged (Demo)',
              description: 'Simulated ticket created for operations support.',
            })
          }}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-[#263B63] px-5 text-[14px] font-semibold text-white disabled:opacity-50"
        >
          <Send className="h-4 w-4" />
          Send Support Request
        </button>
      </div>
    </div>
  )
}
