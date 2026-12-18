import { Printer, X } from 'lucide-react'
import type { DeathCaseRecord } from '../../types/case'
import { useI18n } from '../../i18n'

interface PrintCaseModalProps {
  open: boolean
  record: DeathCaseRecord
  onClose: () => void
}

export function PrintCaseModal({ open, record, onClose }: PrintCaseModalProps) {
  const { formatCurrency, formatDate } = useI18n()
  if (!open) return null

  const netTotal = record.services.reduce(
    (sum, s) => sum + s.unitPrice * s.quantity,
    0
  )

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[1px]"
      role="dialog"
      aria-modal="true"
      aria-label="Printable Case Sheet"
    >
      <div className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-[14px] border border-[#E7EAF0] bg-white shadow-2xl">
        <div className="no-print flex items-center justify-between border-b border-[#E7EAF0] px-5 py-3.5">
          <div>
            <h3 className="text-[15px] font-semibold text-[#202939]">
              Printable Case Sheet · {record.orderNo}
            </h3>
            <p className="text-[13px] text-slate-500">
              Mock print preview via browser print dialog
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] bg-[#263B63] px-4 text-[14px] font-semibold text-white hover:bg-[#1D2D4C]"
            >
              <Printer className="h-4 w-4" />
              Print / Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close print preview"
              className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-[#202939]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="overflow-y-auto p-6 text-[14px] text-[#202939] space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7EAF0] pb-4">
            <div>
              <div className="text-lg font-bold text-[#263B63]">
                Death Case Management System
              </div>
              <div className="text-slate-500">
                Branch: {record.branch} · Cost Center: {record.costCenter || '—'} ·
                Worker: {record.caseWorker}
              </div>
            </div>
            <div className="text-right">
              <div className="font-semibold">Order #{record.orderNo}</div>
              <div className="text-slate-500">
                DeathCaseID: {record.deathCaseId ?? '(AutoNumber)'} · Status:{' '}
                {record.status}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-[10px] border border-[#E7EAF0] p-4 space-y-1">
              <div className="font-semibold text-[#263B63] mb-1.5">
                Deceased Information
              </div>
              <div>
                <strong>Name:</strong> {record.salutation} {record.title}{' '}
                {record.firstNames} {record.lastName}
              </div>
              <div>
                <strong>Birth Name:</strong> {record.birthName || '—'}
              </div>
              <div>
                <strong>DOB / Place:</strong> {formatDate(record.dateOfBirth)} ·{' '}
                {record.placeOfBirth || '—'}
              </div>
              <div>
                <strong>Nationality / Religion:</strong>{' '}
                {record.nationality || '—'} · {record.religion || '—'}
              </div>
              <div>
                <strong>Marital Status:</strong> {record.maritalStatus || '—'}
              </div>
              <div>
                <strong>Address:</strong> {record.lastAddress || '—'},{' '}
                {record.zipCity || '—'}
              </div>
            </div>

            <div className="rounded-[10px] border border-[#E7EAF0] p-4 space-y-1">
              <div className="font-semibold text-[#263B63] mb-1.5">
                Death Information
              </div>
              <div>
                <strong>Date / Time:</strong> {formatDate(record.dateOfDeath)}{' '}
                {record.timeOfDeath}
              </div>
              <div>
                <strong>Place:</strong> {record.placeType || '—'} —{' '}
                {record.placeAddress || '—'}
              </div>
              <div>
                <strong>Manner / Cert. no.:</strong> {record.mannerOfDeath} ·{' '}
                {record.certificateNumber || '—'}
              </div>
              <div>
                <strong>Physician:</strong> {record.physicianExamination || '—'}
              </div>
              <div>
                <strong>Registry Office:</strong> {record.registryOffice || '—'}
              </div>
              <div>
                <strong>Flags:</strong>{' '}
                {[
                  record.registryNotified && 'Registry_notified',
                  record.deathCertificateRequested && 'DeathCertRequested',
                  record.corpsePassRequired && 'CorpsePass_req',
                  record.churchDeregistration && 'Church_dereg',
                ]
                  .filter(Boolean)
                  .join(', ') || 'None'}
              </div>
            </div>

            <div className="rounded-[10px] border border-[#E7EAF0] p-4 space-y-1">
              <div className="font-semibold text-[#263B63] mb-1.5">
                Client / Funeral Information
              </div>
              <div>
                <strong>Client:</strong> {record.client || '—'} (
                {record.relationship || '—'})
              </div>
              <div>
                <strong>Phones:</strong> {record.phoneHome || '—'} /{' '}
                {record.phoneWork || '—'}
              </div>
              <div>
                <strong>Funeral / Cemetery:</strong> {record.funeralType || '—'}{' '}
                · {record.cemetery || '—'}
              </div>
              <div>
                <strong>Grave / Coffin:</strong> {record.graveType || '—'} ·{' '}
                {record.coffinItemNumber || '—'}
              </div>
              <div>
                <strong>Vehicle / Drivers:</strong>{' '}
                {record.transferVehicle || '—'} · {record.driver1 || '—'}{' '}
                {record.driver2 ? `/ ${record.driver2}` : ''}
              </div>
              <div>
                <strong>Cold Room:</strong> {record.coldRoomNumber || '—'}
              </div>
            </div>

            <div className="rounded-[10px] border border-[#E7EAF0] p-4 space-y-1">
              <div className="font-semibold text-[#263B63] mb-1.5">
                Billing Information
              </div>
              <div>
                <strong>Billing Type:</strong> {record.billingType || '—'}
              </div>
              <div>
                <strong>Invoice Recipient:</strong>{' '}
                {record.invoiceRecipient === '= Client'
                  ? record.client || '= Client'
                  : record.invoiceRecipient || '—'}
              </div>
              <div>
                <strong>VAT Code:</strong> {record.vatCode}%
              </div>
              <div>
                <strong>Services Net:</strong> {formatCurrency(netTotal)} ·{' '}
                <strong>Deposit:</strong>{' '}
                {formatCurrency(Number(record.deposit) || 0)}
              </div>
              <div>
                <strong>Remarks:</strong> {record.remarks || '—'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
