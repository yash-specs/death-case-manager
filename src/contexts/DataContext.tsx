import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react'
import type {
  CalendarEvent,
  CaseStatus,
  CatalogServiceRecord,
  ClientDirectoryRecord,
  DeathCaseFormValues,
  DeathCaseRecord,
  DropdownConfigMap,
  DropdownKey,
  DropdownOption,
  InvoiceRecord,
  PaymentRecord,
} from '../types/case'
import { storageService, type PersistedDatabase } from '../services/storageService'
import { useSettings } from './SettingsContext'

interface DataContextValue extends PersistedDatabase {
  saveCaseRecord: (record: DeathCaseRecord) => DeathCaseRecord
  createCaseRecord: (values: DeathCaseFormValues, extras?: Partial<DeathCaseRecord>) => DeathCaseRecord
  deleteCaseRecord: (orderNo: string) => void
  archiveCaseRecord: (orderNo: string) => void
  changeCaseStatus: (orderNo: string, nextStatus: CaseStatus, actor: string) => void
  findDuplicateCase: (lastName: string, firstNames: string, dob: string, excludeOrderNo?: string) => DeathCaseRecord | undefined
  addDropdownOption: (key: DropdownKey, option: DropdownOption) => void
  updateDropdownConfig: (key: DropdownKey, options: DropdownOption[]) => void
  saveClient: (client: ClientDirectoryRecord) => void
  saveCatalogItem: (item: CatalogServiceRecord) => void
  createInvoiceForCase: (caseRecord: DeathCaseRecord) => InvoiceRecord
  recordPayment: (invoiceId: string, amount: number, method: string, actor: string) => void
  sendInvoiceReminder: (invoiceId: string) => void
  addCalendarEvent: (event: CalendarEvent) => void
  markAllNotificationsRead: () => void
  markNotificationRead: (id: string) => void
  resetAllDemoData: () => void
  reloadData: () => void
}

const DataContext = createContext<DataContextValue | null>(null)

export function DataProvider({ children }: { children: ReactNode }) {
  const { settings } = useSettings()
  const [db, setDb] = useState<PersistedDatabase>(() => storageService.loadAll())

  const reloadData = useCallback(() => {
    if (settings.simulateFailure) {
      throw new Error('Simulated load failure (demo mode).')
    }
    setDb(storageService.loadAll())
  }, [settings.simulateFailure])

  const saveCaseRecord = useCallback(
    (record: DeathCaseRecord): DeathCaseRecord => {
      let savedRecord = { ...record }
      if (!savedRecord.deathCaseId) {
        savedRecord.deathCaseId = storageService.generateNextDeathCaseId(db.cases)
      }
      savedRecord.updatedAt = new Date().toISOString()

      const exists = db.cases.some((c) => c.orderNo === savedRecord.orderNo)
      const nextCases = exists
        ? db.cases.map((c) => (c.orderNo === savedRecord.orderNo ? savedRecord : c))
        : [savedRecord, ...db.cases]

      storageService.saveCases(nextCases, settings.simulateFailure)
      setDb((prev) => ({ ...prev, cases: nextCases }))
      return savedRecord
    },
    [db.cases, settings.simulateFailure]
  )

  const createCaseRecord = useCallback(
    (
      values: DeathCaseFormValues,
      extras?: Partial<DeathCaseRecord>
    ): DeathCaseRecord => {
      const orderNo =
        values.orderNo && !db.cases.some((c) => c.orderNo === values.orderNo)
          ? values.orderNo
          : storageService.generateNextOrderNo(db.cases)
      const deathCaseId =
        values.deathCaseId ?? storageService.generateNextDeathCaseId(db.cases)
      const nowIso = new Date().toISOString()

      const newRecord: DeathCaseRecord = {
        ...values,
        orderNo,
        deathCaseId,
        id: `case-${orderNo}-${Date.now()}`,
        isDraft: extras?.isDraft ?? false,
        archived: false,
        nonNaturalAcknowledged: extras?.nonNaturalAcknowledged ?? values.mannerOfDeath === 'natural',
        createdAt: nowIso,
        updatedAt: nowIso,
        clientDetails: extras?.clientDetails ?? {
          email: '',
          mobilePhone: '',
          streetAddress: '',
          zipCity: '',
          preferredContact: 'Phone',
          idDocumentNumber: '',
          powerOfAttorneySigned: false,
          clientNotes: '',
        },
        familyContacts: extras?.familyContacts ?? [],
        transferDetails: extras?.transferDetails ?? {
          transferType: 'Local transfer',
          pickupDate: values.dateOfDeath || '',
          pickupTime: '',
          originFacility: values.placeAddress || '',
          destinationFacility: 'Head Office Cold Storage',
          destinationCountry: 'Germany',
          internationalDocsVerified: false,
          distanceKm: 10,
          transferStatus: 'Pending',
          hygienicCareCompleted: false,
          personalEffectsLogged: false,
          transferNotes: '',
        },
        services: extras?.services ?? [],
        documents: extras?.documents ?? [],
        tasks: extras?.tasks ?? [
          {
            id: `tsk-${Date.now()}-1`,
            title: 'Verify official death certificate',
            assignedTo: values.caseWorker || 'SBK',
            dueDate: values.dateOfDeath || '2026-12-20',
            completed: false,
            requiredForClose: true,
          },
          {
            id: `tsk-${Date.now()}-2`,
            title: 'Confirm cemetery / crematorium slot',
            assignedTo: values.caseWorker || 'SBK',
            dueDate: '2026-12-22',
            completed: false,
            requiredForClose: true,
          },
        ],
        history: extras?.history ?? [
          {
            id: `hist-${Date.now()}`,
            timestamp: new Date().toLocaleString('en-GB', { hour12: false }),
            actor: values.caseWorker || 'SBK',
            action: extras?.isDraft ? 'Draft Created' : `Case Created (${values.status})`,
            details: `Order ${orderNo} persisted to local demo storage.`,
            category: 'status',
          },
        ],
      }

      const nextCases = [newRecord, ...db.cases]
      storageService.saveCases(nextCases, settings.simulateFailure)
      setDb((prev) => ({ ...prev, cases: nextCases }))
      return newRecord
    },
    [db.cases, settings.simulateFailure]
  )

  const deleteCaseRecord = useCallback(
    (orderNo: string) => {
      const nextCases = db.cases.filter((c) => c.orderNo !== orderNo)
      storageService.saveCases(nextCases, settings.simulateFailure)
      setDb((prev) => ({ ...prev, cases: nextCases }))
    },
    [db.cases, settings.simulateFailure]
  )

  const archiveCaseRecord = useCallback(
    (orderNo: string) => {
      const nextCases = db.cases.map((c) =>
        c.orderNo === orderNo
          ? {
              ...c,
              archived: true,
              status: 'ST_ARCHIVED' as CaseStatus,
              updatedAt: new Date().toISOString(),
              history: [
                {
                  id: `hist-arch-${Date.now()}`,
                  timestamp: new Date().toLocaleString('en-GB', { hour12: false }),
                  actor: 'SBK',
                  action: 'Case Archived',
                  oldValue: c.status,
                  newValue: 'ST_ARCHIVED',
                  details: `Order ${orderNo} moved to archive.`,
                  category: 'status' as const,
                },
                ...c.history,
              ],
            }
          : c
      )
      storageService.saveCases(nextCases, settings.simulateFailure)
      setDb((prev) => ({ ...prev, cases: nextCases }))
    },
    [db.cases, settings.simulateFailure]
  )

  const changeCaseStatus = useCallback(
    (orderNo: string, nextStatus: CaseStatus, actor: string) => {
      const nextCases = db.cases.map((c) =>
        c.orderNo === orderNo
          ? {
              ...c,
              status: nextStatus,
              archived: nextStatus === 'ST_ARCHIVED',
              updatedAt: new Date().toISOString(),
              history: [
                {
                  id: `hist-st-${Date.now()}`,
                  timestamp: new Date().toLocaleString('en-GB', { hour12: false }),
                  actor,
                  action: `Status changed to ${nextStatus}`,
                  field: 'status',
                  oldValue: c.status,
                  newValue: nextStatus,
                  details: `Transitioned from ${c.status} to ${nextStatus}.`,
                  category: 'status' as const,
                },
                ...c.history,
              ],
            }
          : c
      )
      storageService.saveCases(nextCases, settings.simulateFailure)
      setDb((prev) => ({ ...prev, cases: nextCases }))
    },
    [db.cases, settings.simulateFailure]
  )

  const findDuplicateCase = useCallback(
    (lastName: string, firstNames: string, dob: string, excludeOrderNo?: string) => {
      const ln = lastName.trim().toLowerCase()
      const fn = firstNames.trim().toLowerCase()
      if (!ln || !fn || !dob) return undefined
      return db.cases.find(
        (c) =>
          c.orderNo !== excludeOrderNo &&
          c.lastName.trim().toLowerCase() === ln &&
          c.firstNames.trim().toLowerCase() === fn &&
          c.dateOfBirth === dob
      )
    },
    [db.cases]
  )

  const addDropdownOption = useCallback(
    (key: DropdownKey, option: DropdownOption) => {
      setDb((prev) => {
        const nextDropdowns = storageService.addDropdownOption(
          prev.dropdowns,
          key,
          option
        )
        return { ...prev, dropdowns: nextDropdowns }
      })
    },
    []
  )

  const updateDropdownConfig = useCallback(
    (key: DropdownKey, options: DropdownOption[]) => {
      setDb((prev) => {
        const nextDropdowns: DropdownConfigMap = {
          ...prev.dropdowns,
          [key]: options,
        }
        storageService.saveDropdowns(nextDropdowns)
        return { ...prev, dropdowns: nextDropdowns }
      })
    },
    []
  )

  const saveClient = useCallback((client: ClientDirectoryRecord) => {
    setDb((prev) => {
      const exists = prev.clients.some((c) => c.id === client.id)
      const nextClients = exists
        ? prev.clients.map((c) => (c.id === client.id ? client : c))
        : [client, ...prev.clients]
      storageService.saveClients(nextClients)
      return { ...prev, clients: nextClients }
    })
  }, [])

  const saveCatalogItem = useCallback((item: CatalogServiceRecord) => {
    setDb((prev) => {
      const exists = prev.catalog.some((s) => s.itemCode === item.itemCode)
      const nextCatalog = exists
        ? prev.catalog.map((s) => (s.itemCode === item.itemCode ? item : s))
        : [item, ...prev.catalog]
      storageService.saveCatalog(nextCatalog)
      return { ...prev, catalog: nextCatalog }
    })
  }, [])

  const createInvoiceForCase = useCallback(
    (caseRecord: DeathCaseRecord): InvoiceRecord => {
      if (settings.simulateFailure) {
        throw new Error('Simulated invoice generation failure.')
      }
      const netTotal = caseRecord.services.reduce(
        (s, item) => s + item.unitPrice * item.quantity,
        0
      )
      const vatPct = (Number(caseRecord.vatCode) || 19) / 100
      const vatAmount = Math.round(netTotal * vatPct * 100) / 100
      const grossTotal = Math.round((netTotal + vatAmount) * 100) / 100
      const deposit = Number(caseRecord.deposit) || 0
      const paidAmount = deposit
      const balanceDue = Math.max(0, Math.round((grossTotal - paidAmount) * 100) / 100)
      const invoiceNumber = `INV-${caseRecord.orderNo}`
      const invoice: InvoiceRecord = {
        id: `inv-${caseRecord.orderNo}-${Date.now()}`,
        invoiceNumber,
        caseNumber: caseRecord.orderNo,
        deceasedName: `${caseRecord.lastName}, ${caseRecord.firstNames}`.trim(),
        recipient:
          caseRecord.invoiceRecipient === '= Client'
            ? caseRecord.client || 'Client'
            : caseRecord.invoiceRecipient || caseRecord.client,
        vatCode: caseRecord.vatCode || '19',
        netTotal,
        vatAmount,
        grossTotal,
        deposit,
        paidAmount,
        balanceDue,
        paymentStatus:
          balanceDue === 0
            ? 'Paid'
            : paidAmount > 0
              ? 'Partially paid'
              : 'Unpaid',
        issuedDate: new Date().toISOString().slice(0, 10),
        dueDate: '2026-12-30',
      }

      setDb((prev) => {
        const filtered = prev.invoices.filter(
          (i) => i.caseNumber !== caseRecord.orderNo
        )
        const nextInvoices = [invoice, ...filtered]
        storageService.saveInvoices(nextInvoices)
        return { ...prev, invoices: nextInvoices }
      })
      return invoice
    },
    [settings.simulateFailure]
  )

  const recordPayment = useCallback(
    (invoiceId: string, amount: number, method: string, actor: string) => {
      setDb((prev) => {
        const inv = prev.invoices.find((i) => i.id === invoiceId)
        if (!inv) return prev
        const nextPaid = Math.round((inv.paidAmount + amount) * 100) / 100
        const nextBalance = Math.max(0, Math.round((inv.grossTotal - nextPaid) * 100) / 100)
        const nextStatus: InvoiceRecord['paymentStatus'] =
          nextBalance === 0 ? 'Paid' : nextPaid > 0 ? 'Partially paid' : inv.paymentStatus

        const nextInvoices = prev.invoices.map((i) =>
          i.id === invoiceId
            ? { ...i, paidAmount: nextPaid, balanceDue: nextBalance, paymentStatus: nextStatus }
            : i
        )
        const payment: PaymentRecord = {
          id: `pay-${Date.now()}`,
          invoiceId,
          caseNumber: inv.caseNumber,
          amount,
          method,
          date: new Date().toISOString().slice(0, 10),
          reference: `PAY-${Date.now().toString().slice(-6)}`,
          recordedBy: actor,
        }
        const nextPayments = [payment, ...prev.payments]
        storageService.saveInvoices(nextInvoices)
        storageService.savePayments(nextPayments)
        return { ...prev, invoices: nextInvoices, payments: nextPayments }
      })
    },
    []
  )

  const sendInvoiceReminder = useCallback((invoiceId: string) => {
    setDb((prev) => {
      const nextInvoices = prev.invoices.map((i) =>
        i.id === invoiceId
          ? { ...i, reminderSentAt: new Date().toISOString().slice(0, 10) }
          : i
      )
      storageService.saveInvoices(nextInvoices)
      return { ...prev, invoices: nextInvoices }
    })
  }, [])

  const addCalendarEvent = useCallback((event: CalendarEvent) => {
    setDb((prev) => {
      const nextCal = [event, ...prev.calendar]
      storageService.saveCalendar(nextCal)
      return { ...prev, calendar: nextCal }
    })
  }, [])

  const markAllNotificationsRead = useCallback(() => {
    setDb((prev) => {
      const next = prev.notifications.map((n) => ({ ...n, read: true }))
      storageService.saveNotifications(next)
      return { ...prev, notifications: next }
    })
  }, [])

  const markNotificationRead = useCallback((id: string) => {
    setDb((prev) => {
      const next = prev.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      )
      storageService.saveNotifications(next)
      return { ...prev, notifications: next }
    })
  }, [])

  const resetAllDemoData = useCallback(() => {
    const fresh = storageService.resetDemoData()
    setDb(fresh)
  }, [])

  return (
    <DataContext.Provider
      value={{
        ...db,
        saveCaseRecord,
        createCaseRecord,
        deleteCaseRecord,
        archiveCaseRecord,
        changeCaseStatus,
        findDuplicateCase,
        addDropdownOption,
        updateDropdownConfig,
        saveClient,
        saveCatalogItem,
        createInvoiceForCase,
        recordPayment,
        sendInvoiceReminder,
        addCalendarEvent,
        markAllNotificationsRead,
        markNotificationRead,
        resetAllDemoData,
        reloadData,
      }}
    >
      {children}
    </DataContext.Provider>
  )
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext)
  if (!ctx) throw new Error('useData must be used inside DataProvider')
  return ctx
}
