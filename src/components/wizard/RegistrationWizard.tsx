import { useEffect, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Download,
  Edit3,
  FileText,
  Printer,
  Save,
  Sparkles,
} from 'lucide-react'
import type { DeathCaseFormValues, DeathCaseRecord } from '../../types/case'
import { createDemoFilledValues, createEmptyCaseValues } from '../../data/seedCases'
import { storageService } from '../../services/storageService'
import { useData } from '../../contexts/DataContext'
import { useAuth } from '../../contexts/AuthContext'
import { useSettings } from '../../contexts/SettingsContext'
import { useToast } from '../../contexts/ToastContext'
import { useI18n } from '../../i18n'
import { Checkbox } from '../ui/Checkbox'
import { DatePicker } from '../ui/DatePicker'
import { Field } from '../ui/Field'
import {
  HelpPanel,
  ProgressBar,
  Stepper,
  type StepperItem,
} from '../ui/FeedbackPrimitives'
import { SelectCombobox } from '../ui/SelectCombobox'
import { TextArea, TextInput } from '../ui/TextInput'
import { TimePicker } from '../ui/TimePicker'
import { ConfirmDialog } from '../ui/ConfirmDialog'

const WIZARD_STEP_META = [
  { id: 'deceased', label: 'Deceased' },
  { id: 'death', label: 'Death' },
  { id: 'client', label: 'Family / Client' },
  { id: 'funeral', label: 'Funeral' },
  { id: 'transfer', label: 'Transfer' },
  { id: 'staff', label: 'Staff' },
  { id: 'billing', label: 'Billing' },
  { id: 'documents', label: 'Documents' },
  { id: 'review', label: 'Final Review' },
]

export function RegistrationWizard({
  onViewCase,
  onReturnDashboard,
}: {
  onViewCase: (orderNo: string) => void
  onReturnDashboard: () => void
}) {
  const { t } = useI18n()
  const { user } = useAuth()
  const { settings } = useSettings()
  const { cases, dropdowns, addDropdownOption, createCaseRecord } = useData()
  const { addToast } = useToast()

  const nextOrderNo = storageService.generateNextOrderNo(cases)

  const [step, setStep] = useState(0)
  const [values, setValues] = useState<DeathCaseFormValues>(() => {
    const saved = storageService.loadWizardDraft()
    if (saved && typeof saved.orderNo === 'string') {
      return saved as unknown as DeathCaseFormValues
    }
    return createEmptyCaseValues(
      nextOrderNo,
      settings.defaultBranch,
      user?.code ?? 'SBK'
    )
  })
  const [docCount, setDocCount] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [submitStepLabel, setSubmitStepLabel] = useState('')
  const [submittedRecord, setSubmittedRecord] = useState<DeathCaseRecord | null>(null)
  const [confirmSubmitOpen, setConfirmSubmitOpen] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)

  // Auto-save wizard draft
  useEffect(() => {
    if (!submittedRecord) {
      storageService.saveWizardDraft(values as unknown as Record<string, unknown>)
    }
  }, [values, submittedRecord])

  const update = <K extends keyof DeathCaseFormValues>(
    field: K,
    val: DeathCaseFormValues[K]
  ) => {
    setValues((prev) => ({ ...prev, [field]: val }))
  }

  const missingRequired: string[] = []
  if (!values.salutation) missingRequired.push('Salutation')
  if (!values.lastName) missingRequired.push('Last name')
  if (!values.firstNames) missingRequired.push('First name(s)')
  if (!values.dateOfBirth) missingRequired.push('Date of birth')
  if (!values.maritalStatus) missingRequired.push('Marital status')
  if (!values.dateOfDeath) missingRequired.push('Date of death')
  if (!values.placeType) missingRequired.push('Place type')
  if (!values.mannerOfDeath) missingRequired.push('Manner of death')
  if (!values.client) missingRequired.push('Client')
  if (!values.funeralType) missingRequired.push('Funeral type')
  if (!values.billingType) missingRequired.push('Billing type')
  if (!values.vatCode) missingRequired.push('VAT code')

  const totalKeys: Array<keyof DeathCaseFormValues> = [
    'salutation',
    'lastName',
    'firstNames',
    'dateOfBirth',
    'maritalStatus',
    'dateOfDeath',
    'placeType',
    'mannerOfDeath',
    'client',
    'funeralType',
    'transferVehicle',
    'driver1',
    'caseWorker',
    'billingType',
    'invoiceRecipient',
    'vatCode',
  ]
  const completionPct = Math.round(
    (totalKeys.filter((k) => String(values[k] ?? '').trim() !== '').length /
      totalKeys.length) *
      100
  )

  const stepperItems: StepperItem[] = WIZARD_STEP_META.map((m, idx) => ({
    id: m.id,
    label: m.label,
    completed: idx < step,
    hasWarning:
      (idx === 0 && (!values.lastName || !values.firstNames || !values.dateOfBirth)) ||
      (idx === 1 && (!values.dateOfDeath || !values.placeType)) ||
      (idx === 2 && !values.client) ||
      (idx === 3 && !values.funeralType),
  }))

  const handleAutoFill = () => {
    setValues(createDemoFilledValues(nextOrderNo))
    setDocCount(1)
    addToast({
      type: 'info',
      title: 'Wizard Auto-Filled',
      description: 'Sample data loaded across all steps.',
    })
  }

  const handleSaveDraft = () => {
    const saved = createCaseRecord(values, { isDraft: true })
    storageService.saveWizardDraft(null)
    addToast({
      type: 'success',
      title: `Draft ${saved.orderNo} Saved`,
      description: 'You can reopen it anytime from Death Cases.',
    })
    onViewCase(saved.orderNo)
  }

  const handleFinalSubmit = async () => {
    if (submitting || submittedRecord) return
    setConfirmSubmitOpen(false)
    setSubmitting(true)
    setSubmitStepLabel('Validating required fields...')
    await new Promise((r) => setTimeout(r, 250))
    setSubmitStepLabel('Assigning unique DeathCaseID...')
    await new Promise((r) => setTimeout(r, 250))
    try {
      const created = createCaseRecord(values, {
        isDraft: false,
        documents:
          docCount > 0
            ? [
                {
                  id: `doc-wiz-${Date.now()}`,
                  title: 'Death Certificate (Intake)',
                  category: 'Death certificate',
                  verified: false,
                  status: 'Submitted',
                  uploadedAt: new Date().toLocaleString('en-GB', { hour12: false }),
                  owner: values.caseWorker || 'SBK',
                  fileSize: '420 KB',
                },
              ]
            : [],
      })
      storageService.saveWizardDraft(null)
      setSubmitting(false)
      setSubmittedRecord(created)
    } catch {
      setSubmitting(false)
      addToast({
        type: 'error',
        title: 'Submission Failed',
        description: 'Simulated error mode is active in Settings.',
      })
    }
  }

  if (submitting) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="w-full max-w-md rounded-[14px] border border-[#E7EAF0] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-[#E7EAF0] border-t-[#263B63]" />
          <h2 className="mt-4 text-lg font-semibold text-[#202939]">
            {t('app.submitting')}
          </h2>
          <p className="mt-1 text-[14px] text-slate-500">{submitStepLabel}</p>
        </div>
      </div>
    )
  }

  if (submittedRecord) {
    return (
      <div className="mx-auto max-w-2xl rounded-[14px] border border-[#E7EAF0] bg-white p-8 text-center shadow-sm">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
          <CheckCircle2 className="h-9 w-9" />
        </div>
        <div className="mt-4 text-[13px] font-bold uppercase tracking-wider text-emerald-700">
          CASE SUCCESSFULLY SUBMITTED
        </div>
        <h2 className="mt-1 text-2xl font-bold text-[#202939]">
          {submittedRecord.orderNo} · DeathCaseID #{submittedRecord.deathCaseId}
        </h2>
        <p className="mt-2 text-[14px] text-slate-600">
          {submittedRecord.salutation} {submittedRecord.firstNames}{' '}
          {submittedRecord.lastName} · Status: <strong>{submittedRecord.status}</strong> ·{' '}
          {new Date(submittedRecord.createdAt).toLocaleString()}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-2.5">
          <button
            type="button"
            onClick={() => onViewCase(submittedRecord.orderNo)}
            className="min-h-[44px] rounded-[10px] bg-[#263B63] px-5 text-[14px] font-semibold text-white hover:bg-[#1D2D4C]"
          >
            {t('actions.viewCase')}
          </button>
          <button
            type="button"
            onClick={() => {
              const summary = [
                `Death Case Summary — ${submittedRecord.orderNo}`,
                `DeathCaseID: ${submittedRecord.deathCaseId}`,
                `Status: ${submittedRecord.status}`,
                `Deceased: ${submittedRecord.salutation} ${submittedRecord.firstNames} ${submittedRecord.lastName}`,
                `DOB: ${submittedRecord.dateOfBirth} | DOD: ${submittedRecord.dateOfDeath}`,
                `Client: ${submittedRecord.client} (${submittedRecord.relationship})`,
                `Funeral: ${submittedRecord.funeralType} | Cemetery: ${submittedRecord.cemetery}`,
                `Billing: ${submittedRecord.billingType} | VAT: ${submittedRecord.vatCode}%`,
              ].join('\n')
              const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' })
              const url = URL.createObjectURL(blob)
              const a = document.createElement('a')
              a.href = url
              a.download = `case_${submittedRecord.orderNo}_summary.txt`
              a.click()
              URL.revokeObjectURL(url)
            }}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] border border-[#E7EAF0] px-4 text-[14px] font-medium"
          >
            <Download className="h-4 w-4" />
            Download summary
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] border border-[#E7EAF0] px-4 text-[14px] font-medium"
          >
            <Printer className="h-4 w-4" />
            Print case details
          </button>
          <button
            type="button"
            onClick={onReturnDashboard}
            className="min-h-[44px] rounded-[10px] border border-[#E7EAF0] px-4 text-[14px] font-medium"
          >
            Return to dashboard
          </button>
          <button
            type="button"
            onClick={() => {
              setSubmittedRecord(null)
              setValues(createEmptyCaseValues(storageService.generateNextOrderNo(cases)))
              setStep(0)
            }}
            className="min-h-[44px] rounded-[10px] border border-[#4778C7]/40 bg-[#EEF3FA] px-4 text-[14px] font-semibold text-[#263B63]"
          >
            Create another case
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5 pb-10">
      {/* Header */}
      <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold text-[#202939]">
              New Case Registration Wizard · {values.orderNo}
            </h2>
            <p className="text-[14px] text-slate-500">
              Guided 9-step intake using the Master Data model · Draft auto-saved locally
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleAutoFill}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-[#4778C7]/40 bg-[#EEF3FA] px-3.5 text-[14px] font-semibold text-[#263B63]"
            >
              <Sparkles className="h-4 w-4 text-[#4778C7]" />
              {t('caseHeader.autoFillDemo')}
            </button>
            <button
              type="button"
              onClick={handleSaveDraft}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[10px] border border-[#E7EAF0] bg-white px-3.5 text-[14px] font-medium"
            >
              <Save className="h-4 w-4" />
              Save draft
            </button>
          </div>
        </div>

        <ProgressBar value={completionPct} label="Overall registration completion" />
        <Stepper steps={stepperItems} currentIndex={step} onSelectStep={setStep} />
      </div>

      {/* Step Content */}
      <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5 sm:p-6 space-y-5">
        {step === 0 && (
          <>
            <HelpPanel
              title="Step 1 Help: Deceased Personal Details"
              purpose="Records the legal identity of the deceased for civil registry filings."
              requiredInfo="Salutation, Last name, First name(s), Date of birth, Marital status."
              whyNeeded="Civil registry offices require exact identity details before issuing certificates."
              example="Mr. Friedrich Wilhelm Baumann, born 14.04.1941, Married."
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Field label="Salutation" required>
                <SelectCombobox
                  value={values.salutation}
                  onChange={(v) => update('salutation', v)}
                  options={dropdowns.salutation}
                  onAddOther={(v) => addDropdownOption('salutation', { value: v, label: v })}
                />
              </Field>
              <Field label="Title">
                <SelectCombobox
                  value={values.title}
                  onChange={(v) => update('title', v)}
                  options={dropdowns.title}
                  onAddOther={(v) => addDropdownOption('title', { value: v, label: v })}
                />
              </Field>
              <Field label="Last name" required>
                <TextInput value={values.lastName} onChange={(e) => update('lastName', e.target.value)} />
              </Field>
              <Field label="First name(s)" required>
                <TextInput value={values.firstNames} onChange={(e) => update('firstNames', e.target.value)} />
              </Field>
              <Field label="Date of birth" required>
                <DatePicker value={values.dateOfBirth} onChange={(v) => update('dateOfBirth', v)} />
              </Field>
              <Field label="Marital status" required>
                <SelectCombobox
                  value={values.maritalStatus}
                  onChange={(v) => update('maritalStatus', v)}
                  options={dropdowns.maritalStatus}
                  onAddOther={(v) => addDropdownOption('maritalStatus', { value: v, label: v })}
                />
              </Field>
              <Field label="Nationality">
                <SelectCombobox
                  value={values.nationality}
                  onChange={(v) => update('nationality', v)}
                  options={dropdowns.nationality}
                  onAddOther={(v) => addDropdownOption('nationality', { value: v, label: v })}
                />
              </Field>
              <Field label="Last address">
                <TextInput value={values.lastAddress} onChange={(e) => update('lastAddress', e.target.value)} />
              </Field>
              <Field label="ZIP / City">
                <TextInput value={values.zipCity} onChange={(e) => update('zipCity', e.target.value)} />
              </Field>
            </div>
          </>
        )}

        {step === 1 && (
          <>
            <HelpPanel
              title="Step 2 Help: Death & Certification"
              purpose="Documents time, place, medical certification, and manner of death."
              requiredInfo="Date of death, Place type, Manner of death."
              whyNeeded="Non-natural deaths require immediate verification with Ms. Kessler (ext. -14)."
              example="16.12.2026 at Hospital, Manner: natural."
            />
            {values.mannerOfDeath !== 'natural' && (
              <div className="flex items-center gap-2 rounded-[10px] border border-amber-400 bg-amber-50 p-3.5 text-[14px] font-semibold text-amber-950">
                <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700" />
                <span>{t('rules.nonNaturalWarning')}</span>
              </div>
            )}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Field label="Date of death" required>
                <DatePicker value={values.dateOfDeath} onChange={(v) => update('dateOfDeath', v)} />
              </Field>
              <Field label="Time of death">
                <TimePicker value={values.timeOfDeath} onChange={(v) => update('timeOfDeath', v)} />
              </Field>
              <Field label="Place type" required>
                <SelectCombobox
                  value={values.placeType}
                  onChange={(v) => update('placeType', v)}
                  options={dropdowns.placeType}
                  onAddOther={(v) => addDropdownOption('placeType', { value: v, label: v })}
                />
              </Field>
              <Field label="Place address" className="md:col-span-2">
                <TextInput value={values.placeAddress} onChange={(e) => update('placeAddress', e.target.value)} />
              </Field>
              <Field label="Manner of death" required>
                <SelectCombobox
                  value={values.mannerOfDeath}
                  onChange={(v) => update('mannerOfDeath', v)}
                  options={dropdowns.mannerOfDeath}
                  onAddOther={(v) => addDropdownOption('mannerOfDeath', { value: v, label: v })}
                />
              </Field>
              <Field label="Physician (exam.)">
                <SelectCombobox
                  value={values.physicianExamination}
                  onChange={(v) => update('physicianExamination', v)}
                  options={dropdowns.physicianExamination}
                  onAddOther={(v) => addDropdownOption('physicianExamination', { value: v, label: v })}
                />
              </Field>
              <Field label="Registry office">
                <SelectCombobox
                  value={values.registryOffice}
                  onChange={(v) => update('registryOffice', v)}
                  options={dropdowns.registryOffice}
                  onAddOther={(v) => addDropdownOption('registryOffice', { value: v, label: v })}
                />
              </Field>
            </div>
          </>
        )}

        {step === 2 && (
          <>
            <HelpPanel
              title="Step 3 Help: Family / Ordering Client"
              purpose="Identifies the primary contact and contracting client."
              requiredInfo="Client name and relationship."
              whyNeeded="All official confirmations and billing correspondence go to the ordering client."
              example="Klara Baumann (Spouse), +49 30 88412201."
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Client" required>
                <TextInput value={values.client} onChange={(e) => update('client', e.target.value)} />
              </Field>
              <Field label="Relationship">
                <SelectCombobox
                  value={values.relationship}
                  onChange={(v) => update('relationship', v)}
                  options={dropdowns.relationship}
                  onAddOther={(v) => addDropdownOption('relationship', { value: v, label: v })}
                />
              </Field>
              <Field label="Phone home">
                <TextInput value={values.phoneHome} onChange={(e) => update('phoneHome', e.target.value)} />
              </Field>
              <Field label="Phone work">
                <TextInput value={values.phoneWork} onChange={(e) => update('phoneWork', e.target.value)} />
              </Field>
            </div>
          </>
        )}

        {step === 3 && (
          <>
            <HelpPanel
              title="Step 4 Help: Funeral Arrangements"
              purpose="Selects burial or cremation, cemetery, grave type, and coffin/urn."
              requiredInfo="Funeral type is required."
              whyNeeded="Determines chapel, cemetery, and merchandise reservations."
              example="Burial · Hauptfriedhof · Family grave · C-101 Oak classic."
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Funeral type" required>
                <SelectCombobox
                  value={values.funeralType}
                  onChange={(v) => update('funeralType', v)}
                  options={dropdowns.funeralType}
                  onAddOther={(v) => addDropdownOption('funeralType', { value: v, label: v })}
                />
              </Field>
              <Field label="Cemetery">
                <SelectCombobox
                  value={values.cemetery}
                  onChange={(v) => update('cemetery', v)}
                  options={dropdowns.cemetery}
                  onAddOther={(v) => addDropdownOption('cemetery', { value: v, label: v })}
                />
              </Field>
              <Field label="Grave type">
                <SelectCombobox
                  value={values.graveType}
                  onChange={(v) => update('graveType', v)}
                  options={dropdowns.graveType}
                  onAddOther={(v) => addDropdownOption('graveType', { value: v, label: v })}
                />
              </Field>
              <Field label="Coffin item no.">
                <SelectCombobox
                  value={values.coffinItemNumber}
                  onChange={(v) => update('coffinItemNumber', v)}
                  options={dropdowns.coffinItemNumber}
                  onAddOther={(v) => addDropdownOption('coffinItemNumber', { value: v, label: v })}
                />
              </Field>
            </div>
          </>
        )}

        {step === 4 && (
          <>
            <HelpPanel
              title="Step 5 Help: Transfer & Cold Room"
              purpose="Assigns vehicle, two drivers, and an available cold room bay."
              requiredInfo="Optional at intake, recommended for immediate dispatch."
              whyNeeded="Prevents vehicle double-booking and occupied cold room errors."
              example="S-BK 112 · Michael Brandt & Thomas Keller · CR-1."
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Transfer vehicle">
                <SelectCombobox
                  value={values.transferVehicle}
                  onChange={(v) => update('transferVehicle', v)}
                  options={dropdowns.transferVehicle}
                />
              </Field>
              <Field label="Cold room no.">
                <SelectCombobox
                  value={values.coldRoomNumber}
                  onChange={(v) => update('coldRoomNumber', v)}
                  options={dropdowns.coldRoomNumber}
                />
              </Field>
              <Field label="Driver 1">
                <SelectCombobox
                  value={values.driver1}
                  onChange={(v) => update('driver1', v)}
                  options={dropdowns.driver}
                />
              </Field>
              <Field label="Driver 2">
                <SelectCombobox
                  value={values.driver2}
                  onChange={(v) => update('driver2', v)}
                  options={dropdowns.driver}
                />
              </Field>
            </div>
          </>
        )}

        {step === 5 && (
          <>
            <HelpPanel
              title="Step 6 Help: Staff & Branch Assignment"
              purpose="Sets responsible branch, case worker, and cost center."
              requiredInfo="Branch and Case worker."
              whyNeeded="Routes notifications and tasks to the responsible team."
              example="01 - Head office · SBK · CC-200 Burials."
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Field label="Branch" required>
                <SelectCombobox
                  value={values.branch}
                  onChange={(v) => update('branch', v)}
                  options={dropdowns.branch}
                />
              </Field>
              <Field label="Case worker" required>
                <SelectCombobox
                  value={values.caseWorker}
                  onChange={(v) => update('caseWorker', v)}
                  options={dropdowns.caseWorker}
                />
              </Field>
              <Field label="Cost center">
                <SelectCombobox
                  value={values.costCenter}
                  onChange={(v) => update('costCenter', v)}
                  options={dropdowns.costCenter}
                />
              </Field>
            </div>
          </>
        )}

        {step === 6 && (
          <>
            <HelpPanel
              title="Step 7 Help: Billing Setup"
              purpose="Configures billing type, recipient, VAT rate, and deposit."
              requiredInfo="Billing type and VAT code."
              whyNeeded="Required before invoicing or using Save & New."
              example="Private · = Client · VAT 19% · Deposit 1200.00 €."
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <Field label="Billing type" required>
                <SelectCombobox
                  value={values.billingType}
                  onChange={(v) => update('billingType', v)}
                  options={dropdowns.billingType}
                />
              </Field>
              <Field label="Invoice recipient">
                <SelectCombobox
                  value={values.invoiceRecipient}
                  onChange={(v) => update('invoiceRecipient', v)}
                  options={dropdowns.invoiceRecipient}
                />
              </Field>
              <Field label="VAT code" required>
                <SelectCombobox
                  value={values.vatCode}
                  onChange={(v) => update('vatCode', v)}
                  options={dropdowns.vatCode}
                />
              </Field>
              <Field label="Deposit">
                <TextInput
                  value={values.deposit}
                  onChange={(e) => update('deposit', e.target.value)}
                  suffixText="€"
                />
              </Field>
              <Field label="Remarks" className="md:col-span-2">
                <TextArea
                  rows={2}
                  value={values.remarks}
                  onChange={(e) => update('remarks', e.target.value)}
                />
              </Field>
            </div>
          </>
        )}

        {step === 7 && (
          <>
            <HelpPanel
              title="Step 8 Help: Regulatory Flags & Initial Documents"
              purpose="Sets registry notification checkboxes and logs intake documents."
              requiredInfo="Optional at intake."
              whyNeeded="Tracks official death certificate requests and deregistrations."
              example="Registry_notified + DeathCertRequested checked."
            />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <Checkbox
                id="wiz-reg"
                label="Registry_notified"
                checked={values.registryNotified}
                onChange={(c) => update('registryNotified', c)}
              />
              <Checkbox
                id="wiz-cert"
                label="DeathCertRequested"
                checked={values.deathCertificateRequested}
                onChange={(c) => update('deathCertificateRequested', c)}
              />
              <Checkbox
                id="wiz-cp"
                label="CorpsePass_req?"
                checked={values.corpsePassRequired}
                onChange={(c) => update('corpsePassRequired', c)}
              />
              <Checkbox
                id="wiz-ch"
                label="Church_dereg"
                checked={values.churchDeregistration}
                onChange={(c) => update('churchDeregistration', c)}
              />
            </div>
            <div className="rounded-[10px] border border-[#E7EAF0] bg-[#F7F8FA] p-4 flex items-center justify-between">
              <span className="text-[14px]">
                Initial intake documents attached: <strong>{docCount}</strong>
              </span>
              <button
                type="button"
                onClick={() => setDocCount((c) => c + 1)}
                className="min-h-[40px] rounded-[9px] border border-[#E7EAF0] bg-white px-3 text-[14px] font-medium hover:bg-slate-50"
              >
                <FileText className="inline h-4 w-4 mr-1" />
                Attach Intake Document
              </button>
            </div>
          </>
        )}

        {step === 8 && (
          <div className="space-y-4">
            {missingRequired.length > 0 && (
              <div className="rounded-[10px] border border-red-200 bg-red-50 p-4 text-[14px] text-[#B42318]">
                <strong>Missing Required Information:</strong>{' '}
                {missingRequired.join(', ')}
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              {[
                {
                  title: '1. Deceased',
                  stepIdx: 0,
                  lines: [
                    `${values.salutation} ${values.firstNames} ${values.lastName}`,
                    `DOB: ${values.dateOfBirth || '—'} · ${values.maritalStatus || '—'}`,
                  ],
                },
                {
                  title: '2. Death',
                  stepIdx: 1,
                  lines: [
                    `Date: ${values.dateOfDeath || '—'} · ${values.placeType || '—'}`,
                    `Manner: ${values.mannerOfDeath || '—'}`,
                  ],
                },
                {
                  title: '3. Client',
                  stepIdx: 2,
                  lines: [
                    `${values.client || '—'} (${values.relationship || '—'})`,
                    `${values.phoneHome || '—'}`,
                  ],
                },
                {
                  title: '4–7. Funeral, Transfer & Billing',
                  stepIdx: 3,
                  lines: [
                    `${values.funeralType || '—'} · ${values.cemetery || '—'} · ${values.graveType || '—'}`,
                    `Vehicle: ${values.transferVehicle} · Billing: ${values.billingType} (VAT ${values.vatCode}%)`,
                  ],
                },
              ].map((sec) => (
                <div
                  key={sec.title}
                  className="rounded-[10px] border border-[#E7EAF0] bg-[#F7F8FA] p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-[#263B63]">{sec.title}</span>
                    <button
                      type="button"
                      onClick={() => setStep(sec.stepIdx)}
                      className="inline-flex items-center gap-1 text-[13px] font-medium text-[#4778C7] hover:underline"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  </div>
                  <div className="mt-2 space-y-1 text-[14px] text-[#202939]">
                    {sec.lines.map((l, i) => (
                      <div key={i}>{l}</div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Footer Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E7EAF0] pt-4">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setCancelOpen(true)}
              className="min-h-[44px] rounded-[10px] border border-[#E7EAF0] px-4 text-[14px] font-medium"
            >
              Cancel
            </button>
            {step > 0 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] border border-[#E7EAF0] px-4 text-[14px] font-medium"
              >
                <ArrowLeft className="h-4 w-4" />
                Previous
              </button>
            )}
          </div>

          {step < WIZARD_STEP_META.length - 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] bg-[#263B63] px-5 text-[14px] font-semibold text-white hover:bg-[#1D2D4C]"
            >
              <span>Save and continue</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              disabled={missingRequired.length > 0}
              onClick={() => setConfirmSubmitOpen(true)}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] bg-[#263B63] px-6 text-[14px] font-semibold text-white hover:bg-[#1D2D4C] disabled:opacity-50"
            >
              <CheckCircle2 className="h-4 w-4" />
              Submit Case
            </button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmSubmitOpen}
        title="Submit New Death Case?"
        description={`Create and persist Case ${values.orderNo} for ${values.firstNames} ${values.lastName}?`}
        confirmLabel="Confirm & Submit"
        onConfirm={() => void handleFinalSubmit()}
        onCancel={() => setConfirmSubmitOpen(false)}
      />

      <ConfirmDialog
        open={cancelOpen}
        title="Cancel Registration?"
        description="Discard the current wizard session and return to Dashboard?"
        confirmLabel="Discard & Exit"
        variant="danger"
        onConfirm={() => {
          storageService.saveWizardDraft(null)
          setCancelOpen(false)
          onReturnDashboard()
        }}
        onCancel={() => setCancelOpen(false)}
      />
    </div>
  )
}
