import {
  AlertTriangle,
  BriefcaseBusiness,
  CheckCircle2,
  FileHeart,
  ReceiptText,
  UserRound,
} from 'lucide-react'
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormSetValue,
  type UseFormWatch,
} from 'react-hook-form'
import type { DeathCaseFormValues, DeathCaseRecord, DropdownKey } from '../../types/case'
import { useData } from '../../contexts/DataContext'
import { useAuth } from '../../contexts/AuthContext'
import { useI18n } from '../../i18n'
import { Checkbox } from '../ui/Checkbox'
import { CollapsibleCard } from '../ui/CollapsibleCard'
import { DatePicker } from '../ui/DatePicker'
import { Field } from '../ui/Field'
import { SelectCombobox } from '../ui/SelectCombobox'
import { TextArea, TextInput } from '../ui/TextInput'
import { TimePicker } from '../ui/TimePicker'
import { HelpPanel } from '../ui/FeedbackPrimitives'

interface MasterDataTabProps {
  control: Control<DeathCaseFormValues>
  errors: FieldErrors<DeathCaseFormValues>
  watch: UseFormWatch<DeathCaseFormValues>
  setValue: UseFormSetValue<DeathCaseFormValues>
  nonNaturalAcknowledged: boolean
  onAcknowledgeNonNatural: () => void
  duplicateCase?: DeathCaseRecord
  onOpenExistingCase: (orderNo: string) => void
  submitAttempted: boolean
  onFocusField: (fieldName: string) => void
}

export function MasterDataTab({
  control,
  errors,
  watch,
  setValue,
  nonNaturalAcknowledged,
  onAcknowledgeNonNatural,
  duplicateCase,
  onOpenExistingCase,
  submitAttempted,
  onFocusField,
}: MasterDataTabProps) {
  const { t } = useI18n()
  const { canEdit } = useAuth()
  const { dropdowns, addDropdownOption, clients, cases } = useData()

  const watched = watch()
  const isNonNatural =
    Boolean(watched.mannerOfDeath) && watched.mannerOfDeath !== 'natural'
  const isCremation = watched.funeralType?.toLowerCase().includes('cremation')

  const handleOtherOption = (key: DropdownKey, newValue: string) => {
    addDropdownOption(key, { value: newValue, label: newValue })
  }

  // Age plausibility check (> 120 years)
  let ageWarning = false
  if (watched.dateOfBirth && watched.dateOfDeath) {
    const dob = new Date(watched.dateOfBirth)
    const dod = new Date(watched.dateOfDeath)
    if (!Number.isNaN(dob.getTime()) && !Number.isNaN(dod.getTime())) {
      const years = (dod.getTime() - dob.getTime()) / (365.25 * 24 * 60 * 60 * 1000)
      if (years > 120) ageWarning = true
    }
  }

  // Conditional Grave Type options for Cremation
  const graveOptions = isCremation
    ? dropdowns.graveType.filter((g) =>
        ['Urn grave', 'Urn wall niche', 'Anonymous grave', 'Community grave', 'Tree burial'].includes(
          g.value
        ) || g.custom
      )
    : dropdowns.graveType

  // Availability hint for drivers already scheduled on another active case
  const scheduledDrivers = new Set(
    cases
      .filter((c) => c.orderNo !== watched.orderNo && !c.archived && c.status !== 'ST_CLOSED')
      .flatMap((c) => [c.driver1, c.driver2])
      .filter(Boolean)
  )

  const driverOptionsWithHint = dropdowns.driver.map((d) => ({
    ...d,
    meta: scheduledDrivers.has(d.value) ? 'Assigned elsewhere' : d.meta,
  }))

  // Client options from directory
  const clientOptions = clients.map((c) => ({
    value: c.name,
    label: c.name,
    meta: c.id,
    description: `${c.relationshipDefault} · ${c.zipCity}`,
  }))

  const handleSelectClient = (clientName: string) => {
    setValue('client', clientName, { shouldDirty: true, shouldValidate: true })
    const match = clients.find((c) => c.name === clientName)
    if (match) {
      if (!watched.relationship) {
        setValue('relationship', match.relationshipDefault, { shouldDirty: true })
      }
      if (!watched.phoneHome) {
        setValue('phoneHome', match.phoneHome, { shouldDirty: true })
      }
      if (!watched.phoneWork) {
        setValue('phoneWork', match.phoneWork, { shouldDirty: true })
      }
    }
  }

  const errorEntries = Object.entries(errors).filter(
    ([, err]) => err && typeof err.message === 'string'
  )

  return (
    <div className="space-y-5">
      {/* Required legend */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-[14px]">
        <span className="font-semibold text-[#B42318]">
          {t('fields.requiredLegend')}
        </span>
        {!canEdit && (
          <span className="rounded-[7px] border border-amber-200 bg-amber-50 px-3 py-1 font-medium text-amber-900">
            Read-only Viewer Mode — editing disabled
          </span>
        )}
      </div>

      {/* Error Summary on Save */}
      {submitAttempted && errorEntries.length > 0 && (
        <div
          role="alert"
          aria-live="assertive"
          className="rounded-[12px] border border-red-300 bg-red-50 p-4 text-[14px] text-[#B42318]"
        >
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-5 w-5 shrink-0" />
            <span>
              Please fix {errorEntries.length} required or invalid field(s) before saving:
            </span>
          </div>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            {errorEntries.map(([fieldName, err]) => (
              <li key={fieldName}>
                <button
                  type="button"
                  onClick={() => onFocusField(fieldName)}
                  className="font-medium underline hover:text-red-900"
                >
                  {err?.message as string}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Rule 2: Non-Natural Manner of Death Warning Banner */}
      {isNonNatural && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-[12px] border border-amber-400 bg-amber-50 p-4 text-[15px] text-amber-950 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
            <div>
              <div className="font-semibold">{t('rules.nonNaturalWarning')}</div>
              <div className="mt-0.5 text-[14px] text-amber-900">
                Selected manner: <strong>{watched.mannerOfDeath}</strong>
              </div>
            </div>
          </div>
          {nonNaturalAcknowledged ? (
            <span className="inline-flex shrink-0 items-center gap-1.5 rounded-[8px] border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-[14px] font-semibold text-emerald-800">
              <CheckCircle2 className="h-4 w-4" />
              {t('rules.acknowledged')}
            </span>
          ) : (
            <button
              type="button"
              disabled={!canEdit}
              onClick={onAcknowledgeNonNatural}
              className="min-h-[44px] shrink-0 rounded-[9px] bg-amber-700 px-4 text-[14px] font-semibold text-white hover:bg-amber-800 disabled:opacity-50"
            >
              {t('rules.acknowledgeWarning')}
            </button>
          )}
        </div>
      )}

      {/* Duplicate Detection Banner */}
      {duplicateCase && (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-amber-300 bg-amber-50/70 p-4 text-[14px] text-amber-950"
        >
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-700" />
            <span>
              {t('rules.duplicateWarning')}{' '}
              <strong>
                ({duplicateCase.orderNo} · {duplicateCase.lastName},{' '}
                {duplicateCase.firstNames})
              </strong>
            </span>
          </div>
          <button
            type="button"
            onClick={() => onOpenExistingCase(duplicateCase.orderNo)}
            className="rounded-[8px] border border-amber-400 bg-white px-3 py-1.5 font-semibold text-amber-900 hover:bg-amber-100"
          >
            Open {duplicateCase.orderNo}
          </button>
        </div>
      )}

      {/* Plausible Age > 120 Warning */}
      {ageWarning && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-[12px] border border-amber-300 bg-amber-50 px-4 py-3 text-[14px] font-medium text-amber-900"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{t('rules.ageWarning')}</span>
        </div>
      )}

      {/* Card 1: Deceased Information */}
      <CollapsibleCard
        title={t('cards.deceased')}
        subtitle={t('cards.deceasedSub')}
        icon={UserRound}
        badge="12 fields"
        defaultOpen={true}
      >
        <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
          <Field
            label={t('fields.salutation')}
            htmlFor="salutation"
            required
            error={errors.salutation?.message}
          >
            <Controller
              name="salutation"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="salutation"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={dropdowns.salutation}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleOtherOption('salutation', val)}
                  hasError={Boolean(errors.salutation)}
                />
              )}
            />
          </Field>

          <Field label={t('fields.title')} htmlFor="title" error={errors.title?.message}>
            <Controller
              name="title"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="title"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={dropdowns.title}
                  placeholder="(none)"
                  onAddOther={(val) => handleOtherOption('title', val)}
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.lastName')}
            htmlFor="lastName"
            required
            error={errors.lastName?.message}
          >
            <Controller
              name="lastName"
              control={control}
              render={({ field }) => (
                <TextInput
                  id="lastName"
                  disabled={!canEdit}
                  {...field}
                  placeholder="e.g. Baumann"
                  hasError={Boolean(errors.lastName)}
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.firstNames')}
            htmlFor="firstNames"
            required
            error={errors.firstNames?.message}
          >
            <Controller
              name="firstNames"
              control={control}
              render={({ field }) => (
                <TextInput
                  id="firstNames"
                  disabled={!canEdit}
                  {...field}
                  placeholder="e.g. Friedrich Wilhelm"
                  hasError={Boolean(errors.firstNames)}
                />
              )}
            />
          </Field>

          <Field label={t('fields.birthName')} htmlFor="birthName">
            <Controller
              name="birthName"
              control={control}
              render={({ field }) => (
                <TextInput
                  id="birthName"
                  disabled={!canEdit}
                  {...field}
                  placeholder="Maiden or former surname"
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.dateOfBirth')}
            htmlFor="dateOfBirth"
            required
            error={errors.dateOfBirth?.message}
          >
            <Controller
              name="dateOfBirth"
              control={control}
              render={({ field }) => (
                <DatePicker
                  id="dateOfBirth"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  hasError={Boolean(errors.dateOfBirth)}
                />
              )}
            />
          </Field>

          <Field label={t('fields.placeOfBirth')} htmlFor="placeOfBirth">
            <Controller
              name="placeOfBirth"
              control={control}
              render={({ field }) => (
                <TextInput
                  id="placeOfBirth"
                  disabled={!canEdit}
                  {...field}
                  placeholder="City or municipality"
                />
              )}
            />
          </Field>

          <Field label={t('fields.nationality')} htmlFor="nationality">
            <Controller
              name="nationality"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="nationality"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={dropdowns.nationality}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleOtherOption('nationality', val)}
                />
              )}
            />
          </Field>

          <Field label={t('fields.religion')} htmlFor="religion">
            <Controller
              name="religion"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="religion"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={dropdowns.religion}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleOtherOption('religion', val)}
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.maritalStatus')}
            htmlFor="maritalStatus"
            required
            error={errors.maritalStatus?.message}
          >
            <Controller
              name="maritalStatus"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="maritalStatus"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={dropdowns.maritalStatus}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleOtherOption('maritalStatus', val)}
                  hasError={Boolean(errors.maritalStatus)}
                />
              )}
            />
          </Field>

          <Field label={t('fields.lastAddress')} htmlFor="lastAddress">
            <Controller
              name="lastAddress"
              control={control}
              render={({ field }) => (
                <TextInput
                  id="lastAddress"
                  disabled={!canEdit}
                  {...field}
                  placeholder="Street and house number"
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.zipCity')}
            htmlFor="zipCity"
            error={errors.zipCity?.message}
          >
            <Controller
              name="zipCity"
              control={control}
              render={({ field }) => (
                <TextInput
                  id="zipCity"
                  disabled={!canEdit}
                  {...field}
                  placeholder="e.g. 14050 Berlin"
                  hasError={Boolean(errors.zipCity)}
                />
              )}
            />
          </Field>
        </div>
      </CollapsibleCard>

      {/* Card 2: Death Information */}
      <CollapsibleCard
        title={t('cards.death')}
        subtitle={t('cards.deathSub')}
        icon={FileHeart}
        badge="8 fields · 4 checkboxes"
        defaultOpen={true}
      >
        <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
          <Field
            label={t('fields.dateOfDeath')}
            htmlFor="dateOfDeath"
            required
            helpText={t('help.dateOfDeath')}
            error={errors.dateOfDeath?.message}
          >
            <Controller
              name="dateOfDeath"
              control={control}
              render={({ field }) => (
                <DatePicker
                  id="dateOfDeath"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  hasError={Boolean(errors.dateOfDeath)}
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.timeOfDeath')}
            htmlFor="timeOfDeath"
            error={errors.timeOfDeath?.message}
          >
            <Controller
              name="timeOfDeath"
              control={control}
              render={({ field }) => (
                <TimePicker
                  id="timeOfDeath"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  hasError={Boolean(errors.timeOfDeath)}
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.placeType')}
            htmlFor="placeType"
            required
            error={errors.placeType?.message}
          >
            <Controller
              name="placeType"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="placeType"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={dropdowns.placeType}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleOtherOption('placeType', val)}
                  hasError={Boolean(errors.placeType)}
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.placeAddress')}
            htmlFor="placeAddress"
            className="md:col-span-2"
          >
            <Controller
              name="placeAddress"
              control={control}
              render={({ field }) => (
                <TextInput
                  id="placeAddress"
                  disabled={!canEdit}
                  {...field}
                  placeholder="Hospital ward, care home, or street address"
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.mannerOfDeath')}
            htmlFor="mannerOfDeath"
            required
            helpText={t('help.mannerOfDeath')}
            error={errors.mannerOfDeath?.message}
          >
            <Controller
              name="mannerOfDeath"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="mannerOfDeath"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={dropdowns.mannerOfDeath}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleOtherOption('mannerOfDeath', val)}
                  hasError={Boolean(errors.mannerOfDeath)}
                />
              )}
            />
          </Field>

          <Field label={t('fields.certificateNumber')} htmlFor="certificateNumber">
            <Controller
              name="certificateNumber"
              control={control}
              render={({ field }) => (
                <TextInput
                  id="certificateNumber"
                  disabled={!canEdit}
                  {...field}
                  placeholder="e.g. CERT-2026-88412"
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.physicianExamination')}
            htmlFor="physicianExamination"
          >
            <Controller
              name="physicianExamination"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="physicianExamination"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={dropdowns.physicianExamination}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleOtherOption('physicianExamination', val)}
                />
              )}
            />
          </Field>

          <Field label={t('fields.registryOffice')} htmlFor="registryOffice">
            <Controller
              name="registryOffice"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="registryOffice"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={dropdowns.registryOffice}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleOtherOption('registryOffice', val)}
                />
              )}
            />
          </Field>
        </div>

        <div className="mt-5 border-t border-[#E7EAF0] pt-4">
          <div className="mb-3 text-[13px] font-semibold uppercase tracking-wider text-slate-500">
            Registry &amp; Regulatory Checkboxes
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
            <Controller
              name="registryNotified"
              control={control}
              render={({ field }) => (
                <Checkbox
                  id="registryNotified"
                  disabled={!canEdit}
                  label={t('fields.registryNotified')}
                  description="Civil registry office notified"
                  checked={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <Controller
              name="deathCertificateRequested"
              control={control}
              render={({ field }) => (
                <Checkbox
                  id="deathCertificateRequested"
                  disabled={!canEdit}
                  label={t('fields.deathCertificateRequested')}
                  description="Official certificate copies ordered"
                  checked={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <Controller
              name="corpsePassRequired"
              control={control}
              render={({ field }) => (
                <Checkbox
                  id="corpsePassRequired"
                  disabled={!canEdit}
                  label={t('fields.corpsePassRequired')}
                  description="Cross-border permit (verify jurisdiction)"
                  checked={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <Controller
              name="churchDeregistration"
              control={control}
              render={({ field }) => (
                <Checkbox
                  id="churchDeregistration"
                  disabled={!canEdit}
                  label={t('fields.churchDeregistration')}
                  description="Church / parish deregistration notice"
                  checked={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </div>
        </div>
      </CollapsibleCard>

      {/* Card 3: Client / Funeral Information */}
      <CollapsibleCard
        title={t('cards.clientFuneral')}
        subtitle={t('cards.clientFuneralSub')}
        icon={BriefcaseBusiness}
        badge="13 fields"
        defaultOpen={true}
      >
        <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
          <Field
            label={t('fields.client')}
            htmlFor="client"
            required
            error={errors.client?.message}
          >
            <Controller
              name="client"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="client"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={handleSelectClient}
                  options={clientOptions}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleSelectClient(val)}
                  hasError={Boolean(errors.client)}
                />
              )}
            />
          </Field>

          <Field label={t('fields.relationship')} htmlFor="relationship">
            <Controller
              name="relationship"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="relationship"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={dropdowns.relationship}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleOtherOption('relationship', val)}
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.phoneHome')}
            htmlFor="phoneHome"
            error={errors.phoneHome?.message}
          >
            <Controller
              name="phoneHome"
              control={control}
              render={({ field }) => (
                <TextInput
                  id="phoneHome"
                  disabled={!canEdit}
                  type="tel"
                  {...field}
                  placeholder="+49 30 ..."
                  hasError={Boolean(errors.phoneHome)}
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.phoneWork')}
            htmlFor="phoneWork"
            error={errors.phoneWork?.message}
          >
            <Controller
              name="phoneWork"
              control={control}
              render={({ field }) => (
                <TextInput
                  id="phoneWork"
                  disabled={!canEdit}
                  type="tel"
                  {...field}
                  placeholder="+49 30 ..."
                  hasError={Boolean(errors.phoneWork)}
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.funeralType')}
            htmlFor="funeralType"
            required
            error={errors.funeralType?.message}
          >
            <Controller
              name="funeralType"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="funeralType"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={dropdowns.funeralType}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleOtherOption('funeralType', val)}
                  hasError={Boolean(errors.funeralType)}
                />
              )}
            />
          </Field>

          <Field label={t('fields.cemetery')} htmlFor="cemetery">
            <Controller
              name="cemetery"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="cemetery"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={dropdowns.cemetery}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleOtherOption('cemetery', val)}
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.graveType')}
            htmlFor="graveType"
            hint={
              isCremation
                ? 'Filtered to urn & woodland options for Cremation'
                : undefined
            }
          >
            <Controller
              name="graveType"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="graveType"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={graveOptions}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleOtherOption('graveType', val)}
                />
              )}
            />
          </Field>

          <Field label={t('fields.coffinItemNumber')} htmlFor="coffinItemNumber">
            <Controller
              name="coffinItemNumber"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="coffinItemNumber"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={dropdowns.coffinItemNumber}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleOtherOption('coffinItemNumber', val)}
                />
              )}
            />
          </Field>

          <Field label={t('fields.transferVehicle')} htmlFor="transferVehicle">
            <Controller
              name="transferVehicle"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="transferVehicle"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={dropdowns.transferVehicle}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleOtherOption('transferVehicle', val)}
                />
              )}
            />
          </Field>

          <Field label={t('fields.driver1')} htmlFor="driver1">
            <Controller
              name="driver1"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="driver1"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={driverOptionsWithHint}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleOtherOption('driver', val)}
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.driver2')}
            htmlFor="driver2"
            error={errors.driver2?.message}
          >
            <Controller
              name="driver2"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="driver2"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={driverOptionsWithHint}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleOtherOption('driver', val)}
                  hasError={Boolean(errors.driver2)}
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.coldRoomNumber')}
            htmlFor="coldRoomNumber"
            helpText={t('help.coldRoom')}
          >
            <Controller
              name="coldRoomNumber"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="coldRoomNumber"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={dropdowns.coldRoomNumber}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleOtherOption('coldRoomNumber', val)}
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.billingType')}
            htmlFor="billingType"
            required
            error={errors.billingType?.message}
          >
            <Controller
              name="billingType"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="billingType"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={dropdowns.billingType}
                  placeholder={t('fields.pleaseSelect')}
                  onAddOther={(val) => handleOtherOption('billingType', val)}
                  hasError={Boolean(errors.billingType)}
                />
              )}
            />
          </Field>
        </div>
      </CollapsibleCard>

      {/* Card 4: Billing Information */}
      <CollapsibleCard
        title={t('cards.billing')}
        subtitle={t('cards.billingSub')}
        icon={ReceiptText}
        badge="4 fields"
        defaultOpen={true}
      >
        <div className="mb-4">
          <HelpPanel
            title="Billing & Save & New Rules"
            purpose="Sets the invoice recipient, VAT rate, and any advance deposit."
            requiredInfo="Invoice recipient and VAT code must be completed before Save & New is enabled."
            whyNeeded="Prevents unfinished billing records from being skipped during rapid case intake."
            example="Invoice recipient: = Client, VAT code: 19, Deposit: 1500.00 €"
          />
        </div>

        <div className="grid grid-cols-1 gap-x-5 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
          <Field
            label={t('fields.invoiceRecipient')}
            htmlFor="invoiceRecipient"
            error={errors.invoiceRecipient?.message}
          >
            <Controller
              name="invoiceRecipient"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="invoiceRecipient"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={dropdowns.invoiceRecipient}
                  placeholder="= Client"
                  onAddOther={(val) => handleOtherOption('invoiceRecipient', val)}
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.vatCode')}
            htmlFor="vatCode"
            required
            helpText={t('help.vatCode')}
            error={errors.vatCode?.message}
          >
            <Controller
              name="vatCode"
              control={control}
              render={({ field }) => (
                <SelectCombobox
                  id="vatCode"
                  disabled={!canEdit}
                  value={field.value}
                  onChange={field.onChange}
                  options={dropdowns.vatCode}
                  placeholder="19"
                  onAddOther={(val) => handleOtherOption('vatCode', val)}
                  hasError={Boolean(errors.vatCode)}
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.deposit')}
            htmlFor="deposit"
            error={errors.deposit?.message}
          >
            <Controller
              name="deposit"
              control={control}
              render={({ field }) => (
                <TextInput
                  id="deposit"
                  disabled={!canEdit}
                  {...field}
                  suffixText="€"
                  placeholder="0.00"
                  inputMode="decimal"
                  hasError={Boolean(errors.deposit)}
                />
              )}
            />
          </Field>

          <Field
            label={t('fields.remarks')}
            htmlFor="remarks"
            className="md:col-span-2 xl:col-span-3"
          >
            <Controller
              name="remarks"
              control={control}
              render={({ field }) => (
                <TextArea
                  id="remarks"
                  disabled={!canEdit}
                  rows={3}
                  {...field}
                  placeholder="Ceremony remarks, special instructions, or billing notes..."
                />
              )}
            />
          </Field>
        </div>
      </CollapsibleCard>
    </div>
  )
}
