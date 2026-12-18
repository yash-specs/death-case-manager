import type {
  AppSettings,
  CalendarEvent,
  CatalogServiceRecord,
  ClientDirectoryRecord,
  DeathCaseRecord,
  DropdownConfigMap,
  DropdownKey,
  DropdownOption,
  InvoiceRecord,
  NotificationItem,
  PaymentRecord,
  StaffMember,
  UserProfile,
  VehicleRecord,
} from '../types/case'
import {
  DEFAULT_DROPDOWN_CONFIG,
  INITIAL_CLIENTS,
  INITIAL_SERVICE_CATALOG,
  INITIAL_STAFF,
  INITIAL_VEHICLES,
} from '../data/seedCatalogs'
import {
  buildSeedCalendarEvents,
  buildSeedCases,
  buildSeedInvoices,
  buildSeedNotifications,
  buildSeedPayments,
} from '../data/seedCases'

const STORAGE_KEYS = {
  CASES: 'dcm_v2_cases',
  CLIENTS: 'dcm_v2_clients',
  CATALOG: 'dcm_v2_catalog',
  INVOICES: 'dcm_v2_invoices',
  PAYMENTS: 'dcm_v2_payments',
  STAFF: 'dcm_v2_staff',
  VEHICLES: 'dcm_v2_vehicles',
  CALENDAR: 'dcm_v2_calendar',
  NOTIFICATIONS: 'dcm_v2_notifications',
  DROPDOWNS: 'dcm_v2_dropdowns',
  SETTINGS: 'dcm_v2_settings',
  AUTH: 'dcm_v2_auth',
  DRAFT_WIZARD: 'dcm_v2_wizard_draft',
} as const

export const DEFAULT_SETTINGS: AppSettings = {
  language: 'en',
  fontSize: 'standard',
  highContrast: false,
  simplifiedMode: false,
  reducedMotion: false,
  simulateFailure: false,
  autoSaveDrafts: true,
  emailNotifications: true,
  defaultBranch: '01 - Head office',
}

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback
  try {
    return JSON.parse(raw) as T
  } catch {
    return fallback
  }
}

function safeWrite(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value))
}

export interface PersistedDatabase {
  cases: DeathCaseRecord[]
  clients: ClientDirectoryRecord[]
  catalog: CatalogServiceRecord[]
  invoices: InvoiceRecord[]
  payments: PaymentRecord[]
  staff: StaffMember[]
  vehicles: VehicleRecord[]
  calendar: CalendarEvent[]
  notifications: NotificationItem[]
  dropdowns: DropdownConfigMap
}

export const storageService = {
  loadAll(): PersistedDatabase {
    const existingCases = localStorage.getItem(STORAGE_KEYS.CASES)
    const cases = existingCases
      ? safeParse<DeathCaseRecord[]>(existingCases, [])
      : buildSeedCases()

    if (!existingCases) {
      safeWrite(STORAGE_KEYS.CASES, cases)
    }

    const existingInvoices = localStorage.getItem(STORAGE_KEYS.INVOICES)
    const invoices = existingInvoices
      ? safeParse<InvoiceRecord[]>(existingInvoices, [])
      : buildSeedInvoices(cases)
    if (!existingInvoices) safeWrite(STORAGE_KEYS.INVOICES, invoices)

    const existingPayments = localStorage.getItem(STORAGE_KEYS.PAYMENTS)
    const payments = existingPayments
      ? safeParse<PaymentRecord[]>(existingPayments, [])
      : buildSeedPayments(invoices)
    if (!existingPayments) safeWrite(STORAGE_KEYS.PAYMENTS, payments)

    const clients = safeParse<ClientDirectoryRecord[]>(
      localStorage.getItem(STORAGE_KEYS.CLIENTS),
      INITIAL_CLIENTS
    )
    const catalog = safeParse<CatalogServiceRecord[]>(
      localStorage.getItem(STORAGE_KEYS.CATALOG),
      INITIAL_SERVICE_CATALOG
    )
    const staff = safeParse<StaffMember[]>(
      localStorage.getItem(STORAGE_KEYS.STAFF),
      INITIAL_STAFF
    )
    const vehicles = safeParse<VehicleRecord[]>(
      localStorage.getItem(STORAGE_KEYS.VEHICLES),
      INITIAL_VEHICLES
    )
    const calendar = safeParse<CalendarEvent[]>(
      localStorage.getItem(STORAGE_KEYS.CALENDAR),
      buildSeedCalendarEvents()
    )
    const notifications = safeParse<NotificationItem[]>(
      localStorage.getItem(STORAGE_KEYS.NOTIFICATIONS),
      buildSeedNotifications()
    )

    const storedDropdowns = safeParse<Partial<DropdownConfigMap>>(
      localStorage.getItem(STORAGE_KEYS.DROPDOWNS),
      {}
    )
    const dropdowns: DropdownConfigMap = {
      ...DEFAULT_DROPDOWN_CONFIG,
      ...storedDropdowns,
    }

    return {
      cases,
      clients,
      catalog,
      invoices,
      payments,
      staff,
      vehicles,
      calendar,
      notifications,
      dropdowns,
    }
  },

  saveCases(cases: DeathCaseRecord[], simulateFailure = false): void {
    if (simulateFailure) {
      throw new Error('Simulated storage write failure (demo mode enabled).')
    }
    safeWrite(STORAGE_KEYS.CASES, cases)
  },

  saveClients(clients: ClientDirectoryRecord[]): void {
    safeWrite(STORAGE_KEYS.CLIENTS, clients)
  },

  saveCatalog(catalog: CatalogServiceRecord[]): void {
    safeWrite(STORAGE_KEYS.CATALOG, catalog)
  },

  saveInvoices(invoices: InvoiceRecord[]): void {
    safeWrite(STORAGE_KEYS.INVOICES, invoices)
  },

  savePayments(payments: PaymentRecord[]): void {
    safeWrite(STORAGE_KEYS.PAYMENTS, payments)
  },

  saveStaff(staff: StaffMember[]): void {
    safeWrite(STORAGE_KEYS.STAFF, staff)
  },

  saveVehicles(vehicles: VehicleRecord[]): void {
    safeWrite(STORAGE_KEYS.VEHICLES, vehicles)
  },

  saveCalendar(events: CalendarEvent[]): void {
    safeWrite(STORAGE_KEYS.CALENDAR, events)
  },

  saveNotifications(notifications: NotificationItem[]): void {
    safeWrite(STORAGE_KEYS.NOTIFICATIONS, notifications)
  },

  saveDropdowns(dropdowns: DropdownConfigMap): void {
    safeWrite(STORAGE_KEYS.DROPDOWNS, dropdowns)
  },

  addDropdownOption(
    current: DropdownConfigMap,
    key: DropdownKey,
    option: DropdownOption
  ): DropdownConfigMap {
    const existing = current[key] ?? []
    if (existing.some((o) => o.value.toLowerCase() === option.value.toLowerCase())) {
      return current
    }
    const next: DropdownConfigMap = {
      ...current,
      [key]: [...existing, { ...option, custom: true }],
    }
    safeWrite(STORAGE_KEYS.DROPDOWNS, next)
    return next
  },

  loadSettings(): AppSettings {
    const parsed = safeParse<Partial<AppSettings>>(
      localStorage.getItem(STORAGE_KEYS.SETTINGS),
      {}
    )
    return { ...DEFAULT_SETTINGS, ...parsed }
  },

  saveSettings(settings: AppSettings): void {
    safeWrite(STORAGE_KEYS.SETTINGS, settings)
  },

  loadAuthUser(): UserProfile | null {
    return safeParse<UserProfile | null>(
      localStorage.getItem(STORAGE_KEYS.AUTH),
      null
    )
  },

  saveAuthUser(user: UserProfile | null): void {
    if (!user) {
      localStorage.removeItem(STORAGE_KEYS.AUTH)
    } else {
      safeWrite(STORAGE_KEYS.AUTH, user)
    }
  },

  loadWizardDraft(): Record<string, unknown> | null {
    return safeParse<Record<string, unknown> | null>(
      localStorage.getItem(STORAGE_KEYS.DRAFT_WIZARD),
      null
    )
  },

  saveWizardDraft(draft: Record<string, unknown> | null): void {
    if (!draft) {
      localStorage.removeItem(STORAGE_KEYS.DRAFT_WIZARD)
    } else {
      safeWrite(STORAGE_KEYS.DRAFT_WIZARD, draft)
    }
  },

  generateNextOrderNo(cases: DeathCaseRecord[]): string {
    const maxNum = cases.reduce((max, c) => {
      const n = Number(c.orderNo.split('-')[1]) || 0
      return Math.max(max, n)
    }, 1848)
    return `2026-${maxNum + 1}`
  },

  generateNextDeathCaseId(cases: DeathCaseRecord[]): number {
    const maxId = cases.reduce(
      (max, c) => (c.deathCaseId ? Math.max(max, c.deathCaseId) : max),
      2848
    )
    return maxId + 1
  },

  exportAllJson(): string {
    const db = this.loadAll()
    const settings = this.loadSettings()
    return JSON.stringify({ exportedAt: new Date().toISOString(), settings, ...db }, null, 2)
  },

  resetDemoData(): PersistedDatabase {
    Object.values(STORAGE_KEYS).forEach((k) => {
      if (k !== STORAGE_KEYS.AUTH && k !== STORAGE_KEYS.SETTINGS) {
        localStorage.removeItem(k)
      }
    })
    return this.loadAll()
  },
}
