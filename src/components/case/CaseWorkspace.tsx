import { useCallback, useEffect, useMemo, useState } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  CheckSquare,
  ClipboardList,
  FileCheck2,
  History,
  LayoutGrid,
  PackageCheck,
  Receipt,
  Truck,
  UserCircle2,
} from 'lucide-react'
import type {
  DeathCaseFormValues,
  DeathCaseRecord,
  WorkflowTab,
} from '../../types/case'
import { createDemoFilledValues, createEmptyCaseValues } from '../../data/seedCases'
import { deathCaseFormSchema } from '../../validation/caseSchema'
import { useData } from '../../contexts/DataContext'
import { useAuth } from '../../contexts/AuthContext'
import { useSettings } from '../../contexts/SettingsContext'
import { useToast } from '../../contexts/ToastContext'
import { useI18n } from '../../i18n'
import { CaseHeader } from './CaseHeader'
import { MasterDataTab } from './MasterDataTab'
import { ClientTab, OverviewTab, TasksTab, TransferTab } from './WorkspaceTabsExtra'
import {
  BillingTab,
  DocumentsTab,
  HistoryTab,
  ServicesTab,
} from './WorkspaceTabsFinancialDocs'
import { BottomActionBar } from './BottomActionBar'
import { PrintCaseModal } from './PrintCaseModal'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { ErrorState } from '../ui/FeedbackPrimitives'

function extractFormValues(record: DeathCaseRecord): DeathCaseFormValues {
  const {
    id: _id,
    isDraft: _d,
    archived: _a,
    nonNaturalAcknowledged: _nn,
    createdAt: _c,
    updatedAt: _u,
    clientDetails: _cd,
    familyContacts: _fc,
    transferDetails: _td,
    services: _s,
    documents: _doc,
    tasks: _t,
    history: _h,
    ...formValues
  } = record
  return formValues
}

function computeCompletion(values: DeathCaseFormValues): number {
  const keys: Array<keyof DeathCaseFormValues> = [
    'salutation',
    'lastName',
    'firstNames',
    'dateOfBirth',
    'maritalStatus',
    'lastAddress',
    'zipCity',
    'dateOfDeath',
    'placeType',
    'mannerOfDeath',
    'physicianExamination',
    'registryOffice',
    'client',
    'relationship',
    'funeralType',
    'cemetery',
    'graveType',
    'coffinItemNumber',
    'transferVehicle',
    'driver1',
    'coldRoomNumber',
    'billingType',
    'invoiceRecipient',
    'vatCode',
  ]
  const filled = keys.filter((k) => String(values[k] ?? '').trim() !== '').length
  return Math.round((filled / keys.length) * 100)
}

export function CaseWorkspace({
  selectedOrderNo,
  onSelectOrderNo,
  onOpenWizard,
  onBackToList,
}: {
  selectedOrderNo: string
  onSelectOrderNo: (orderNo: string) => void
  onOpenWizard: () => void
  onBackToList: () => void
}) {
  const { t } = useI18n()
  const { user, canEdit } = useAuth()
  const { settings } = useSettings()
  const { addToast } = useToast()
  const {
    cases,
    saveCaseRecord,
    createCaseRecord,
    deleteCaseRecord,
    archiveCaseRecord,
    changeCaseStatus,
    findDuplicateCase,
    createInvoiceForCase,
  } = useData()

  const activeIndex = Math.max(
    0,
    cases.findIndex((c) => c.orderNo === selectedOrderNo)
  )
  const activeCase = cases[activeIndex] ?? cases[0]

  const [activeTab, setActiveTab] = useState<WorkflowTab>('master-data')
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null)
  const [printOpen, setPrintOpen] = useState(false)
  const [cancelDialogOpen, setCancelDialogOpen] = useState(false)
  const [archiveDialogOpen, setArchiveDialogOpen] = useState(false)
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const [closeDialogOpen, setCloseDialogOpen] = useState(false)
  const [invoiceDialogOpen, setInvoiceDialogOpen] = useState(false)
  const [subDirty, setSubDirty] = useState(false)

  const {
    control,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<DeathCaseFormValues>({
    resolver: zodResolver(deathCaseFormSchema) as unknown as Resolver<DeathCaseFormValues>,
    defaultValues: extractFormValues(activeCase),
    mode: 'onBlur',
  })

  const watched = watch()
  const combinedDirty = isDirty || subDirty

  // Warn before leaving tab/window with unsaved changes
  useEffect(() => {
    const handler = (e: BeforeUnloadEvent) => {
      if (combinedDirty) {
        e.preventDefault()
      }
    }
    window.addEventListener('beforeunload', handler)
    return () => window.removeEventListener('beforeunload', handler)
  }, [combinedDirty])

  // 30-second auto-save draft into localStorage when dirty
  useEffect(() => {
    if (!settings.autoSaveDrafts || !combinedDirty || !canEdit) return
    const timer = window.setInterval(() => {
      try {
        const draftRecord: DeathCaseRecord = {
          ...activeCase,
          ...watched,
          isDraft: activeCase.isDraft,
          updatedAt: new Date().toISOString(),
        }
        saveCaseRecord(draftRecord)
        setLastSavedTime(
          new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        )
      } catch {
        // Ignore auto-save error if simulateFailure is on; manual save shows full error
      }
    }, 30000)
    return () => window.clearInterval(timer)
  }, [
    settings.autoSaveDrafts,
    combinedDirty,
    canEdit,
    activeCase,
    watched,
    saveCaseRecord,
  ])

  const duplicateCase = useMemo(
    () =>
      findDuplicateCase(
        watched.lastName,
        watched.firstNames,
        watched.dateOfBirth,
        watched.orderNo
      ),
    [
      findDuplicateCase,
      watched.lastName,
      watched.firstNames,
      watched.dateOfBirth,
      watched.orderNo,
    ]
  )

  const hasEffectiveRecipient =
    watched.invoiceRecipient.trim() === '= Client'
      ? watched.client.trim().length > 0
      : watched.invoiceRecipient.trim().length > 0
  const billingCompleteForSaveAndNew =
    hasEffectiveRecipient &&
    watched.vatCode.trim().length > 0 &&
    watched.billingType.trim().length > 0

  const completionPercent = computeCompletion(watched)

  const focusFieldByName = useCallback((fieldName: string) => {
    const el = document.getElementById(fieldName)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
      el.focus()
    }
  }, [])

  const performSave = useCallback(
    async (values: DeathCaseFormValues, createAnother: boolean) => {
      if (!canEdit) return
      setIsSaving(true)
      setSaveError(null)
      await new Promise((r) => setTimeout(r, 200))

      try {
        const nextRecord: DeathCaseRecord = {
          ...activeCase,
          ...values,
          isDraft: false,
          history: [
            {
              id: `hist-save-${Date.now()}`,
              timestamp: new Date().toLocaleString('en-GB', { hour12: false }),
              actor: user?.code ?? values.caseWorker ?? 'SBK',
              action: 'Case Saved',
              details: `Master Data saved (${values.status}).`,
              category: 'edit',
            },
            ...activeCase.history,
          ],
        }
        const saved = saveCaseRecord(nextRecord)
        const nowStr = new Date().toLocaleTimeString([], {
          hour: '2-digit',
          minute: '2-digit',
        })
        setLastSavedTime(nowStr)
        setSubDirty(false)
        setSubmitAttempted(false)

        if (createAnother) {
          const blank = createEmptyCaseValues(
            '',
            settings.defaultBranch,
            user?.code ?? 'SBK'
          )
          const created = createCaseRecord(blank, { isDraft: true })
          onSelectOrderNo(created.orderNo)
          setActiveTab('master-data')
          addToast({
            type: 'success',
            title: `Saved ${saved.orderNo} & Created ${created.orderNo}`,
            description: 'Stored in local demo storage.',
          })
        } else {
          reset(extractFormValues(saved))
          addToast({
            type: 'success',
            title: `Case ${saved.orderNo} Saved`,
            description: `Written to local demo storage at ${nowStr}.`,
          })
        }
      } catch (err) {
        setSaveError(
          err instanceof Error
            ? err.message
            : 'Unable to save case to local storage.'
        )
        addToast({
          type: 'error',
          title: 'Save Failed',
          description: 'Please review the error banner and click Retry.',
        })
      } finally {
        setIsSaving(false)
      }
    },
    [
      canEdit,
      activeCase,
      user?.code,
      saveCaseRecord,
      settings.defaultBranch,
      createCaseRecord,
      onSelectOrderNo,
      addToast,
      reset,
    ]
  )

  const onInvalidSubmit = useCallback(
    (errs: typeof errors) => {
      setSubmitAttempted(true)
      setActiveTab('master-data')
      const firstKey = Object.keys(errs)[0]
      if (firstKey) {
        window.setTimeout(() => focusFieldByName(firstKey), 60)
      }
      addToast({
        type: 'error',
        title: 'Validation Required',
        description: 'Please fix the highlighted required fields.',
      })
    },
    [focusFieldByName, addToast]
  )

  const triggerSave = handleSubmit(
    (vals) => void performSave(vals, false),
    onInvalidSubmit
  )
  const triggerSaveAndNew = handleSubmit(
    (vals) => void performSave(vals, true),
    onInvalidSubmit
  )

  const handleAutoFillDemo = () => {
    const demoVals = createDemoFilledValues(watched.orderNo)
    reset({
      ...demoVals,
      deathCaseId: watched.deathCaseId,
    })
    setSubDirty(true)
    addToast({
      type: 'info',
      title: 'Demo Data Populated',
      description: 'All Master Data fields filled with consistent sample data.',
    })
  }

  const updateSubData = (updater: (prev: DeathCaseRecord) => DeathCaseRecord) => {
    const updated = updater({ ...activeCase, ...watched })
    saveCaseRecord(updated)
    setSubDirty(false)
  }

  const handleCreateInvoice = () => {
    try {
      const inv = createInvoiceForCase({ ...activeCase, ...watched })
      setInvoiceDialogOpen(false)
      setActiveTab('billing')
      addToast({
        type: 'success',
        title: `Invoice ${inv.invoiceNumber} Created`,
        description: `Prefilled from Case ${activeCase.orderNo} (${inv.recipient}).`,
      })
    } catch {
      setInvoiceDialogOpen(false)
      addToast({
        type: 'error',
        title: 'Invoice Creation Failed',
        description: 'Simulated error mode is active in Settings.',
      })
    }
  }

  const handleCloseCase = () => {
    changeCaseStatus(activeCase.orderNo, 'ST_CLOSED', user?.code ?? 'SBK')
    setValue('status', 'ST_CLOSED')
    setCloseDialogOpen(false)
    addToast({
      type: 'success',
      title: `Case ${activeCase.orderNo} Closed`,
    })
  }

  const tabs: Array<{
    id: WorkflowTab
    label: string
    icon: typeof ClipboardList
    badge?: string
  }> = [
    { id: 'overview', label: t('tabs.overview'), icon: LayoutGrid },
    { id: 'master-data', label: t('tabs.masterData'), icon: ClipboardList },
    { id: 'client', label: t('tabs.client'), icon: UserCircle2 },
    { id: 'transfer', label: t('tabs.transfer'), icon: Truck },
    {
      id: 'services',
      label: t('tabs.services'),
      icon: PackageCheck,
      badge: String(activeCase.services.length),
    },
    { id: 'billing', label: t('tabs.billing'), icon: Receipt },
    {
      id: 'documents',
      label: t('tabs.documents'),
      icon: FileCheck2,
      badge: String(activeCase.documents.length),
    },
    {
      id: 'tasks',
      label: t('tabs.tasks'),
      icon: CheckSquare,
      badge: String(activeCase.tasks.filter((x) => !x.completed).length),
    },
    { id: 'history', label: t('tabs.history'), icon: History },
  ]

  const visibleTabs = settings.simplifiedMode
    ? tabs.filter((tb) =>
        ['overview', 'master-data', 'client', 'billing', 'documents'].includes(tb.id)
      )
    : tabs

  const openTasksRequired = activeCase.tasks.filter(
    (tk) => tk.requiredForClose && !tk.completed
  ).length

  return (
    <div className="space-y-5 pb-6">
      {saveError && (
        <ErrorState
          title="Could Not Save Case"
          description={saveError}
          onRetry={() => void triggerSave()}
        />
      )}

      <CaseHeader
        control={control}
        watchedValues={watched}
        activeRecord={activeCase}
        cases={cases}
        currentIndex={activeIndex}
        isDirty={combinedDirty}
        completionPercent={completionPercent}
        onNavigateRecord={(idx) => {
          const target = cases[idx]
          if (target) onSelectOrderNo(target.orderNo)
        }}
        onAutoFillDemo={handleAutoFillDemo}
        onOpenWizard={onOpenWizard}
      />

      {/* Workflow Tabs */}
      <nav
        aria-label="Case Workspace Tabs"
        className="no-print grid grid-cols-2 gap-1.5 rounded-[12px] border border-[#E7EAF0] bg-white p-1.5 shadow-[0_1px_2px_rgba(16,24,40,0.04)] sm:flex sm:flex-wrap"
      >
        {visibleTabs.map((tb) => {
          const Icon = tb.icon
          const isActive = activeTab === tb.id
          return (
            <button
              key={tb.id}
              type="button"
              onClick={() => setActiveTab(tb.id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[44px] items-center justify-between gap-2 rounded-[9px] px-3 py-2 text-[14px] font-medium transition-colors sm:justify-start ${
                isActive
                  ? 'bg-[#263B63] text-white'
                  : 'text-slate-600 hover:bg-[#F7F8FA] hover:text-[#202939]'
              }`}
            >
              <span className="flex items-center gap-2 truncate">
                <Icon className="h-4 w-4 shrink-0" />
                <span className="truncate">{tb.label}</span>
              </span>
              {tb.badge && (
                <span
                  className={`rounded-[6px] px-1.5 py-0.5 text-[12px] font-semibold ${
                    isActive
                      ? 'bg-white/20 text-white'
                      : 'bg-[#F2F5FA] text-slate-600'
                  }`}
                >
                  {tb.badge}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      {/* Tab Content */}
      <form
        onSubmit={(e) => {
          e.preventDefault()
          void triggerSave()
        }}
        noValidate
      >
        {activeTab === 'overview' && (
          <OverviewTab
            record={{ ...activeCase, ...watched }}
            completionPercent={completionPercent}
            onArchive={() => setArchiveDialogOpen(true)}
            onCloseCase={() => setCloseDialogOpen(true)}
            onReopen={() => {
              changeCaseStatus(activeCase.orderNo, 'ST_IN_REVIEW', user?.code ?? 'SBK')
              setValue('status', 'ST_IN_REVIEW')
            }}
            onDelete={() => setDeleteDialogOpen(true)}
            onToggleTask={(taskId) =>
              updateSubData((prev) => ({
                ...prev,
                tasks: prev.tasks.map((tk) =>
                  tk.id === taskId ? { ...tk, completed: !tk.completed } : tk
                ),
              }))
            }
          />
        )}

        {activeTab === 'master-data' && (
          <MasterDataTab
            control={control}
            errors={errors}
            watch={watch}
            setValue={setValue}
            nonNaturalAcknowledged={activeCase.nonNaturalAcknowledged}
            onAcknowledgeNonNatural={() =>
              updateSubData((prev) => ({
                ...prev,
                nonNaturalAcknowledged: true,
                history: [
                  {
                    id: `hist-ack-${Date.now()}`,
                    timestamp: new Date().toLocaleString('en-GB', { hour12: false }),
                    actor: user?.code ?? 'SBK',
                    action: 'Non-natural Warning Acknowledged',
                    details: 'Verified with Ms. Kessler (ext. -14).',
                    category: 'status',
                  },
                  ...prev.history,
                ],
              }))
            }
            duplicateCase={duplicateCase}
            onOpenExistingCase={(ord) => onSelectOrderNo(ord)}
            submitAttempted={submitAttempted}
            onFocusField={focusFieldByName}
          />
        )}

        {activeTab === 'client' && (
          <ClientTab
            masterValues={watched}
            clientDetails={activeCase.clientDetails}
            familyContacts={activeCase.familyContacts}
            onUpdateMasterField={(field, val) =>
              setValue(field, val, { shouldDirty: true })
            }
            onUpdateClientDetails={(next) =>
              updateSubData((prev) => ({ ...prev, clientDetails: next }))
            }
            onUpdateFamilyContacts={(next) =>
              updateSubData((prev) => ({ ...prev, familyContacts: next }))
            }
          />
        )}

        {activeTab === 'transfer' && (
          <TransferTab
            masterValues={watched}
            transferDetails={activeCase.transferDetails}
            onUpdateMasterField={(field, val) =>
              setValue(field, val, { shouldDirty: true })
            }
            onUpdateTransferDetails={(next) =>
              updateSubData((prev) => ({ ...prev, transferDetails: next }))
            }
          />
        )}

        {activeTab === 'services' && (
          <ServicesTab
            services={activeCase.services}
            onUpdateServices={(next) =>
              updateSubData((prev) => ({ ...prev, services: next }))
            }
          />
        )}

        {activeTab === 'billing' && (
          <BillingTab
            record={{ ...activeCase, ...watched }}
            masterValues={watched}
            onCreateInvoice={() => setInvoiceDialogOpen(true)}
          />
        )}

        {activeTab === 'documents' && (
          <DocumentsTab
            documents={activeCase.documents}
            caseOrderNo={activeCase.orderNo}
            onUpdateDocuments={(next) =>
              updateSubData((prev) => ({ ...prev, documents: next }))
            }
          />
        )}

        {activeTab === 'tasks' && (
          <TasksTab
            tasks={activeCase.tasks}
            onUpdateTasks={(next) =>
              updateSubData((prev) => ({ ...prev, tasks: next }))
            }
          />
        )}

        {activeTab === 'history' && <HistoryTab history={activeCase.history} />}
      </form>

      <BottomActionBar
        isDirty={combinedDirty}
        isSaving={isSaving}
        lastSavedTime={lastSavedTime}
        billingCompleteForSaveAndNew={billingCompleteForSaveAndNew}
        onSave={() => void triggerSave()}
        onSaveAndNew={() => void triggerSaveAndNew()}
        onPrint={() => setPrintOpen(true)}
        onCreateInvoice={() => setInvoiceDialogOpen(true)}
        onCancel={() => {
          if (combinedDirty) {
            setCancelDialogOpen(true)
          } else {
            onBackToList()
          }
        }}
      />

      <PrintCaseModal
        open={printOpen}
        record={{ ...activeCase, ...watched }}
        onClose={() => setPrintOpen(false)}
      />

      <ConfirmDialog
        open={cancelDialogOpen}
        title="Discard Unsaved Changes?"
        description={`Case ${activeCase.orderNo} has unsaved modifications. Discarding will revert to the last saved state.`}
        confirmLabel="Discard Changes"
        variant="danger"
        onConfirm={() => {
          reset(extractFormValues(activeCase))
          setSubDirty(false)
          setCancelDialogOpen(false)
        }}
        onCancel={() => setCancelDialogOpen(false)}
      />

      <ConfirmDialog
        open={invoiceDialogOpen}
        title={`Create Invoice for ${activeCase.orderNo}?`}
        description="Generates an invoice prefilled from this case's services, VAT code, and deposit."
        confirmLabel="Create Invoice"
        onConfirm={handleCreateInvoice}
        onCancel={() => setInvoiceDialogOpen(false)}
      />

      <ConfirmDialog
        open={archiveDialogOpen}
        title={`Archive Case ${activeCase.orderNo}?`}
        description="Archived cases move out of the active queue into the Archived view."
        confirmLabel="Archive Case"
        onConfirm={() => {
          archiveCaseRecord(activeCase.orderNo)
          setArchiveDialogOpen(false)
          addToast({ type: 'info', title: `Case ${activeCase.orderNo} Archived` })
        }}
        onCancel={() => setArchiveDialogOpen(false)}
      />

      <ConfirmDialog
        open={closeDialogOpen}
        title={`Close Case ${activeCase.orderNo}?`}
        description={
          openTasksRequired > 0
            ? `${openTasksRequired} required checklist item(s) are still incomplete. Confirm to override and close the case.`
            : 'All required checklist items are complete. Confirm closing this case.'
        }
        confirmLabel={openTasksRequired > 0 ? 'Override & Close' : 'Close Case'}
        onConfirm={handleCloseCase}
        onCancel={() => setCloseDialogOpen(false)}
      />

      <ConfirmDialog
        open={deleteDialogOpen}
        title={`Delete Case ${activeCase.orderNo}?`}
        description="This permanently removes the case from local demo storage."
        confirmLabel="Delete Case"
        variant="danger"
        onConfirm={() => {
          const order = activeCase.orderNo
          deleteCaseRecord(order)
          setDeleteDialogOpen(false)
          onBackToList()
          addToast({ type: 'info', title: `Case ${order} Deleted` })
        }}
        onCancel={() => setDeleteDialogOpen(false)}
      />
    </div>
  )
}
