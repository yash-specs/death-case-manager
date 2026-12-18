import { useState } from 'react'
import {
  CheckCircle2,
  Download,
  Eye,
  FileCheck2,
  FileUp,
  History,
  PackageCheck,
  Plus,
  Receipt,
  ShieldCheck,
  Trash2,
} from 'lucide-react'
import type {
  CaseDocumentItem,
  CaseHistoryEntry,
  CaseServiceItem,
  DeathCaseFormValues,
  DeathCaseRecord,
} from '../../types/case'
import { useData } from '../../contexts/DataContext'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { useI18n } from '../../i18n'
import { CollapsibleCard } from '../ui/CollapsibleCard'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Field } from '../ui/Field'
import { Modal, ProgressBar } from '../ui/FeedbackPrimitives'
import { SelectCombobox } from '../ui/SelectCombobox'
import { TextInput } from '../ui/TextInput'

/* ============================= SERVICES TAB ============================= */
export function ServicesTab({
  services,
  onUpdateServices,
}: {
  services: CaseServiceItem[]
  onUpdateServices: (next: CaseServiceItem[]) => void
}) {
  const { canEdit } = useAuth()
  const { catalog } = useData()
  const { formatCurrency } = useI18n()
  const [selectedCode, setSelectedCode] = useState('')
  const [quantity, setQuantity] = useState('1')

  const activeCatalog = catalog.filter((c) => c.active)
  const netSubtotal = services.reduce(
    (sum, s) => sum + s.unitPrice * s.quantity,
    0
  )

  const handleAdd = () => {
    const item = activeCatalog.find((c) => c.itemCode === selectedCode)
    if (!item) return
    const qty = Math.max(1, Number(quantity) || 1)
    onUpdateServices([
      ...services,
      {
        id: `srv-${Date.now()}`,
        itemCode: item.itemCode,
        name: item.name,
        category: item.category,
        quantity: qty,
        unitPrice: item.unitPrice,
        vatRate: item.vatRate,
      },
    ])
    setSelectedCode('')
    setQuantity('1')
  }

  return (
    <div className="space-y-5">
      {canEdit && (
        <CollapsibleCard
          title="Add Service or Merchandise"
          subtitle="Select standardized items from the service catalogue"
          icon={PackageCheck}
          defaultOpen={true}
        >
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
            <div className="md:col-span-7">
              <Field label="Catalogue Item">
                <SelectCombobox
                  value={selectedCode}
                  onChange={setSelectedCode}
                  options={activeCatalog.map((c) => ({
                    value: c.itemCode,
                    label: `${c.itemCode} — ${c.name}`,
                    meta: formatCurrency(c.unitPrice),
                    description: `${c.category} · ${c.unit}`,
                  }))}
                  placeholder="Select service, coffin, music, or transfer..."
                  allowOther={false}
                />
              </Field>
            </div>
            <div className="md:col-span-2">
              <Field label="Quantity">
                <TextInput
                  type="number"
                  min={1}
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
              </Field>
            </div>
            <div className="md:col-span-3">
              <button
                type="button"
                disabled={!selectedCode}
                onClick={handleAdd}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-[10px] bg-[#263B63] px-4 text-[14px] font-semibold text-white hover:bg-[#1D2D4C] disabled:opacity-50"
              >
                <Plus className="h-4 w-4" />
                Add Item
              </button>
            </div>
          </div>
        </CollapsibleCard>
      )}

      <CollapsibleCard
        title="Assigned Case Services"
        subtitle={`${services.length} item(s) · Running net total ${formatCurrency(netSubtotal)}`}
        icon={PackageCheck}
        defaultOpen={true}
      >
        {services.length === 0 ? (
          <p className="py-4 text-center text-[14px] text-slate-500">
            No services assigned yet.
          </p>
        ) : (
          <div className="space-y-3">
            <div className="hidden overflow-x-auto md:block">
              <table className="w-full text-left text-[14px]">
                <thead>
                  <tr className="border-b border-[#E7EAF0] text-[13px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="pb-2.5 pr-3">Code</th>
                    <th className="pb-2.5 pr-3">Item</th>
                    <th className="pb-2.5 pr-3">Category</th>
                    <th className="pb-2.5 pr-3 text-right">Unit Price</th>
                    <th className="pb-2.5 pr-3 text-center">Qty</th>
                    <th className="pb-2.5 pr-3 text-right">Line Net</th>
                    {canEdit && <th className="pb-2.5 text-right"></th>}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E7EAF0]">
                  {services.map((s) => (
                    <tr key={s.id}>
                      <td className="py-3 pr-3 font-mono font-semibold text-[#263B63]">
                        {s.itemCode}
                      </td>
                      <td className="py-3 pr-3 font-medium text-[#202939]">
                        {s.name}
                      </td>
                      <td className="py-3 pr-3 text-slate-500">{s.category}</td>
                      <td className="py-3 pr-3 text-right">
                        {formatCurrency(s.unitPrice)}
                      </td>
                      <td className="py-3 pr-3 text-center">
                        <input
                          type="number"
                          min={1}
                          disabled={!canEdit}
                          value={s.quantity}
                          onChange={(e) =>
                            onUpdateServices(
                              services.map((x) =>
                                x.id === s.id
                                  ? { ...x, quantity: Math.max(1, Number(e.target.value) || 1) }
                                  : x
                              )
                            )
                          }
                          className="h-9 w-16 rounded-lg border border-[#E7EAF0] text-center"
                        />
                      </td>
                      <td className="py-3 pr-3 text-right font-semibold">
                        {formatCurrency(s.unitPrice * s.quantity)}
                      </td>
                      {canEdit && (
                        <td className="py-3 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              onUpdateServices(services.filter((x) => x.id !== s.id))
                            }
                            aria-label={`Remove ${s.name}`}
                            className="rounded p-1.5 text-slate-400 hover:bg-red-50 hover:text-[#B42318]"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="space-y-2.5 md:hidden">
              {services.map((s) => (
                <div
                  key={s.id}
                  className="rounded-[10px] border border-[#E7EAF0] bg-[#F7F8FA] p-3.5"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="font-mono text-[13px] font-semibold text-[#263B63]">
                        {s.itemCode}
                      </div>
                      <div className="text-[15px] font-medium text-[#202939]">
                        {s.name}
                      </div>
                    </div>
                    {canEdit && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateServices(services.filter((x) => x.id !== s.id))
                        }
                        className="p-1.5 text-[#B42318]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[14px]">
                    <span>Qty: {s.quantity}</span>
                    <span className="font-semibold">
                      {formatCurrency(s.unitPrice * s.quantity)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </CollapsibleCard>
    </div>
  )
}

/* ============================= BILLING TAB ============================== */
export function BillingTab({
  record,
  masterValues,
  onCreateInvoice,
}: {
  record: DeathCaseRecord
  masterValues: DeathCaseFormValues
  onCreateInvoice: () => void
}) {
  const { canEdit } = useAuth()
  const { invoices, payments, dropdowns, recordPayment } = useData()
  const { addToast } = useToast()
  const { formatCurrency, formatDate } = useI18n()

  const [payModalOpen, setPayModalOpen] = useState(false)
  const [payAmount, setPayAmount] = useState('')
  const [payMethod, setPayMethod] = useState('Bank transfer')

  const netTotal = record.services.reduce(
    (sum, s) => sum + s.unitPrice * s.quantity,
    0
  )
  const vatRate = (Number(masterValues.vatCode) || 19) / 100
  const vatAmount = netTotal * vatRate
  const grossTotal = netTotal + vatAmount
  const deposit = Number((masterValues.deposit || '0').replace(',', '.')) || 0

  const caseInvoices = invoices.filter((i) => i.caseNumber === record.orderNo)
  const casePayments = payments.filter((p) => p.caseNumber === record.orderNo)
  const latestInv = caseInvoices[0]
  const balance = latestInv
    ? latestInv.balanceDue
    : Math.max(0, grossTotal - deposit)

  const handleRecordPayment = () => {
    if (!latestInv) return
    const amt = Number(payAmount)
    if (Number.isNaN(amt) || amt <= 0) return
    recordPayment(latestInv.id, amt, payMethod, masterValues.caseWorker || 'SBK')
    setPayModalOpen(false)
    setPayAmount('')
    addToast({
      type: 'success',
      title: 'Payment Recorded',
      description: `${formatCurrency(amt)} logged via ${payMethod}.`,
    })
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-4">
          <div className="text-[13px] text-slate-500">Net Services Total</div>
          <div className="mt-1 text-xl font-bold text-[#202939]">
            {formatCurrency(netTotal)}
          </div>
        </div>
        <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-4">
          <div className="text-[13px] text-slate-500">
            VAT ({Math.round(vatRate * 100)}%)
          </div>
          <div className="mt-1 text-xl font-bold text-[#202939]">
            {formatCurrency(vatAmount)}
          </div>
        </div>
        <div className="rounded-[12px] border border-[#E7EAF0] bg-white p-4">
          <div className="text-[13px] text-slate-500">Deposit</div>
          <div className="mt-1 text-xl font-bold text-emerald-700">
            -{formatCurrency(deposit)}
          </div>
        </div>
        <div className="rounded-[12px] border border-[#263B63]/20 bg-[#EEF3FA] p-4">
          <div className="text-[13px] font-semibold text-[#263B63]">
            Balance Due
          </div>
          <div className="mt-1 text-xl font-bold text-[#263B63]">
            {formatCurrency(balance)}
          </div>
        </div>
      </div>

      <CollapsibleCard
        title="Invoices & Payments"
        subtitle={`Recipient: ${
          masterValues.invoiceRecipient === '= Client'
            ? masterValues.client || 'Client'
            : masterValues.invoiceRecipient || '—'
        } · Billing Type: ${masterValues.billingType}`}
        icon={Receipt}
        defaultOpen={true}
      >
        {canEdit && (
          <div className="mb-4 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={onCreateInvoice}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] bg-[#263B63] px-4 text-[14px] font-semibold text-white hover:bg-[#1D2D4C]"
            >
              <Receipt className="h-4 w-4" />
              {latestInv ? 'Regenerate Invoice' : 'Create Invoice'}
            </button>
            {latestInv && latestInv.balanceDue > 0 && (
              <button
                type="button"
                onClick={() => {
                  setPayAmount(String(latestInv.balanceDue))
                  setPayModalOpen(true)
                }}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-[10px] border border-[#4778C7]/40 bg-[#F4F7FC] px-4 text-[14px] font-semibold text-[#263B63]"
              >
                <Plus className="h-4 w-4" />
                Record Payment
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          <div>
            <h3 className="mb-2 text-[14px] font-semibold text-[#202939]">
              Case Invoices ({caseInvoices.length})
            </h3>
            {caseInvoices.length === 0 ? (
              <p className="rounded-[9px] border border-dashed border-[#E7EAF0] p-4 text-[14px] text-slate-500">
                No invoice issued yet. Click Create Invoice above.
              </p>
            ) : (
              <div className="space-y-2">
                {caseInvoices.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between rounded-[10px] border border-[#E7EAF0] bg-[#F7F8FA] p-3.5 text-[14px]"
                  >
                    <div>
                      <div className="font-semibold text-[#263B63]">
                        {inv.invoiceNumber}
                      </div>
                      <div className="text-[13px] text-slate-500">
                        Issued {formatDate(inv.issuedDate)} · Gross{' '}
                        {formatCurrency(inv.grossTotal)}
                      </div>
                    </div>
                    <span className="rounded-[7px] border border-[#E7EAF0] bg-white px-2.5 py-1 text-[13px] font-semibold">
                      {inv.paymentStatus}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h3 className="mb-2 text-[14px] font-semibold text-[#202939]">
              Recorded Payments ({casePayments.length})
            </h3>
            {casePayments.length === 0 ? (
              <p className="rounded-[9px] border border-dashed border-[#E7EAF0] p-4 text-[14px] text-slate-500">
                No payments recorded yet.
              </p>
            ) : (
              <div className="space-y-2">
                {casePayments.map((p) => (
                  <div
                    key={p.id}
                    className="flex items-center justify-between rounded-[10px] border border-[#E7EAF0] bg-[#F7F8FA] p-3.5 text-[14px]"
                  >
                    <div>
                      <div className="font-semibold text-emerald-800">
                        {formatCurrency(p.amount)}
                      </div>
                      <div className="text-[13px] text-slate-500">
                        {p.method} · {formatDate(p.date)} · {p.reference}
                      </div>
                    </div>
                    <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </CollapsibleCard>

      <Modal
        open={payModalOpen}
        title="Record Payment"
        subtitle={latestInv ? `${latestInv.invoiceNumber} · Balance ${formatCurrency(latestInv.balanceDue)}` : undefined}
        onClose={() => setPayModalOpen(false)}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <Field label="Amount (EUR)" required>
            <TextInput
              type="number"
              step="0.01"
              value={payAmount}
              onChange={(e) => setPayAmount(e.target.value)}
            />
          </Field>
          <Field label="Payment Method" required>
            <SelectCombobox
              value={payMethod}
              onChange={setPayMethod}
              options={dropdowns.paymentMethod}
              allowOther={false}
              searchable={false}
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setPayModalOpen(false)}
              className="min-h-[44px] rounded-[10px] border border-[#E7EAF0] px-4 text-[14px] font-medium"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleRecordPayment}
              className="min-h-[44px] rounded-[10px] bg-[#263B63] px-5 text-[14px] font-semibold text-white"
            >
              Save Payment
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

/* ============================ DOCUMENTS TAB ============================= */
export function DocumentsTab({
  documents,
  caseOrderNo,
  onUpdateDocuments,
}: {
  documents: CaseDocumentItem[]
  caseOrderNo: string
  onUpdateDocuments: (next: CaseDocumentItem[]) => void
}) {
  const { canEdit } = useAuth()
  const { dropdowns } = useData()
  const { addToast } = useToast()

  const [category, setCategory] = useState('Death certificate')
  const [title, setTitle] = useState('')
  const [uploadProgress, setUploadProgress] = useState<number | null>(null)
  const [previewDoc, setPreviewDoc] = useState<CaseDocumentItem | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<CaseDocumentItem | null>(null)

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return
    setUploadProgress(25)
    window.setTimeout(() => setUploadProgress(70), 180)
    window.setTimeout(() => {
      const nextDoc: CaseDocumentItem = {
        id: `doc-${Date.now()}`,
        title: title.trim() || file.name,
        category,
        verified: false,
        status: 'Submitted',
        uploadedAt: new Date().toLocaleString('en-GB', { hour12: false }),
        owner: 'SBK',
        fileSize: `${Math.max(1, Math.round(file.size / 1024))} KB`,
        fileName: file.name,
        previewText: `Uploaded file "${file.name}" (${category}) for Case ${caseOrderNo}.`,
      }
      onUpdateDocuments([nextDoc, ...documents])
      setUploadProgress(null)
      setTitle('')
      addToast({
        type: 'success',
        title: 'Document Uploaded',
        description: `${nextDoc.title} saved to case records.`,
      })
    }, 360)
  }

  const handleDownload = (doc: CaseDocumentItem) => {
    const content = doc.previewText || `${doc.title}\nCategory: ${doc.category}\nCase: ${caseOrderNo}`
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = doc.fileName || `${doc.title.replace(/\s+/g, '_')}.txt`
    a.click()
    URL.revokeObjectURL(url)
  }

  const requiredCats = ['Identification', 'Death certificate', 'Authorization']
  const missingCats = requiredCats.filter(
    (cat) => !documents.some((d) => d.category === cat)
  )

  return (
    <div className="space-y-5">
      {missingCats.length > 0 && (
        <div className="rounded-[12px] border border-amber-300 bg-amber-50 p-4 text-[14px] text-amber-950">
          <strong>Missing Recommended Documents:</strong> {missingCats.join(', ')}
        </div>
      )}

      {canEdit && (
        <CollapsibleCard
          title="Upload Case Document"
          subtitle="Attach PDF, image, or text files to this case"
          icon={FileUp}
          defaultOpen={true}
        >
          <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
            <div className="md:col-span-4">
              <Field label="Document Title">
                <TextInput
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Optional title (defaults to filename)"
                />
              </Field>
            </div>
            <div className="md:col-span-4">
              <Field label="Category">
                <SelectCombobox
                  value={category}
                  onChange={setCategory}
                  options={dropdowns.documentCategory}
                  allowOther={false}
                />
              </Field>
            </div>
            <div className="md:col-span-4">
              <label className="flex min-h-[44px] cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#263B63] px-4 text-[14px] font-semibold text-white hover:bg-[#1D2D4C]">
                <FileUp className="h-4 w-4" />
                <span>{uploadProgress !== null ? 'Uploading...' : 'Choose File to Upload'}</span>
                <input
                  type="file"
                  className="sr-only"
                  onChange={(e) => handleFileUpload(e.target.files?.[0])}
                />
              </label>
            </div>
          </div>

          {uploadProgress !== null && (
            <div className="mt-4">
              <ProgressBar value={uploadProgress} label="Uploading document" />
            </div>
          )}
        </CollapsibleCard>
      )}

      <CollapsibleCard
        title="Case Documents"
        subtitle={`${documents.length} document(s) on file`}
        icon={FileCheck2}
        defaultOpen={true}
      >
        <div className="divide-y divide-[#E7EAF0]">
          {documents.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col gap-3 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[15px] font-medium text-[#202939]">
                    {doc.title}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 rounded-[6px] border px-2 py-0.5 text-[12px] font-semibold ${
                      doc.verified
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-amber-200 bg-amber-50 text-amber-800'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {doc.verified ? 'Verified' : doc.status}
                  </span>
                </div>
                <div className="mt-0.5 text-[13px] text-slate-500">
                  {doc.category} · {doc.uploadedAt} · {doc.fileSize}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewDoc(doc)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-[8px] border border-[#E7EAF0] px-2.5 text-[13px] font-medium hover:bg-slate-50"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Preview
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(doc)}
                  className="inline-flex min-h-[38px] items-center gap-1 rounded-[8px] border border-[#E7EAF0] px-2.5 text-[13px] font-medium hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
                {canEdit && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateDocuments(
                          documents.map((d) =>
                            d.id === doc.id
                              ? {
                                  ...d,
                                  verified: !d.verified,
                                  status: !d.verified ? 'Verified' : 'Pending',
                                }
                              : d
                          )
                        )
                      }
                      className="inline-flex min-h-[38px] items-center gap-1 rounded-[8px] border border-[#E7EAF0] px-2.5 text-[13px] font-medium hover:bg-slate-50"
                    >
                      {doc.verified ? 'Unverify' : 'Verify'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(doc)}
                      aria-label={`Delete ${doc.title}`}
                      className="inline-flex min-h-[38px] items-center rounded-[8px] border border-red-200 bg-red-50 px-2.5 text-[#B42318] hover:bg-red-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      </CollapsibleCard>

      <Modal
        open={Boolean(previewDoc)}
        title={previewDoc?.title ?? ''}
        subtitle={previewDoc ? `${previewDoc.category} · ${previewDoc.fileSize}` : undefined}
        onClose={() => setPreviewDoc(null)}
      >
        <div className="rounded-[10px] border border-[#E7EAF0] bg-[#F7F8FA] p-5 text-[14px] leading-relaxed text-[#202939]">
          {previewDoc?.previewText || 'Document preview available in local prototype mode.'}
        </div>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Remove Document?"
        description={`Remove "${deleteTarget?.title}" from Case ${caseOrderNo}?`}
        confirmLabel="Remove Document"
        variant="danger"
        onConfirm={() => {
          if (deleteTarget) {
            onUpdateDocuments(documents.filter((d) => d.id !== deleteTarget.id))
          }
          setDeleteTarget(null)
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}

/* ============================= HISTORY TAB ============================== */
export function HistoryTab({ history }: { history: CaseHistoryEntry[] }) {
  return (
    <CollapsibleCard
      title="Case Audit Trail"
      subtitle="Chronological history of field edits, status transitions, and billing actions"
      icon={History}
      defaultOpen={true}
    >
      <div className="space-y-3.5">
        {history.map((entry) => (
          <div
            key={entry.id}
            className="border-l-2 border-[#4778C7] pl-4 text-[14px]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-semibold text-[#202939]">{entry.action}</span>
              <span className="text-[13px] text-slate-400">
                {entry.timestamp} · {entry.actor}
              </span>
            </div>
            {(entry.oldValue || entry.newValue) && (
              <div className="mt-0.5 text-[13px] text-slate-500">
                {entry.oldValue ?? '—'} → <strong>{entry.newValue ?? '—'}</strong>
              </div>
            )}
            <p className="mt-0.5 text-slate-600">{entry.details}</p>
          </div>
        ))}
      </div>
    </CollapsibleCard>
  )
}
