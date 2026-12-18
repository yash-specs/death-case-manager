import { z } from 'zod'

const PHONE_REGEX = /^[+\d\s\-()/.]{6,24}$/

export const deathCaseFormSchema = z
  .object({
    orderNo: z.string().trim().min(1, 'Order no. is required'),
    deathCaseId: z.number().nullable(),
    branch: z.string().trim().min(1, 'Branch is required'),
    status: z.enum([
      'ST_NEW',
      'ST_INFO_PENDING',
      'ST_DOCS_PENDING',
      'ST_IN_REVIEW',
      'ST_PLANNED',
      'ST_CONFIRMED',
      'ST_COMPLETED',
      'ST_CLOSED',
      'ST_ARCHIVED',
    ]),
    costCenter: z.string().trim(),
    caseWorker: z.string().trim().min(1, 'Case worker is required'),
    casePriority: z.enum(['Normal', 'High', 'Urgent']),

    salutation: z.string().trim().min(1, 'Salutation is required'),
    title: z.string().trim(),
    lastName: z.string().trim().min(1, 'Last name is required'),
    firstNames: z.string().trim().min(1, 'First name(s) is required'),
    birthName: z.string().trim(),
    dateOfBirth: z.string().trim().min(1, 'Date of birth is required'),
    placeOfBirth: z.string().trim(),
    nationality: z.string().trim(),
    religion: z.string().trim(),
    maritalStatus: z.string().trim().min(1, 'Marital status is required'),
    lastAddress: z.string().trim(),
    zipCity: z
      .string()
      .trim()
      .refine(
        (v) => v === '' || v.length >= 4,
        'Enter a valid ZIP and city (e.g. 14050 Berlin)'
      ),

    dateOfDeath: z.string().trim().min(1, 'Date of death is required'),
    timeOfDeath: z
      .string()
      .trim()
      .refine(
        (v) => v === '' || /^([01]\d|2[0-3]):([0-5]\d)$/.test(v),
        'Use 24-hour HH:MM format (e.g. 14:30)'
      ),
    placeType: z.string().trim().min(1, 'Place type is required'),
    placeAddress: z.string().trim(),
    mannerOfDeath: z.string().trim().min(1, 'Manner of death is required'),
    certificateNumber: z.string().trim(),
    physicianExamination: z.string().trim(),
    registryOffice: z.string().trim(),
    registryNotified: z.boolean(),
    deathCertificateRequested: z.boolean(),
    corpsePassRequired: z.boolean(),
    churchDeregistration: z.boolean(),

    client: z.string().trim().min(1, 'Client is required'),
    relationship: z.string().trim(),
    phoneHome: z
      .string()
      .trim()
      .refine(
        (v) => v === '' || PHONE_REGEX.test(v),
        'Enter a valid phone number (digits, +, spaces, or -)'
      ),
    phoneWork: z
      .string()
      .trim()
      .refine(
        (v) => v === '' || PHONE_REGEX.test(v),
        'Enter a valid phone number (digits, +, spaces, or -)'
      ),
    funeralType: z.string().trim().min(1, 'Funeral type is required'),
    cemetery: z.string().trim(),
    graveType: z.string().trim(),
    coffinItemNumber: z.string().trim(),
    transferVehicle: z.string().trim(),
    driver1: z.string().trim(),
    driver2: z.string().trim(),
    coldRoomNumber: z.string().trim(),
    billingType: z.string().trim().min(1, 'Billing type is required'),

    invoiceRecipient: z.string().trim(),
    vatCode: z.string().trim().min(1, 'VAT code is required'),
    deposit: z
      .string()
      .trim()
      .refine((val) => {
        if (val === '') return true
        const n = Number(val.replace(',', '.'))
        return !Number.isNaN(n) && n >= 0
      }, 'Deposit must be a valid amount >= 0'),
    remarks: z.string().trim(),
  })
  .superRefine((data, ctx) => {
    const today = new Date()
    today.setHours(23, 59, 59, 999)

    if (data.dateOfDeath) {
      const dod = new Date(data.dateOfDeath)
      if (!Number.isNaN(dod.getTime()) && dod > today) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: 'Date of death cannot be in the future',
          path: ['dateOfDeath'],
        })
      }
      if (data.dateOfBirth) {
        const dob = new Date(data.dateOfBirth)
        if (!Number.isNaN(dob.getTime()) && dod < dob) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'Date of death cannot be before date of birth',
            path: ['dateOfDeath'],
          })
        }
      }
    }

    if (
      data.driver1 &&
      data.driver2 &&
      data.driver1.trim() === data.driver2.trim()
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: 'Driver 2 cannot be the same person as Driver 1',
        path: ['driver2'],
      })
    }
  })

export type DeathCaseSchemaType = z.infer<typeof deathCaseFormSchema>
