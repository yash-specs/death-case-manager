import { useState } from 'react'
import {
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  FileUp,
  Mail,
  Plus,
  Printer,
  Receipt,
  Search,
  Trash2,
} from 'lucide-react'
import type {
  CaseDocumentItem,
  CatalogServiceRecord,
  ClientDirectoryRecord,
  InvoiceRecord,
} from '../../types/case'
import { useData } from '../../contexts/DataContext'
import { useAuth } from '../../contexts/AuthContext'
import { useToast } from '../../contexts/ToastContext'
import { useI18n } from '../../i18n'
import { ConfirmDialog } from '../ui/ConfirmDialog'
import { Field } from '../ui/Field'
import { EmptyState, Modal } from '../ui/FeedbackPrimitives'
import { SelectCombobox } from '../ui/SelectCombobox'
import { TextInput } from '../ui/TextInput'

/* ============================= CLIENTS VIEW ============================= */
export function ClientsView({
  onOpenCase,
}: {
  onOpenCase: (orderNo: string) => void
}) {
  const { canEdit } = useAuth()
  const { clients, cases, dropdowns, saveClient } = useData()
  const { addToast } = useToast()
  const [search, setSearch] = useState('')
  const [editing, setEditing] = useState<ClientDirectoryRecord | null>(null)

  const filtered = clients.filter((c) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    return (
      c.name.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q) ||
      c.zipCity.toLowerCase().includes(q)
    )
  })

  const openNew = () => {
    setEditing({
      id: `CL-${Date.now().toString().slice(-4)}`,
      name: '',
      relationshipDefault: 'Spouse',
      phoneHome: '',
      phoneWork: '',
      mobile: '',
      email: '',
      address: '',
      zipCity: '',
    })
  }

  const handleSave = () => {
    if (!editing || !editing.name.trim()) return
    saveClient(editing)
    addToast({ type: 'success', title: `Client ${editing.name} Saved` })
    setEditing(null)
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#E7EAF0] bg-white p-4">
        <div className="flex min-h-[42px] w-full max-w-sm items-center gap-2 rounded-[10px] border border-[#E7EAF0] bg-[#F7F8FA] px-3">
          <Search className="h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search clients..."
            className="w-full bg-transparent text-[14px] focus:outline-none"
          />
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] bg-[#263B63] px-4 text-[14px] font-semibold text-white hover:bg-[#1D2D4C]"
          >
            <Plus className="h-4 w-4" />
            Add Client
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="No Clients Found"
          description="Try a different search term or add a new client."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filtered.map((cl) => {
            const linked = cases.filter((c) => c.client === cl.name)
            return (
              <div
                key={cl.id}
                className="rounded-[12px] border border-[#E7EAF0] bg-white p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="font-mono text-[13px] font-semibold text-[#4778C7]">
                      {cl.id}
                    </span>
                    <h3 className="text-[16px] font-semibold text-[#202939]">
                      {cl.name}
                    </h3>
                    <p className="text-[14px] text-slate-500">
                      {cl.relationshipDefault}
                    </p>
                  </div>
                  {canEdit && (
                    <button
                      type="button"
                      onClick={() => setEditing(cl)}
                      className="inline-flex h-9 items-center gap-1 rounded-[8px] border border-[#E7EAF0] px-2.5 text-[13px] font-medium hover:bg-slate-50"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>
                  )}
                </div>

                <div className="space-y-1 text-[14px] text-slate-600">
                  <div>Phone: {cl.phoneHome || cl.mobile || '—'}</div>
                  <div>Email: {cl.email || '—'}</div>
                  <div>
                    Address: {cl.address}, {cl.zipCity}
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 border-t border-[#E7EAF0] pt-3">
                  {linked.length === 0 ? (
                    <span className="text-[13px] text-slate-400">
                      No linked cases
                    </span>
                  ) : (
                    linked.map((lc) => (
                      <button
                        key={lc.orderNo}
                        type="button"
                        onClick={() => onOpenCase(lc.orderNo)}
                        className="rounded-[7px] border border-[#E7EAF0] bg-[#EEF3FA] px-2.5 py-1 text-[13px] font-semibold text-[#263B63] hover:bg-[#dce6f7]"
                      >
                        Case {lc.orderNo}
                      </button>
                    ))
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        title={editing?.name ? `Edit Client · ${editing.name}` : 'Add Client'}
        onClose={() => setEditing(null)}
      >
        {editing && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Full Name" required className="sm:col-span-2">
              <TextInput
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
            </Field>
            <Field label="Default Relationship">
              <SelectCombobox
                value={editing.relationshipDefault}
                onChange={(v) =>
                  setEditing({ ...editing, relationshipDefault: v })
                }
                options={dropdowns.relationship}
                allowOther={false}
              />
            </Field>
            <Field label="Email">
              <TextInput
                value={editing.email}
                onChange={(e) => setEditing({ ...editing, email: e.target.value })}
              />
            </Field>
            <Field label="Phone Home">
              <TextInput
                value={editing.phoneHome}
                onChange={(e) =>
                  setEditing({ ...editing, phoneHome: e.target.value })
                }
              />
            </Field>
            <Field label="Phone Work">
              <TextInput
                value={editing.phoneWork}
                onChange={(e) =>
                  setEditing({ ...editing, phoneWork: e.target.value })
                }
              />
            </Field>
            <Field label="Address">
              <TextInput
                value={editing.address}
                onChange={(e) =>
                  setEditing({ ...editing, address: e.target.value })
                }
              />
            </Field>
            <Field label="ZIP / City">
              <TextInput
                value={editing.zipCity}
                onChange={(e) =>
                  setEditing({ ...editing, zipCity: e.target.value })
                }
              />
            </Field>
            <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="min-h-[44px] rounded-[10px] border border-[#E7EAF0] px-4 text-[14px] font-medium"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!editing.name.trim()}
                onClick={handleSave}
                className="min-h-[44px] rounded-[10px] bg-[#263B63] px-5 text-[14px] font-semibold text-white disabled:opacity-50"
              >
                Save Client
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

/* =========================== SERVICES CATALOG =========================== */
export function ServicesCatalogView() {
  const { canEdit } = useAuth()
  const { catalog, saveCatalogItem } = useData()
  const { formatCurrency } = useI18n()
  const { addToast } = useToast()
  const [editing, setEditing] = useState<CatalogServiceRecord | null>(null)

  const openNew = () => {
    setEditing({
      itemCode: `SRV-${Math.floor(300 + Math.random() * 600)}`,
      name: '',
      category: 'Ceremony',
      unitPrice: 150,
      vatRate: 0.19,
      unit: 'Service',
      active: true,
    })
  }

  const handleSave = () => {
    if (!editing || !editing.name.trim()) return
    saveCatalogItem(editing)
    addToast({ type: 'success', title: `Service ${editing.itemCode} Saved` })
    setEditing(null)
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between rounded-[12px] border border-[#E7EAF0] bg-white p-4">
        <div>
          <h2 className="text-[16px] font-semibold text-[#202939]">
            Service &amp; Merchandise Catalogue ({catalog.length})
          </h2>
          <p className="text-[14px] text-slate-500">
            Active items appear in every case's Services tab
          </p>
        </div>
        {canEdit && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-[10px] bg-[#263B63] px-4 text-[14px] font-semibold text-white"
          >
            <Plus className="h-4 w-4" />
            Add Service
          </button>
        )}
      </div>

      <div className="rounded-[12px] border border-[#E7EAF0] bg-white overflow-hidden">
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-[14px]">
            <thead className="border-b border-[#E7EAF0] bg-[#F7F8FA] text-[13px] font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Code</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3 text-right">Net Price</th>
                <th className="px-4 py-3">Status</th>
                {canEdit && <th className="px-4 py-3 text-right">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E7EAF0]">
              {catalog.map((item) => (
                <tr key={item.itemCode} className={!item.active ? 'opacity-55' : ''}>
                  <td className="px-4 py-3 font-mono font-semibold text-[#263B63]">
                    {item.itemCode}
                  </td>
                  <td className="px-4 py-3 font-medium text-[#202939]">{item.name}</td>
                  <td className="px-4 py-3 text-slate-500">{item.category}</td>
                  <td className="px-4 py-3 text-right font-semibold">
                    {formatCurrency(item.unitPrice)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-[6px] border px-2 py-0.5 text-[12px] font-semibold ${
                        item.active
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                          : 'border-slate-200 bg-slate-100 text-slate-600'
                      }`}
                    >
                      {item.active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  {canEdit && (
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        type="button"
                        onClick={() => setEditing(item)}
                        className="rounded-[8px] border border-[#E7EAF0] px-2.5 py-1 text-[13px] font-medium hover:bg-slate-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          saveCatalogItem({ ...item, active: !item.active })
                        }
                        className="rounded-[8px] border border-[#E7EAF0] px-2.5 py-1 text-[13px] font-medium hover:bg-slate-50"
                      >
                        {item.active ? 'Disable' : 'Enable'}
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="divide-y divide-[#E7EAF0] md:hidden">
          {catalog.map((item) => (
            <div key={item.itemCode} className="p-4 space-y-2">
              <div className="flex justify-between">
                <span className="font-mono text-[13px] font-semibold text-[#263B63]">
                  {item.itemCode}
                </span>
                <span className="font-semibold">{formatCurrency(item.unitPrice)}</span>
              </div>
              <div className="font-medium text-[#202939]">{item.name}</div>
              <div className="text-[13px] text-slate-500">
                {item.category} · {item.active ? 'Active' : 'Disabled'}
              </div>
            </div>
          ))}
        </div>
      </div>

      <Modal
        open={Boolean(editing)}
        title="Service Catalogue Item"
        onClose={() => setEditing(null)}
      >
        {editing && (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Field label="Item Code" required>
              <TextInput
                value={editing.itemCode}
                onChange={(e) => setEditing({ ...editing, itemCode: e.target.value })}
              />
            </Field>
            <Field label="Category" required>
              <TextInput
                value={editing.category}
                onChange={(e) => setEditing({ ...editing, category: e.target.value })}
              />
            </Field>
            <Field label="Name" required className="sm:col-span-2">
              <TextInput
                value={editing.name}
                onChange={(e) => setEditing({ ...editing, name: e.target.value })}
              />
            </Field>
            <Field label="Net Price (EUR)" required>
              <TextInput
                type="number"
                value={String(editing.unitPrice)}
                onChange={(e) =>
                  setEditing({ ...editing, unitPrice: Number(e.target.value) || 0 })
                }
              />
            </Field>
            <Field label="Unit">
              <TextInput
                value={editing.unit}
                onChange={(e) => setEditing({ ...editing, unit: e.target.value })}
              />
            </Field>
            <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="min-h-[44px] rounded-[10px] border border-[#E7EAF0] px-4 text-[14px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                className="min-h-[44px] rounded-[10px] bg-[#263B63] px-5 text-[14px] font-semibold text-white"
              >
                Save Service
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

/* ======================== BILLING & INVOICES VIEW ======================= */
export function BillingCenterView({
  onOpenCase,
}: {
  onOpenCase: (orderNo: string) => void
}) {
  const { canEdit } = useAuth()
  const {
    cases,
    invoices,
    dropdowns,
    createInvoiceForCase,
    recordPayment,
    sendInvoiceReminder,
  } = useData()
  const { formatCurrency, formatDate } = useI18n()
  const { addToast } = useToast()

  const [statusFilter, setStatusFilter] = useState('ALL')
  const [createCaseOrder, setCreateCaseOrder] = useState('')
  const [payInv, setPayInv] = useState<InvoiceRecord | null>(null)
  const [payAmt, setPayAmt] = useState('')
  const [payMethod, setPayMethod] = useState('Bank transfer')
  const [printInv, setPrintInv] = useState<InvoiceRecord | null>(null)

  const filtered = invoices.filter(
    (inv) => statusFilter === 'ALL' || inv.paymentStatus === statusFilter
  )

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#E7EAF0] bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter invoices by payment status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="min-h-[42px] rounded-[10px] border border-[#E7EAF0] bg-white px-3 text-[14px]"
          >
            <option value="ALL">All Payment Statuses</option>
            {dropdowns.paymentStatus.map((s) => (
              <option key={s.value} value={s.value}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Select case to invoice"
              value={createCaseOrder}
              onChange={(e) => setCreateCaseOrder(e.target.value)}
              className="min-h-[42px] rounded-[10px] border border-[#E7EAF0] bg-white px-3 text-[14px]"
            >
              <option value="">Select case to invoice...</option>
              {cases.map((c) => (
                <option key={c.orderNo} value={c.orderNo}>
                  {c.orderNo} — {c.lastName}
                </option>
              ))}
            </select>
            <button
              type="button"
              disabled={!createCaseOrder}
              onClick={() => {
                const target = cases.find((c) => c.orderNo === createCaseOrder)
                if (!target) return
                const inv = createInvoiceForCase(target)
                setCreateCaseOrder('')
                addToast({
                  type: 'success',
                  title: `Invoice ${inv.invoiceNumber} Created`,
                })
              }}
              className="inline-flex min-h-[42px] items-center gap-1.5 rounded-[10px] bg-[#263B63] px-4 text-[14px] font-semibold text-white disabled:opacity-50"
            >
              <Receipt className="h-4 w-4" />
              Create Invoice
            </button>
          </div>
        )}
      </div>

      <div className="rounded-[12px] border border-[#E7EAF0] bg-white divide-y divide-[#E7EAF0]">
        {filtered.map((inv) => (
          <div
            key={inv.id}
            className="flex flex-col gap-3 p-4 lg:flex-row lg:items-center lg:justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[15px] font-bold text-[#263B63]">
                  {inv.invoiceNumber}
                </span>
                <span className="rounded-[6px] border border-[#E7EAF0] bg-[#F7F8FA] px-2 py-0.5 text-[13px] font-semibold">
                  {inv.paymentStatus}
                </span>
                {inv.reminderSentAt && (
                  <span className="text-[13px] text-slate-500">
                    Reminder sent {inv.reminderSentAt}
                  </span>
                )}
              </div>
              <div className="mt-0.5 text-[14px] text-slate-600">
                Case {inv.caseNumber} ({inv.deceasedName}) · Recipient: {inv.recipient} ·
                Issued {formatDate(inv.issuedDate)}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="text-right text-[14px]">
                <div className="font-bold text-[#202939]">
                  Gross {formatCurrency(inv.grossTotal)}
                </div>
                <div className="text-[13px] text-slate-500">
                  Balance: {formatCurrency(inv.balanceDue)}
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenCase(inv.caseNumber)}
                className="min-h-[38px] rounded-[8px] border border-[#E7EAF0] px-3 text-[13px] font-medium hover:bg-slate-50"
              >
                Open Case
              </button>
              <button
                type="button"
                onClick={() => setPrintInv(inv)}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-[8px] border border-[#E7EAF0] px-3 text-[13px] font-medium hover:bg-slate-50"
              >
                <Printer className="h-3.5 w-3.5" />
                Print
              </button>
              {canEdit && inv.balanceDue > 0 && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setPayInv(inv)
                      setPayAmt(String(inv.balanceDue))
                    }}
                    className="min-h-[38px] rounded-[8px] bg-[#263B63] px-3 text-[13px] font-semibold text-white"
                  >
                    Record Payment
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sendInvoiceReminder(inv.id)
                      addToast({
                        type: 'info',
                        title: `Payment Reminder Logged (Mock Email)`,
                        description: `Prepared reminder for ${inv.recipient}.`,
                      })
                    }}
                    className="inline-flex min-h-[38px] items-center gap-1 rounded-[8px] border border-[#E7EAF0] px-3 text-[13px] font-medium"
                  >
                    <Mail className="h-3.5 w-3.5" />
                    Remind
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={Boolean(payInv)}
        title={`Record Payment · ${payInv?.invoiceNumber ?? ''}`}
        onClose={() => setPayInv(null)}
        maxWidth="max-w-md"
      >
        {payInv && (
          <div className="space-y-4">
            <Field label="Amount (EUR)" required>
              <TextInput
                type="number"
                step="0.01"
                value={payAmt}
                onChange={(e) => setPayAmt(e.target.value)}
              />
            </Field>
            <Field label="Payment Method">
              <SelectCombobox
                value={payMethod}
                onChange={setPayMethod}
                options={dropdowns.paymentMethod}
                allowOther={false}
                searchable={false}
              />
            </Field>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPayInv(null)}
                className="min-h-[44px] rounded-[10px] border border-[#E7EAF0] px-4 text-[14px]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const amt = Number(payAmt)
                  if (!Number.isNaN(amt) && amt > 0) {
                    recordPayment(payInv.id, amt, payMethod, 'SBK')
                    addToast({
                      type: 'success',
                      title: 'Payment Recorded',
                      description: `${formatCurrency(amt)} applied to ${payInv.invoiceNumber}.`,
                    })
                    setPayInv(null)
                  }
                }}
                className="min-h-[44px] rounded-[10px] bg-[#263B63] px-5 text-[14px] font-semibold text-white"
              >
                Confirm Payment
              </button>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={Boolean(printInv)}
        title={`Invoice Preview · ${printInv?.invoiceNumber ?? ''}`}
        onClose={() => setPrintInv(null)}
      >
        {printInv && (
          <div className="space-y-4 text-[14px]">
            <div className="flex justify-between border-b border-[#E7EAF0] pb-3">
              <div>
                <div className="text-lg font-bold text-[#263B63]">
                  Invoice {printInv.invoiceNumber}
                </div>
                <div>Case {printInv.caseNumber} · {printInv.deceasedName}</div>
              </div>
              <div className="text-right">
                <div>Issued: {formatDate(printInv.issuedDate)}</div>
                <div>Due: {formatDate(printInv.dueDate)}</div>
              </div>
            </div>
            <div>
              <strong>Bill To:</strong> {printInv.recipient}
            </div>
            <div className="rounded-[10px] bg-[#F7F8FA] p-4 space-y-1.5">
              <div className="flex justify-between">
                <span>Net Subtotal</span>
                <span>{formatCurrency(printInv.netTotal)}</span>
              </div>
              <div className="flex justify-between">
                <span>VAT ({printInv.vatCode}%)</span>
                <span>{formatCurrency(printInv.vatAmount)}</span>
              </div>
              <div className="flex justify-between font-bold border-t border-[#E7EAF0] pt-1.5">
                <span>Gross Total</span>
                <span>{formatCurrency(printInv.grossTotal)}</span>
              </div>
              <div className="flex justify-between text-emerald-700">
                <span>Paid / Deposit</span>
                <span>-{formatCurrency(printInv.paidAmount)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-[#263B63]">
                <span>Balance Due</span>
                <span>{formatCurrency(printInv.balanceDue)}</span>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-[9px] bg-[#263B63] px-4 text-[14px] font-semibold text-white"
              >
                <Printer className="h-4 w-4" />
                Print Invoice
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}

/* =========================== DOCUMENTS CENTRE =========================== */
export function DocumentsCenterView({
  onOpenCase,
}: {
  onOpenCase: (orderNo: string) => void
}) {
  const { canEdit } = useAuth()
  const { cases, dropdowns, saveCaseRecord } = useData()
  const { addToast } = useToast()

  const [catFilter, setCatFilter] = useState('ALL')
  const [verifiedFilter, setVerifiedFilter] = useState<'ALL' | 'VERIFIED' | 'PENDING'>('ALL')
  const [uploadCaseNo, setUploadCaseNo] = useState(cases[0]?.orderNo ?? '')
  const [uploadCat, setUploadCat] = useState('Death certificate')
  const [preview, setPreview] = useState<(CaseDocumentItem & { orderNo: string }) | null>(null)
  const [delTarget, setDelTarget] = useState<(CaseDocumentItem & { orderNo: string }) | null>(null)

  const allDocs = cases
    .flatMap((c) =>
      c.documents.map((d) => ({
        ...d,
        orderNo: c.orderNo,
        deceased: `${c.lastName}, ${c.firstNames}`,
      }))
    )
    .filter((d) => catFilter === 'ALL' || d.category === catFilter)
    .filter((d) =>
      verifiedFilter === 'ALL'
        ? true
        : verifiedFilter === 'VERIFIED'
          ? d.verified
          : !d.verified
    )

  const handleUpload = (file: File | undefined) => {
    const target = cases.find((c) => c.orderNo === uploadCaseNo)
    if (!file || !target) return
    const nextDoc: CaseDocumentItem = {
      id: `doc-ctr-${Date.now()}`,
      title: file.name,
      category: uploadCat,
      verified: false,
      status: 'Submitted',
      uploadedAt: new Date().toLocaleString('en-GB', { hour12: false }),
      owner: 'SBK',
      fileSize: `${Math.max(1, Math.round(file.size / 1024))} KB`,
      fileName: file.name,
      previewText: `Uploaded "${file.name}" to Case ${target.orderNo}.`,
    }
    saveCaseRecord({ ...target, documents: [nextDoc, ...target.documents] })
    addToast({ type: 'success', title: `Uploaded to ${target.orderNo}` })
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[12px] border border-[#E7EAF0] bg-white p-4">
        <div className="flex flex-wrap gap-2">
          <select
            aria-label="Filter by category"
            value={catFilter}
            onChange={(e) => setCatFilter(e.target.value)}
            className="min-h-[42px] rounded-[10px] border border-[#E7EAF0] px-3 text-[14px]"
          >
            <option value="ALL">All Categories</option>
            {dropdowns.documentCategory.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by verification"
            value={verifiedFilter}
            onChange={(e) =>
              setVerifiedFilter(e.target.value as 'ALL' | 'VERIFIED' | 'PENDING')
            }
            className="min-h-[42px] rounded-[10px] border border-[#E7EAF0] px-3 text-[14px]"
          >
            <option value="ALL">All States</option>
            <option value="VERIFIED">Verified</option>
            <option value="PENDING">Pending / Missing Verification</option>
          </select>
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Target case for upload"
              value={uploadCaseNo}
              onChange={(e) => setUploadCaseNo(e.target.value)}
              className="min-h-[42px] rounded-[10px] border border-[#E7EAF0] px-3 text-[14px]"
            >
              {cases.map((c) => (
                <option key={c.orderNo} value={c.orderNo}>
                  {c.orderNo}
                </option>
              ))}
            </select>
            <select
              aria-label="Upload category"
              value={uploadCat}
              onChange={(e) => setUploadCat(e.target.value)}
              className="min-h-[42px] rounded-[10px] border border-[#E7EAF0] px-3 text-[14px]"
            >
              {dropdowns.documentCategory.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
            <label className="inline-flex min-h-[42px] cursor-pointer items-center gap-1.5 rounded-[10px] bg-[#263B63] px-4 text-[14px] font-semibold text-white">
              <FileUp className="h-4 w-4" />
              Upload
              <input
                type="file"
                className="sr-only"
                onChange={(e) => handleUpload(e.target.files?.[0])}
              />
            </label>
          </div>
        )}
      </div>

      <div className="rounded-[12px] border border-[#E7EAF0] bg-white divide-y divide-[#E7EAF0]">
        {allDocs.map((doc) => (
          <div
            key={`${doc.orderNo}-${doc.id}`}
            className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[15px] font-medium text-[#202939]">
                  {doc.title}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded px-2 py-0.5 text-[12px] font-semibold ${
                    doc.verified
                      ? 'bg-emerald-50 text-emerald-800'
                      : 'bg-amber-50 text-amber-800'
                  }`}
                >
                  <CheckCircle2 className="h-3 w-3" />
                  {doc.verified ? 'Verified' : doc.status}
                </span>
              </div>
              <div className="text-[13px] text-slate-500">
                Case {doc.orderNo} ({doc.deceased}) · {doc.category} · {doc.uploadedAt}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => onOpenCase(doc.orderNo)}
                className="min-h-[38px] rounded-[8px] border border-[#E7EAF0] px-2.5 text-[13px] font-medium"
              >
                Case
              </button>
              <button
                type="button"
                onClick={() => setPreview(doc)}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-[8px] border border-[#E7EAF0] px-2.5 text-[13px]"
              >
                <Eye className="h-3.5 w-3.5" />
                Preview
              </button>
              <button
                type="button"
                onClick={() => {
                  const blob = new Blob(
                    [doc.previewText || `${doc.title} (${doc.orderNo})`],
                    { type: 'text/plain;charset=utf-8' }
                  )
                  const u = URL.createObjectURL(blob)
                  const a = document.createElement('a')
                  a.href = u
                  a.download = doc.fileName || `${doc.title}.txt`
                  a.click()
                  URL.revokeObjectURL(u)
                }}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-[8px] border border-[#E7EAF0] px-2.5 text-[13px]"
              >
                <Download className="h-3.5 w-3.5" />
                Download
              </button>
              {canEdit && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      const target = cases.find((c) => c.orderNo === doc.orderNo)
                      if (!target) return
                      saveCaseRecord({
                        ...target,
                        documents: target.documents.map((d) =>
                          d.id === doc.id
                            ? {
                                ...d,
                                verified: !d.verified,
                                status: !d.verified ? 'Verified' : 'Pending',
                              }
                            : d
                        ),
                      })
                    }}
                    className="min-h-[38px] rounded-[8px] border border-[#E7EAF0] px-2.5 text-[13px] font-medium"
                  >
                    {doc.verified ? 'Unverify' : 'Verify'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setDelTarget(doc)}
                    aria-label="Delete document"
                    className="min-h-[38px] rounded-[8px] border border-red-200 bg-red-50 px-2.5 text-[#B42318]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={Boolean(preview)}
        title={preview?.title ?? ''}
        onClose={() => setPreview(null)}
      >
        <p className="rounded-[10px] bg-[#F7F8FA] p-4 text-[14px]">
          {preview?.previewText}
        </p>
      </Modal>

      <ConfirmDialog
        open={Boolean(delTarget)}
        title="Delete Document?"
        description={`Delete "${delTarget?.title}" from Case ${delTarget?.orderNo}?`}
        confirmLabel="Delete"
        variant="danger"
        onConfirm={() => {
          if (delTarget) {
            const target = cases.find((c) => c.orderNo === delTarget.orderNo)
            if (target) {
              saveCaseRecord({
                ...target,
                documents: target.documents.filter((d) => d.id !== delTarget.id),
              })
            }
          }
          setDelTarget(null)
        }}
        onCancel={() => setDelTarget(null)}
      />
    </div>
  )
}
