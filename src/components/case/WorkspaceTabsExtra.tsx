import { useState } from 'react'
import {
  AlertTriangle,
  Archive,
  CheckCircle2,
  CheckSquare,
  Globe,
  Lock,
  Plus,
  RotateCcw,
  Star,
  Trash2,
  Truck,
  UserCheck,
  Users,
} from 'lucide-react'
import type {
  CaseTaskItem,
  ClientContactDetails,
  DeathCaseFormValues,
  DeathCaseRecord,
  FamilyContact,
  TransferScheduleDetails,
} from '../../types/case'
import { useData } from '../../contexts/DataContext'
import { useAuth } from '../../contexts/AuthContext'
import { useI18n } from '../../i18n'
import { Checkbox } from '../ui/Checkbox'
import { CollapsibleCard } from '../ui/CollapsibleCard'
import { DatePicker } from '../ui/DatePicker'
import { Field } from '../ui/Field'
import { SelectCombobox } from '../ui/SelectCombobox'
import { StatusBadge } from '../ui/StatusBadge'
import { TextArea, TextInput } from '../ui/TextInput'
import { TimePicker } from '../ui/TimePicker'
import { ProgressBar } from '../ui/FeedbackPrimitives'

/* ============================= OVERVIEW TAB ============================= */
export function OverviewTab({
  record,
  completionPercent,
  onArchive,
  onCloseCase,
  onReopen,
  onDelete,
  onToggleTask,
}: {
  record: DeathCaseRecord
  completionPercent: number
  onArchive: () => void
  onCloseCase: () => void
  onReopen: () => void
  onDelete: () => void
  onToggleTask: (taskId: string) => void
}) {
  const { t } = useI18n()
  const { canEdit, canDelete } = useAuth()
  const { cases } = useData()

  const pendingTasks = record.tasks.filter((tk) => !tk.completed)
  const unverifiedDocs = record.documents.filter((d) => !d.verified)
  const nonNaturalWarning =
    record.mannerOfDeath !== 'natural' && !record.nonNaturalAcknowledged

  const hasConflict = cases.some(
    (c) =>
      c.orderNo !== record.orderNo &&
      !c.archived &&
      c.status !== 'ST_CLOSED' &&
      c.transferDetails.pickupDate === record.transferDetails.pickupDate &&
      record.transferDetails.pickupDate !== '' &&
      (c.transferVehicle === record.transferVehicle ||
        (record.driver1 && (c.driver1 === record.driver1 || c.driver2 === record.driver1)))
  )

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5">
          <div className="text-[13px] font-medium text-slate-500">Current Status</div>
          <div className="mt-2">
            <StatusBadge status={record.status} />
          </div>
          <div className="mt-3">
            <ProgressBar value={completionPercent} label="Profile completion" />
          </div>
        </div>

        <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5">
          <div className="text-[13px] font-medium text-slate-500">Assigned Staff &amp; Branch</div>
          <div className="mt-2 text-[15px] font-semibold text-[#202939]">
            Worker: {record.caseWorker}
          </div>
          <div className="mt-1 text-[14px] text-slate-600">{record.branch}</div>
          <div className="mt-1 text-[14px] text-slate-500">
            Drivers: {record.driver1 || '—'} {record.driver2 ? `& ${record.driver2}` : ''}
          </div>
        </div>

        <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-5">
          <div className="text-[13px] font-medium text-slate-500">Pending Actions</div>
          <div className="mt-2 text-2xl font-bold text-[#202939]">
            {pendingTasks.length + unverifiedDocs.length}
          </div>
          <div className="mt-1 text-[14px] text-slate-600">
            {pendingTasks.length} open task(s) · {unverifiedDocs.length} unverified doc(s)
          </div>
        </div>
      </div>

      {(nonNaturalWarning || hasConflict || unverifiedDocs.length > 0) && (
        <div className="rounded-[12px] border border-amber-300 bg-amber-50 p-4 space-y-2 text-[14px] text-amber-950">
          <div className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4 text-amber-700" />
            <span>Operational Warnings</span>
          </div>
          {nonNaturalWarning && (
            <div>• {t('rules.nonNaturalWarning')}</div>
          )}
          {hasConflict && (
            <div>• Vehicle or driver double-booked on {record.transferDetails.pickupDate}.</div>
          )}
          {unverifiedDocs.length > 0 && (
            <div>• {unverifiedDocs.length} document(s) pending verification.</div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <CollapsibleCard title="Upcoming Tasks" icon={CheckSquare} defaultOpen={true}>
          {record.tasks.length === 0 ? (
            <p className="text-[14px] text-slate-500">No tasks recorded.</p>
          ) : (
            <div className="space-y-2">
              {record.tasks.map((tk) => (
                <label
                  key={tk.id}
                  className="flex min-h-[44px] cursor-pointer items-center justify-between gap-3 rounded-[9px] border border-[#E7EAF0] px-3 py-2 hover:bg-[#F7F8FA]"
                >
                  <span className="flex items-center gap-2.5 text-[14px]">
                    <input
                      type="checkbox"
                      disabled={!canEdit}
                      checked={tk.completed}
                      onChange={() => onToggleTask(tk.id)}
                    />
                    <span className={tk.completed ? 'line-through text-slate-400' : 'text-[#202939]'}>
                      {tk.title}
                    </span>
                  </span>
                  <span className="text-[13px] text-slate-500">{tk.dueDate}</span>
                </label>
              ))}
            </div>
          )}
        </CollapsibleCard>

        <CollapsibleCard title="Recent Updates & Lifecycle Actions" icon={Lock} defaultOpen={true}>
          <div className="space-y-2.5 mb-5">
            {record.history.slice(0, 4).map((h) => (
              <div key={h.id} className="rounded-[9px] bg-[#F7F8FA] px-3 py-2 text-[14px]">
                <div className="flex justify-between font-medium text-[#202939]">
                  <span>{h.action}</span>
                  <span className="text-[13px] text-slate-400">{h.timestamp}</span>
                </div>
                <div className="text-[13px] text-slate-600">{h.details}</div>
              </div>
            ))}
          </div>

          {canEdit && (
            <div className="flex flex-wrap gap-2 border-t border-[#E7EAF0] pt-4">
              {record.status !== 'ST_CLOSED' && record.status !== 'ST_ARCHIVED' && (
                <button
                  type="button"
                  onClick={onCloseCase}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] bg-[#263B63] px-3.5 text-[14px] font-medium text-white hover:bg-[#1D2D4C]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {t('actions.closeCase')}
                </button>
              )}
              {(record.status === 'ST_CLOSED' || record.archived) && (
                <button
                  type="button"
                  onClick={onReopen}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] border border-[#E7EAF0] bg-white px-3.5 text-[14px] font-medium text-[#202939] hover:bg-slate-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  {t('actions.reopen')}
                </button>
              )}
              {!record.archived && (
                <button
                  type="button"
                  onClick={onArchive}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] border border-[#E7EAF0] bg-white px-3.5 text-[14px] font-medium text-[#202939] hover:bg-slate-50"
                >
                  <Archive className="h-4 w-4" />
                  {t('actions.archive')}
                </button>
              )}
              {canDelete && (
                <button
                  type="button"
                  onClick={onDelete}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] border border-red-200 bg-red-50 px-3.5 text-[14px] font-medium text-[#B42318] hover:bg-red-100"
                >
                  <Trash2 className="h-4 w-4" />
                  {t('actions.delete')}
                </button>
              )}
            </div>
          )}
        </CollapsibleCard>
      </div>
    </div>
  )
}

/* ============================== CLIENT TAB ============================== */
export function ClientTab({
  masterValues,
  clientDetails,
  familyContacts,
  onUpdateMasterField,
  onUpdateClientDetails,
  onUpdateFamilyContacts,
}: {
  masterValues: DeathCaseFormValues
  clientDetails: ClientContactDetails
  familyContacts: FamilyContact[]
  onUpdateMasterField: (
    field: 'client' | 'relationship' | 'phoneHome' | 'phoneWork',
    value: string
  ) => void
  onUpdateClientDetails: (next: ClientContactDetails) => void
  onUpdateFamilyContacts: (next: FamilyContact[]) => void
}) {
  const { canEdit } = useAuth()
  const { dropdowns } = useData()
  const [newName, setNewName] = useState('')
  const [newRel, setNewRel] = useState('')
  const [newPhone, setNewPhone] = useState('')
  const [newEmail, setNewEmail] = useState('')

  const handleAddContact = () => {
    if (!newName.trim()) return
    const next: FamilyContact = {
      id: `fc-${Date.now()}`,
      name: newName.trim(),
      relationship: newRel || 'Relative',
      phone: newPhone.trim(),
      email: newEmail.trim(),
      preferredMethod: 'Phone',
      isPrimary: familyContacts.length === 0,
    }
    onUpdateFamilyContacts([...familyContacts, next])
    setNewName('')
    setNewRel('')
    setNewPhone('')
    setNewEmail('')
  }

  return (
    <div className="space-y-5">
      <CollapsibleCard
        title="Primary Client Contact & Identification"
        subtitle="Synchronized with Master Data client fields"
        icon={UserCheck}
        defaultOpen={true}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Field label="Client" required>
            <TextInput
              disabled={!canEdit}
              value={masterValues.client}
              onChange={(e) => onUpdateMasterField('client', e.target.value)}
            />
          </Field>
          <Field label="Relationship">
            <TextInput
              disabled={!canEdit}
              value={masterValues.relationship}
              onChange={(e) => onUpdateMasterField('relationship', e.target.value)}
            />
          </Field>
          <Field label="Preferred Contact Method">
            <SelectCombobox
              disabled={!canEdit}
              value={clientDetails.preferredContact}
              onChange={(v) =>
                onUpdateClientDetails({
                  ...clientDetails,
                  preferredContact: (v || 'Phone') as ClientContactDetails['preferredContact'],
                })
              }
              options={[
                { value: 'Phone', label: 'Phone' },
                { value: 'Email', label: 'Email' },
                { value: 'In-Person', label: 'In-Person' },
              ]}
              allowOther={false}
              allowClear={false}
              searchable={false}
            />
          </Field>
          <Field label="Phone Home">
            <TextInput
              disabled={!canEdit}
              value={masterValues.phoneHome}
              onChange={(e) => onUpdateMasterField('phoneHome', e.target.value)}
            />
          </Field>
          <Field label="Phone Work">
            <TextInput
              disabled={!canEdit}
              value={masterValues.phoneWork}
              onChange={(e) => onUpdateMasterField('phoneWork', e.target.value)}
            />
          </Field>
          <Field label="Mobile Phone">
            <TextInput
              disabled={!canEdit}
              value={clientDetails.mobilePhone}
              onChange={(e) =>
                onUpdateClientDetails({ ...clientDetails, mobilePhone: e.target.value })
              }
            />
          </Field>
          <Field label="Email">
            <TextInput
              disabled={!canEdit}
              value={clientDetails.email}
              onChange={(e) =>
                onUpdateClientDetails({ ...clientDetails, email: e.target.value })
              }
            />
          </Field>
          <Field label="Street Address">
            <TextInput
              disabled={!canEdit}
              value={clientDetails.streetAddress}
              onChange={(e) =>
                onUpdateClientDetails({ ...clientDetails, streetAddress: e.target.value })
              }
            />
          </Field>
          <Field label="ZIP / City">
            <TextInput
              disabled={!canEdit}
              value={clientDetails.zipCity}
              onChange={(e) =>
                onUpdateClientDetails({ ...clientDetails, zipCity: e.target.value })
              }
            />
          </Field>
          <Field label="ID Document Ref">
            <TextInput
              disabled={!canEdit}
              value={clientDetails.idDocumentNumber}
              onChange={(e) =>
                onUpdateClientDetails({ ...clientDetails, idDocumentNumber: e.target.value })
              }
            />
          </Field>
          <div className="md:col-span-2 flex items-end">
            <div className="w-full">
              <Checkbox
                id="poaSigned"
                disabled={!canEdit}
                label="Power of Attorney Signed"
                description="Authorization on file for civil registry & cemetery filings"
                checked={clientDetails.powerOfAttorneySigned}
                onChange={(checked) =>
                  onUpdateClientDetails({
                    ...clientDetails,
                    powerOfAttorneySigned: checked,
                  })
                }
              />
            </div>
          </div>
          <Field label="Client Notes" className="md:col-span-2 xl:col-span-3">
            <TextArea
              disabled={!canEdit}
              rows={2}
              value={clientDetails.clientNotes}
              onChange={(e) =>
                onUpdateClientDetails({ ...clientDetails, clientNotes: e.target.value })
              }
            />
          </Field>
        </div>
      </CollapsibleCard>

      <CollapsibleCard
        title="Family Contacts List"
        subtitle={`${familyContacts.length} family contact(s)`}
        icon={Users}
        defaultOpen={true}
      >
        {canEdit && (
          <div className="mb-4 grid grid-cols-1 gap-3 rounded-[10px] border border-[#E7EAF0] bg-[#F7F8FA] p-3 md:grid-cols-5 md:items-end">
            <Field label="Full Name">
              <TextInput
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Contact name"
              />
            </Field>
            <Field label="Relationship">
              <SelectCombobox
                value={newRel}
                onChange={setNewRel}
                options={dropdowns.relationship}
                placeholder="Relationship"
                allowOther={false}
              />
            </Field>
            <Field label="Phone">
              <TextInput
                value={newPhone}
                onChange={(e) => setNewPhone(e.target.value)}
                placeholder="+49 ..."
              />
            </Field>
            <Field label="Email">
              <TextInput
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="email@example.de"
              />
            </Field>
            <button
              type="button"
              disabled={!newName.trim()}
              onClick={handleAddContact}
              className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-[10px] bg-[#263B63] px-4 text-[14px] font-semibold text-white hover:bg-[#1D2D4C] disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              Add Contact
            </button>
          </div>
        )}

        <div className="divide-y divide-[#E7EAF0]">
          {familyContacts.map((fc) => (
            <div
              key={fc.id}
              className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex items-center gap-2 text-[15px] font-semibold text-[#202939]">
                  <span>{fc.name}</span>
                  {fc.isPrimary && (
                    <span className="inline-flex items-center gap-1 rounded bg-[#EEF3FA] px-2 py-0.5 text-[12px] font-semibold text-[#263B63]">
                      <Star className="h-3 w-3" />
                      Primary
                    </span>
                  )}
                </div>
                <div className="text-[14px] text-slate-500">
                  {fc.relationship} · {fc.phone || 'No phone'} · {fc.email || 'No email'}
                </div>
              </div>
              {canEdit && (
                <div className="flex items-center gap-2">
                  {!fc.isPrimary && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateFamilyContacts(
                          familyContacts.map((item) => ({
                            ...item,
                            isPrimary: item.id === fc.id,
                          }))
                        )
                      }
                      className="rounded-[8px] border border-[#E7EAF0] px-2.5 py-1.5 text-[13px] font-medium hover:bg-slate-50"
                    >
                      Set Primary
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateFamilyContacts(
                        familyContacts.filter((item) => item.id !== fc.id)
                      )
                    }
                    aria-label={`Remove ${fc.name}`}
                    className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-[#B42318]"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </CollapsibleCard>
    </div>
  )
}

/* ============================= TRANSFER TAB ============================= */
export function TransferTab({
  masterValues,
  transferDetails,
  onUpdateMasterField,
  onUpdateTransferDetails,
}: {
  masterValues: DeathCaseFormValues
  transferDetails: TransferScheduleDetails
  onUpdateMasterField: (
    field: 'transferVehicle' | 'driver1' | 'driver2' | 'coldRoomNumber',
    value: string
  ) => void
  onUpdateTransferDetails: (next: TransferScheduleDetails) => void
}) {
  const { canEdit } = useAuth()
  const { dropdowns, cases, addDropdownOption } = useData()

  const isInternational =
    transferDetails.transferType === 'International transfer'

  const conflicts = cases.filter(
    (c) =>
      c.orderNo !== masterValues.orderNo &&
      !c.archived &&
      c.status !== 'ST_CLOSED' &&
      c.transferDetails.pickupDate === transferDetails.pickupDate &&
      transferDetails.pickupDate !== '' &&
      ((masterValues.transferVehicle &&
        c.transferVehicle === masterValues.transferVehicle) ||
        (masterValues.driver1 &&
          (c.driver1 === masterValues.driver1 || c.driver2 === masterValues.driver1)))
  )

  return (
    <div className="space-y-5">
      {conflicts.length > 0 && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-[12px] border border-amber-300 bg-amber-50 p-4 text-[14px] text-amber-950"
        >
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-700" />
          <div>
            <strong>Scheduling Conflict Detected:</strong> Vehicle or driver is already booked on{' '}
            {transferDetails.pickupDate} for case(s){' '}
            {conflicts.map((c) => c.orderNo).join(', ')}.
          </div>
        </div>
      )}

      <CollapsibleCard
        title="Transfer Dispatch & Logistics"
        subtitle="Vehicle, drivers, cold room, and chain-of-custody status"
        icon={Truck}
        defaultOpen={true}
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Field label="Transfer Type">
            <SelectCombobox
              disabled={!canEdit}
              value={transferDetails.transferType}
              onChange={(val) =>
                onUpdateTransferDetails({ ...transferDetails, transferType: val })
              }
              options={dropdowns.transferType}
              onAddOther={(v) =>
                addDropdownOption('transferType', { value: v, label: v })
              }
            />
          </Field>

          <Field label="Transfer Status">
            <SelectCombobox
              disabled={!canEdit}
              value={transferDetails.transferStatus}
              onChange={(val) =>
                onUpdateTransferDetails({
                  ...transferDetails,
                  transferStatus: (val || 'Pending') as TransferScheduleDetails['transferStatus'],
                })
              }
              options={[
                { value: 'Pending', label: 'Pending' },
                { value: 'Scheduled', label: 'Scheduled' },
                { value: 'In Transit', label: 'In Transit' },
                { value: 'Completed', label: 'Completed' },
              ]}
              allowOther={false}
              searchable={false}
            />
          </Field>

          <Field label="Transfer Vehicle">
            <SelectCombobox
              disabled={!canEdit}
              value={masterValues.transferVehicle}
              onChange={(val) => onUpdateMasterField('transferVehicle', val)}
              options={dropdowns.transferVehicle}
              onAddOther={(v) =>
                addDropdownOption('transferVehicle', { value: v, label: v })
              }
            />
          </Field>

          <Field label="Driver 1">
            <SelectCombobox
              disabled={!canEdit}
              value={masterValues.driver1}
              onChange={(val) => onUpdateMasterField('driver1', val)}
              options={dropdowns.driver}
              onAddOther={(v) => addDropdownOption('driver', { value: v, label: v })}
            />
          </Field>

          <Field label="Driver 2">
            <SelectCombobox
              disabled={!canEdit}
              value={masterValues.driver2}
              onChange={(val) => onUpdateMasterField('driver2', val)}
              options={dropdowns.driver}
              onAddOther={(v) => addDropdownOption('driver', { value: v, label: v })}
            />
          </Field>

          <Field label="Cold Room No.">
            <SelectCombobox
              disabled={!canEdit}
              value={masterValues.coldRoomNumber}
              onChange={(val) => onUpdateMasterField('coldRoomNumber', val)}
              options={dropdowns.coldRoomNumber}
              onAddOther={(v) =>
                addDropdownOption('coldRoomNumber', { value: v, label: v })
              }
            />
          </Field>

          <Field label="Pickup Date">
            <DatePicker
              disabled={!canEdit}
              value={transferDetails.pickupDate}
              onChange={(val) =>
                onUpdateTransferDetails({ ...transferDetails, pickupDate: val })
              }
            />
          </Field>

          <Field label="Pickup Time">
            <TimePicker
              disabled={!canEdit}
              value={transferDetails.pickupTime}
              onChange={(val) =>
                onUpdateTransferDetails({ ...transferDetails, pickupTime: val })
              }
            />
          </Field>

          <Field label="Distance (km)">
            <TextInput
              disabled={!canEdit}
              type="number"
              min={0}
              value={String(transferDetails.distanceKm)}
              onChange={(e) =>
                onUpdateTransferDetails({
                  ...transferDetails,
                  distanceKm: Number(e.target.value) || 0,
                })
              }
              suffixText="km"
            />
          </Field>

          <Field label="Origin Location">
            <TextInput
              disabled={!canEdit}
              value={transferDetails.originFacility}
              onChange={(e) =>
                onUpdateTransferDetails({
                  ...transferDetails,
                  originFacility: e.target.value,
                })
              }
            />
          </Field>

          <Field label="Destination Location">
            <TextInput
              disabled={!canEdit}
              value={transferDetails.destinationFacility}
              onChange={(e) =>
                onUpdateTransferDetails({
                  ...transferDetails,
                  destinationFacility: e.target.value,
                })
              }
            />
          </Field>
        </div>

        {isInternational && (
          <div className="mt-5 rounded-[12px] border border-blue-200 bg-[#EEF3FA] p-4 space-y-3">
            <div className="flex items-center gap-2 text-[14px] font-semibold text-[#263B63]">
              <Globe className="h-4 w-4 text-[#4778C7]" />
              <span>
                International Transfer Details (Configurable / verify with administration)
              </span>
            </div>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label="Destination Country">
                <TextInput
                  disabled={!canEdit}
                  value={transferDetails.destinationCountry}
                  onChange={(e) =>
                    onUpdateTransferDetails({
                      ...transferDetails,
                      destinationCountry: e.target.value,
                    })
                  }
                  placeholder="Destination country"
                />
              </Field>
              <div className="flex items-end">
                <div className="w-full">
                  <Checkbox
                    id="intlDocsVerified"
                    disabled={!canEdit}
                    label="Jurisdiction & Consular Checklist Verified"
                    description="Requirements depend on jurisdiction; verify with administration"
                    checked={transferDetails.internationalDocsVerified}
                    onChange={(checked) =>
                      onUpdateTransferDetails({
                        ...transferDetails,
                        internationalDocsVerified: checked,
                      })
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <Checkbox
            id="hygienicCare"
            disabled={!canEdit}
            label="Hygienic Care Completed"
            checked={transferDetails.hygienicCareCompleted}
            onChange={(checked) =>
              onUpdateTransferDetails({
                ...transferDetails,
                hygienicCareCompleted: checked,
              })
            }
          />
          <Checkbox
            id="effectsLogged"
            disabled={!canEdit}
            label="Personal Effects Logged"
            checked={transferDetails.personalEffectsLogged}
            onChange={(checked) =>
              onUpdateTransferDetails({
                ...transferDetails,
                personalEffectsLogged: checked,
              })
            }
          />
        </div>
      </CollapsibleCard>
    </div>
  )
}

/* ============================== TASKS TAB =============================== */
export function TasksTab({
  tasks,
  onUpdateTasks,
}: {
  tasks: CaseTaskItem[]
  onUpdateTasks: (next: CaseTaskItem[]) => void
}) {
  const { canEdit } = useAuth()
  const [title, setTitle] = useState('')
  const [dueDate, setDueDate] = useState('2026-12-22')

  const handleAdd = () => {
    if (!title.trim()) return
    onUpdateTasks([
      ...tasks,
      {
        id: `tsk-${Date.now()}`,
        title: title.trim(),
        assignedTo: 'SBK',
        dueDate,
        completed: false,
        requiredForClose: false,
      },
    ])
    setTitle('')
  }

  return (
    <CollapsibleCard
      title="Case Completion Checklist"
      subtitle="Required items must be checked before closing the case (or overridden with confirmation)"
      icon={CheckSquare}
      defaultOpen={true}
    >
      {canEdit && (
        <div className="mb-4 grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
          <div className="md:col-span-6">
            <Field label="New Task">
              <TextInput
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Confirm floral delivery with chapel"
              />
            </Field>
          </div>
          <div className="md:col-span-3">
            <Field label="Due Date">
              <DatePicker value={dueDate} onChange={setDueDate} />
            </Field>
          </div>
          <div className="md:col-span-3">
            <button
              type="button"
              disabled={!title.trim()}
              onClick={handleAdd}
              className="flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-[10px] bg-[#263B63] px-4 text-[14px] font-semibold text-white hover:bg-[#1D2D4C] disabled:opacity-50"
            >
              <Plus className="h-4 w-4" />
              Add Task
            </button>
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        {tasks.map((tk) => (
          <div
            key={tk.id}
            className="flex flex-col gap-2 rounded-[10px] border border-[#E7EAF0] bg-[#F7F8FA]/60 p-3.5 sm:flex-row sm:items-center sm:justify-between"
          >
            <label className="flex cursor-pointer items-center gap-3 text-[15px]">
              <input
                type="checkbox"
                disabled={!canEdit}
                checked={tk.completed}
                onChange={() =>
                  onUpdateTasks(
                    tasks.map((item) =>
                      item.id === tk.id
                        ? { ...item, completed: !item.completed }
                        : item
                    )
                  )
                }
                className="h-4 w-4"
              />
              <span className={tk.completed ? 'line-through text-slate-400' : 'font-medium text-[#202939]'}>
                {tk.title}
              </span>
              {tk.requiredForClose && (
                <span className="rounded bg-blue-50 px-2 py-0.5 text-[12px] font-semibold text-[#263B63]">
                  Required
                </span>
              )}
            </label>
            <div className="flex items-center gap-3 text-[13px] text-slate-500">
              <span>Due: {tk.dueDate}</span>
              <span>Owner: {tk.assignedTo}</span>
              {canEdit && (
                <button
                  type="button"
                  onClick={() => onUpdateTasks(tasks.filter((x) => x.id !== tk.id))}
                  aria-label="Delete task"
                  className="rounded p-1 text-slate-400 hover:bg-red-50 hover:text-[#B42318]"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </CollapsibleCard>
  )
}
