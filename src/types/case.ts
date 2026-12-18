export type LanguageCode = 'en' | 'hi' | 'es' | 'fr'

export type FontSizeMode = 'small' | 'standard' | 'large' | 'xlarge'

export type UserRole = 'admin' | 'case_worker' | 'viewer'

export interface UserProfile {
  id: string
  email: string
  name: string
  code: string
  role: UserRole
  branch: string
  title: string
}

export interface AppSettings {
  language: LanguageCode
  fontSize: FontSizeMode
  highContrast: boolean
  simplifiedMode: boolean
  reducedMotion: boolean
  simulateFailure: boolean
  autoSaveDrafts: boolean
  emailNotifications: boolean
  defaultBranch: string
}

export type CaseStatus =
  | 'ST_NEW'
  | 'ST_INFO_PENDING'
  | 'ST_DOCS_PENDING'
  | 'ST_IN_REVIEW'
  | 'ST_PLANNED'
  | 'ST_CONFIRMED'
  | 'ST_COMPLETED'
  | 'ST_CLOSED'
  | 'ST_ARCHIVED'

export type CasePriority = 'Normal' | 'High' | 'Urgent'

export type WorkflowTab =
  | 'overview'
  | 'master-data'
  | 'client'
  | 'transfer'
  | 'services'
  | 'billing'
  | 'documents'
  | 'tasks'
  | 'history'

export type DropdownKey =
  | 'salutation'
  | 'title'
  | 'branch'
  | 'status'
  | 'costCenter'
  | 'caseWorker'
  | 'nationality'
  | 'religion'
  | 'maritalStatus'
  | 'placeType'
  | 'mannerOfDeath'
  | 'physicianExamination'
  | 'registryOffice'
  | 'relationship'
  | 'funeralType'
  | 'cemetery'
  | 'graveType'
  | 'coffinItemNumber'
  | 'transferVehicle'
  | 'driver'
  | 'coldRoomNumber'
  | 'billingType'
  | 'invoiceRecipient'
  | 'vatCode'
  | 'transferType'
  | 'casePriority'
  | 'paymentMethod'
  | 'paymentStatus'
  | 'documentCategory'

export interface DropdownOption {
  value: string
  label: string
  description?: string
  meta?: string
  disabled?: boolean
  custom?: boolean
}

export type DropdownConfigMap = Record<DropdownKey, DropdownOption[]>

export interface FamilyContact {
  id: string
  name: string
  relationship: string
  phone: string
  email: string
  preferredMethod: 'Phone' | 'Email' | 'In-Person'
  isPrimary: boolean
}

export interface CaseServiceItem {
  id: string
  itemCode: string
  name: string
  category: string
  quantity: number
  unitPrice: number
  vatRate: number
  notes?: string
}

export interface CaseDocumentItem {
  id: string
  title: string
  category: string
  verified: boolean
  status: 'Verified' | 'Pending' | 'Draft' | 'Submitted'
  uploadedAt: string
  owner: string
  fileSize: string
  fileName?: string
  previewText?: string
}

export interface CaseTaskItem {
  id: string
  title: string
  assignedTo: string
  dueDate: string
  completed: boolean
  requiredForClose: boolean
}

export interface CaseHistoryEntry {
  id: string
  timestamp: string
  actor: string
  action: string
  field?: string
  oldValue?: string
  newValue?: string
  details: string
  category: 'status' | 'edit' | 'document' | 'billing' | 'transfer'
}

export interface PaymentRecord {
  id: string
  invoiceId: string
  caseNumber: string
  amount: number
  method: string
  date: string
  reference: string
  recordedBy: string
}

export interface InvoiceRecord {
  id: string
  invoiceNumber: string
  caseNumber: string
  deceasedName: string
  recipient: string
  vatCode: string
  netTotal: number
  vatAmount: number
  grossTotal: number
  deposit: number
  paidAmount: number
  balanceDue: number
  paymentStatus: 'Unpaid' | 'Partially paid' | 'Paid' | 'Pending' | 'Overdue' | 'Refunded'
  issuedDate: string
  dueDate: string
  reminderSentAt?: string
}

export interface TransferScheduleDetails {
  transferType: string
  pickupDate: string
  pickupTime: string
  originFacility: string
  destinationFacility: string
  destinationCountry: string
  internationalDocsVerified: boolean
  distanceKm: number
  transferStatus: 'Pending' | 'Scheduled' | 'In Transit' | 'Completed'
  hygienicCareCompleted: boolean
  personalEffectsLogged: boolean
  transferNotes: string
}

export interface ClientContactDetails {
  email: string
  mobilePhone: string
  streetAddress: string
  zipCity: string
  preferredContact: 'Phone' | 'Email' | 'In-Person'
  idDocumentNumber: string
  powerOfAttorneySigned: boolean
  clientNotes: string
}

export interface DeathCaseFormValues {
  // Header card
  orderNo: string
  deathCaseId: number | null
  branch: string
  status: CaseStatus
  costCenter: string
  caseWorker: string
  casePriority: CasePriority

  // Deceased card
  salutation: string
  title: string
  lastName: string
  firstNames: string
  birthName: string
  dateOfBirth: string
  placeOfBirth: string
  nationality: string
  religion: string
  maritalStatus: string
  lastAddress: string
  zipCity: string

  // Death card
  dateOfDeath: string
  timeOfDeath: string
  placeType: string
  placeAddress: string
  mannerOfDeath: string
  certificateNumber: string
  physicianExamination: string
  registryOffice: string
  registryNotified: boolean
  deathCertificateRequested: boolean
  corpsePassRequired: boolean
  churchDeregistration: boolean

  // Client / Funeral card
  client: string
  relationship: string
  phoneHome: string
  phoneWork: string
  funeralType: string
  cemetery: string
  graveType: string
  coffinItemNumber: string
  transferVehicle: string
  driver1: string
  driver2: string
  coldRoomNumber: string
  billingType: string

  // Billing card
  invoiceRecipient: string
  vatCode: string
  deposit: string
  remarks: string
}

export interface DeathCaseRecord extends DeathCaseFormValues {
  id: string
  isDraft: boolean
  archived: boolean
  nonNaturalAcknowledged: boolean
  createdAt: string
  updatedAt: string
  clientDetails: ClientContactDetails
  familyContacts: FamilyContact[]
  transferDetails: TransferScheduleDetails
  services: CaseServiceItem[]
  documents: CaseDocumentItem[]
  tasks: CaseTaskItem[]
  history: CaseHistoryEntry[]
}

export interface ClientDirectoryRecord {
  id: string
  name: string
  relationshipDefault: string
  phoneHome: string
  phoneWork: string
  mobile: string
  email: string
  address: string
  zipCity: string
}

export interface CatalogServiceRecord {
  itemCode: string
  name: string
  category: string
  unitPrice: number
  vatRate: number
  unit: string
  active: boolean
}

export interface StaffMember {
  code: string
  name: string
  role: string
  branch: string
  phone: string
  availability: 'Available' | 'On Duty' | 'Assigned' | 'Off Duty'
}

export interface VehicleRecord {
  plate: string
  model: string
  type: 'Hearse' | 'Transfer Van' | 'Ceremonial'
  branch: string
  status: 'Available' | 'In Use' | 'Maintenance'
  assignedCase?: string
}

export interface CalendarEvent {
  id: string
  title: string
  type: 'Funeral' | 'Transfer' | 'Appointment'
  date: string
  startTime: string
  endTime: string
  caseNumber?: string
  vehicle?: string
  driver?: string
  location: string
}

export interface NotificationItem {
  id: string
  title: string
  message: string
  time: string
  read: boolean
  caseNumber?: string
  severity: 'info' | 'warning' | 'success'
}
