import {
  AlertCircle,
  FilePlus2,
  Printer,
  Receipt,
  RotateCcw,
  Save,
} from 'lucide-react'
import { useI18n } from '../../i18n'
import { useAuth } from '../../contexts/AuthContext'

interface BottomActionBarProps {
  isDirty: boolean
  isSaving: boolean
  lastSavedTime: string | null
  billingCompleteForSaveAndNew: boolean
  onSave: () => void
  onSaveAndNew: () => void
  onPrint: () => void
  onCreateInvoice: () => void
  onCancel: () => void
}

export function BottomActionBar({
  isDirty,
  isSaving,
  lastSavedTime,
  billingCompleteForSaveAndNew,
  onSave,
  onSaveAndNew,
  onPrint,
  onCreateInvoice,
  onCancel,
}: BottomActionBarProps) {
  const { t } = useI18n()
  const { canEdit } = useAuth()

  return (
    <div className="no-print sticky bottom-0 z-20 border-t border-[#E7EAF0] bg-white/95 backdrop-blur-sm shadow-[0_-4px_16px_rgba(16,24,40,0.06)]">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-2.5 px-4 py-3 sm:px-6">
        {/* Rule banner: Only use Save & New AFTER billing!! */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[13px]">
          <div className="flex items-center gap-2">
            <span
              className={`h-2.5 w-2.5 rounded-full ${
                isDirty ? 'bg-amber-500' : 'bg-emerald-500'
              }`}
            />
            <span
              className={`font-medium ${
                isDirty ? 'text-amber-800' : 'text-slate-600'
              }`}
            >
              {isDirty
                ? t('rules.unsavedChanges')
                : lastSavedTime
                  ? `${t('rules.allSavedAt')} ${lastSavedTime}`
                  : t('rules.draftAutoSaved')}
            </span>
          </div>

          <div className="flex items-center gap-1.5 font-semibold text-amber-800">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{t('rules.saveAndNewRule')}</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[10px] border border-[#E7EAF0] bg-white px-4 text-[14px] font-medium text-[#202939] hover:bg-slate-50"
            >
              <RotateCcw className="h-4 w-4 text-slate-500" />
              <span>{t('actions.cancel')}</span>
            </button>

            <button
              type="button"
              onClick={onPrint}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[10px] border border-[#E7EAF0] bg-white px-4 text-[14px] font-medium text-[#202939] hover:bg-slate-50"
            >
              <Printer className="h-4 w-4 text-slate-500" />
              <span>{t('actions.print')}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {canEdit && (
              <>
                <button
                  type="button"
                  onClick={onCreateInvoice}
                  className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[10px] border border-[#4778C7]/40 bg-[#F4F7FC] px-4 text-[14px] font-medium text-[#263B63] hover:bg-[#E8EFFA]"
                >
                  <Receipt className="h-4 w-4 text-[#4778C7]" />
                  <span>{t('actions.createInvoice')}</span>
                </button>

                <div
                  className="relative group"
                  title={
                    !billingCompleteForSaveAndNew
                      ? t('rules.saveAndNewDisabledTip')
                      : undefined
                  }
                >
                  <button
                    type="button"
                    disabled={isSaving || !billingCompleteForSaveAndNew}
                    onClick={onSaveAndNew}
                    className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[10px] border border-[#263B63]/30 bg-white px-4 text-[14px] font-medium text-[#263B63] hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <FilePlus2 className="h-4 w-4" />
                    <span>{t('actions.saveAndNew')}</span>
                  </button>
                </div>

                <button
                  type="button"
                  disabled={isSaving}
                  onClick={onSave}
                  className="inline-flex min-h-[44px] flex-1 sm:flex-initial items-center justify-center gap-2 rounded-[10px] bg-[#263B63] px-6 text-[15px] font-semibold text-white shadow-xs transition-colors hover:bg-[#1D2D4C] disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  <span>{isSaving ? t('app.saving') : t('actions.save')}</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
