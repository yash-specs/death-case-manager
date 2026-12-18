import {
  ChevronFirst,
  ChevronLast,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Wand2,
} from 'lucide-react'
import { Controller, type Control } from 'react-hook-form'
import type { CaseStatus, DeathCaseFormValues, DeathCaseRecord } from '../../types/case'
import { ALLOWED_STATUS_TRANSITIONS } from '../../data/seedCatalogs'
import { useData } from '../../contexts/DataContext'
import { useAuth } from '../../contexts/AuthContext'
import { useI18n } from '../../i18n'
import { StatusBadge } from '../ui/StatusBadge'
import { ProgressBar } from '../ui/FeedbackPrimitives'

interface CaseHeaderProps {
  control: Control<DeathCaseFormValues>
  watchedValues: DeathCaseFormValues
  activeRecord: DeathCaseRecord
  cases: DeathCaseRecord[]
  currentIndex: number
  isDirty: boolean
  completionPercent: number
  onNavigateRecord: (index: number) => void
  onAutoFillDemo: () => void
  onOpenWizard: () => void
}

export function CaseHeader({
  control,
  watchedValues,
  activeRecord,
  cases,
  currentIndex,
  isDirty,
  completionPercent,
  onNavigateRecord,
  onAutoFillDemo,
  onOpenWizard,
}: CaseHeaderProps) {
  const { t } = useI18n()
  const { canEdit } = useAuth()
  const { dropdowns } = useData()

  const deceasedName =
    watchedValues.lastName || watchedValues.firstNames
      ? `${watchedValues.salutation ? `${watchedValues.salutation} ` : ''}${
          watchedValues.title ? `${watchedValues.title} ` : ''
        }${watchedValues.firstNames} ${watchedValues.lastName}`.trim()
      : 'New Case Draft'

  const allowedStatuses = ALLOWED_STATUS_TRANSITIONS[activeRecord.status] ?? [
    activeRecord.status,
  ]

  return (
    <section
      aria-label="Case Summary Header"
      className="rounded-[12px] border border-[#E7EAF0] bg-white p-4 sm:p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04)]"
    >
      {/* Top Row */}
      <div className="flex flex-col gap-3 border-b border-[#E7EAF0] pb-4 xl:flex-row xl:items-center xl:justify-between">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="rounded-[7px] bg-[#263B63] px-2.5 py-1 text-[14px] font-bold text-white">
              {watchedValues.orderNo}
            </span>
            <StatusBadge status={watchedValues.status} />
            {activeRecord.isDraft && (
              <span className="rounded-[7px] border border-amber-200 bg-amber-50 px-2.5 py-1 text-[13px] font-semibold text-amber-800">
                Draft
              </span>
            )}
            {isDirty && (
              <span className="rounded-[7px] border border-amber-200 bg-amber-50 px-2.5 py-1 text-[13px] font-medium text-amber-800">
                {t('rules.unsavedChanges')}
              </span>
            )}
          </div>
          <div className="truncate text-[16px] font-semibold text-[#202939]">
            {deceasedName}
            {watchedValues.client && (
              <span className="font-normal text-slate-500">
                {' '}
                · {t('fields.client')}: {watchedValues.client}
              </span>
            )}
          </div>
        </div>

        {/* Right: Record Navigation |< < 1 > >| of N + Demo Auto-fill */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            className="flex items-center gap-1 rounded-[10px] border border-[#E7EAF0] bg-[#F7F8FA] p-1"
            aria-label="Record Navigation"
          >
            <span className="px-2 text-[13px] font-medium text-slate-500">
              {t('caseHeader.record')}:
            </span>
            <button
              type="button"
              disabled={currentIndex <= 0}
              onClick={() => onNavigateRecord(0)}
              aria-label="First record"
              className="flex h-8 w-8 items-center justify-center rounded-[7px] text-slate-600 hover:bg-white disabled:opacity-35"
            >
              <ChevronFirst className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={currentIndex <= 0}
              onClick={() => onNavigateRecord(currentIndex - 1)}
              aria-label="Previous record"
              className="flex h-8 w-8 items-center justify-center rounded-[7px] text-slate-600 hover:bg-white disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-2 text-[14px] font-semibold text-[#202939]">
              {currentIndex + 1} {t('caseHeader.of')} {cases.length}
            </span>
            <button
              type="button"
              disabled={currentIndex >= cases.length - 1}
              onClick={() => onNavigateRecord(currentIndex + 1)}
              aria-label="Next record"
              className="flex h-8 w-8 items-center justify-center rounded-[7px] text-slate-600 hover:bg-white disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={currentIndex >= cases.length - 1}
              onClick={() => onNavigateRecord(cases.length - 1)}
              aria-label="Last record"
              className="flex h-8 w-8 items-center justify-center rounded-[7px] text-slate-600 hover:bg-white disabled:opacity-35"
            >
              <ChevronLast className="h-4 w-4" />
            </button>
          </div>

          {canEdit && (
            <>
              <button
                type="button"
                onClick={onAutoFillDemo}
                title="Fill all fields with realistic sample data for quick demo"
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-[#4778C7]/40 bg-[#EEF3FA] px-3 text-[14px] font-medium text-[#263B63] hover:bg-[#e1eaf8]"
              >
                <Sparkles className="h-4 w-4 text-[#4778C7]" />
                <span>{t('caseHeader.autoFillDemo')}</span>
              </button>
              <button
                type="button"
                onClick={onOpenWizard}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-[#E7EAF0] bg-white px-3 text-[14px] font-medium text-[#202939] hover:bg-slate-50"
              >
                <Wand2 className="h-4 w-4 text-[#4778C7]" />
                <span>{t('caseHeader.openWizard')}</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Middle Row: All 6 original header fields + Priority */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-7">
        <div className="rounded-[9px] border border-[#E7EAF0] bg-[#F7F8FA] px-3 py-2">
          <div className="text-[13px] font-medium text-slate-500">
            {t('caseHeader.orderNo')} <span className="text-[#B42318]">*</span>
          </div>
          <div className="mt-0.5 text-[14px] font-semibold text-[#202939]">
            {watchedValues.orderNo}
          </div>
        </div>

        <div className="rounded-[9px] border border-[#E7EAF0] bg-[#F7F8FA] px-3 py-2">
          <div className="text-[13px] font-medium text-slate-500">
            {t('caseHeader.deathCaseId')}
          </div>
          <div className="mt-0.5 text-[14px] font-semibold text-[#202939]">
            {watchedValues.deathCaseId ?? `(${t('caseHeader.autoNumber')})`}
          </div>
        </div>

        <div className="rounded-[9px] border border-[#E7EAF0] bg-[#F7F8FA] px-3 py-2">
          <label
            htmlFor="hdr-branch"
            className="block text-[13px] font-medium text-slate-500"
          >
            {t('caseHeader.branch')} <span className="text-[#B42318]">*</span>
          </label>
          <Controller
            name="branch"
            control={control}
            render={({ field }) => (
              <select
                id="hdr-branch"
                disabled={!canEdit}
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                className="mt-0.5 w-full bg-transparent text-[14px] font-semibold text-[#202939] focus:outline-none disabled:cursor-not-allowed"
              >
                {dropdowns.branch.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}
          />
        </div>

        <div className="rounded-[9px] border border-[#E7EAF0] bg-[#F7F8FA] px-3 py-2">
          <label
            htmlFor="hdr-status"
            className="block text-[13px] font-medium text-slate-500"
          >
            {t('caseHeader.statusCode')} <span className="text-[#B42318]">*</span>
          </label>
          <Controller
            name="status"
            control={control}
            render={({ field }) => (
              <select
                id="hdr-status"
                disabled={!canEdit}
                value={field.value}
                onChange={(e) => field.onChange(e.target.value as CaseStatus)}
                className="mt-0.5 w-full bg-transparent text-[14px] font-semibold text-[#263B63] focus:outline-none disabled:cursor-not-allowed"
              >
                {dropdowns.status
                  .filter((opt) => allowedStatuses.includes(opt.value as CaseStatus))
                  .map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
              </select>
            )}
          />
        </div>

        <div className="rounded-[9px] border border-[#E7EAF0] bg-[#F7F8FA] px-3 py-2">
          <label
            htmlFor="hdr-costCenter"
            className="block text-[13px] font-medium text-slate-500"
          >
            {t('caseHeader.costCenter')}
          </label>
          <Controller
            name="costCenter"
            control={control}
            render={({ field }) => (
              <select
                id="hdr-costCenter"
                disabled={!canEdit}
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                className="mt-0.5 w-full bg-transparent text-[14px] font-semibold text-[#202939] focus:outline-none disabled:cursor-not-allowed"
              >
                <option value="">{t('fields.pleaseSelect')}</option>
                {dropdowns.costCenter.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}
          />
        </div>

        <div className="rounded-[9px] border border-[#E7EAF0] bg-[#F7F8FA] px-3 py-2">
          <label
            htmlFor="hdr-worker"
            className="block text-[13px] font-medium text-slate-500"
          >
            {t('caseHeader.caseWorker')} <span className="text-[#B42318]">*</span>
          </label>
          <Controller
            name="caseWorker"
            control={control}
            render={({ field }) => (
              <select
                id="hdr-worker"
                disabled={!canEdit}
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                className="mt-0.5 w-full bg-transparent text-[14px] font-semibold text-[#202939] focus:outline-none disabled:cursor-not-allowed"
              >
                {dropdowns.caseWorker.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}
          />
        </div>

        <div className="rounded-[9px] border border-[#E7EAF0] bg-[#F7F8FA] px-3 py-2">
          <label
            htmlFor="hdr-priority"
            className="block text-[13px] font-medium text-slate-500"
          >
            {t('caseHeader.priority')}
          </label>
          <Controller
            name="casePriority"
            control={control}
            render={({ field }) => (
              <select
                id="hdr-priority"
                disabled={!canEdit}
                value={field.value}
                onChange={(e) => field.onChange(e.target.value)}
                className="mt-0.5 w-full bg-transparent text-[14px] font-semibold text-[#202939] focus:outline-none disabled:cursor-not-allowed"
              >
                {dropdowns.casePriority.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            )}
          />
        </div>
      </div>

      {/* Completion Bar */}
      <div className="mt-3.5 pt-2">
        <ProgressBar value={completionPercent} label="Case data completion" />
      </div>
    </section>
  )
}
