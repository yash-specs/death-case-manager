import type {
  CalendarEvent,
  CaseStatus,
  DeathCaseFormValues,
  DeathCaseRecord,
  InvoiceRecord,
  NotificationItem,
  PaymentRecord,
} from '../types/case'

export function createEmptyCaseValues(
  orderNo = '2026-1849',
  branch = '01 - Head office',
  caseWorker = 'SBK'
): DeathCaseFormValues {
  return {
    orderNo,
    deathCaseId: null,
    branch,
    status: 'ST_NEW',
    costCenter: '',
    caseWorker,
    casePriority: 'Normal',

    salutation: '',
    title: '',
    lastName: '',
    firstNames: '',
    birthName: '',
    dateOfBirth: '',
    placeOfBirth: '',
    nationality: 'German',
    religion: '',
    maritalStatus: '',
    lastAddress: '',
    zipCity: '',

    dateOfDeath: '',
    timeOfDeath: '',
    placeType: '',
    placeAddress: '',
    mannerOfDeath: 'natural',
    certificateNumber: '',
    physicianExamination: '',
    registryOffice: '',
    registryNotified: false,
    deathCertificateRequested: false,
    corpsePassRequired: false,
    churchDeregistration: false,

    client: '',
    relationship: '',
    phoneHome: '',
    phoneWork: '',
    funeralType: '',
    cemetery: '',
    graveType: '',
    coffinItemNumber: '',
    transferVehicle: 'S-BK 112',
    driver1: '',
    driver2: '',
    coldRoomNumber: '',
    billingType: 'Private',

    invoiceRecipient: '= Client',
    vatCode: '19',
    deposit: '0.00',
    remarks: '',
  }
}

export function createDemoFilledValues(orderNo: string): DeathCaseFormValues {
  return {
    orderNo,
    deathCaseId: null,
    branch: '01 - Head office',
    status: 'ST_NEW',
    costCenter: 'CC-200',
    caseWorker: 'SBK',
    casePriority: 'Normal',

    salutation: 'Mr.',
    title: 'Dr.',
    lastName: 'Hoffmann',
    firstNames: 'Karl-Heinz',
    birthName: 'Hoffmann',
    dateOfBirth: '1943-06-18',
    placeOfBirth: 'Stuttgart',
    nationality: 'German',
    religion: 'Protestant',
    maritalStatus: 'Married',
    lastAddress: 'Königstraße 52',
    zipCity: '70173 Stuttgart',

    dateOfDeath: '2026-12-16',
    timeOfDeath: '10:25',
    placeType: 'Hospital',
    placeAddress: 'Klinikum Stuttgart, Kriegsbergstraße 60',
    mannerOfDeath: 'natural',
    certificateNumber: `CERT-${orderNo}-01`,
    physicianExamination: 'Dr. Anna Richter',
    registryOffice: 'Standesamt Mitte',
    registryNotified: true,
    deathCertificateRequested: true,
    corpsePassRequired: false,
    churchDeregistration: true,

    client: 'Martin Schneider',
    relationship: 'Son',
    phoneHome: '+49 711 2231900',
    phoneWork: '+49 711 2231988',
    funeralType: 'Burial',
    cemetery: 'Hauptfriedhof',
    graveType: 'Family grave',
    coffinItemNumber: 'C-101 Oak classic',
    transferVehicle: 'S-BK 112',
    driver1: 'Michael Brandt',
    driver2: 'Thomas Keller',
    coldRoomNumber: 'CR-1',
    billingType: 'Private',

    invoiceRecipient: '= Client',
    vatCode: '19',
    deposit: '1200.00',
    remarks: 'Family requested morning chapel service with organ music.',
  }
}

const SAMPLE_PEOPLE = [
  { sal: 'Mr.', title: 'Dipl.-Ing.', last: 'Baumann', first: 'Friedrich Wilhelm', birth: 'Baumann', dob: '1941-04-14', pob: 'Dresden', dod: '2026-12-16', client: 'Klara Baumann', rel: 'Spouse', funeral: 'Burial', grave: 'Family grave', cem: 'Hauptfriedhof' },
  { sal: 'Mrs.', title: 'Dr.', last: 'Hartmann', first: 'Hildegard Maria', birth: 'Seidel', dob: '1938-11-02', pob: 'Munich', dod: '2026-12-13', client: 'Dr. Henrik Hartmann', rel: 'Son', funeral: 'Cremation', grave: 'Urn grave', cem: 'Waldfriedhof' },
  { sal: 'Mr.', title: '', last: 'Krüger', first: 'Walter Ernst', birth: 'Krüger', dob: '1950-07-22', pob: 'Hamburg', dod: '2026-12-11', client: 'Sabine Krüger', rel: 'Daughter', funeral: 'Direct cremation', grave: 'Anonymous grave', cem: 'Nordfriedhof' },
  { sal: 'Mr.', title: '', last: 'Nowak', first: 'Janusz', birth: 'Nowak', dob: '1947-01-19', pob: 'Poznań', dod: '2026-12-08', client: 'Municipal Welfare Office Mitte', rel: 'Legal representative', funeral: 'Direct burial', grave: 'Community grave', cem: 'Suedfriedhof' },
  { sal: 'Mrs.', title: '', last: 'Lehmann', first: 'Gertrud Anna', birth: 'Koch', dob: '1936-09-03', pob: 'Leipzig', dod: '2026-12-15', client: 'Stefan Lehmann', rel: 'Son', funeral: 'Traditional funeral', grave: 'Double grave', cem: 'Hauptfriedhof' },
  { sal: 'Mr.', title: 'Prof.', last: 'Weber', first: 'Heinrich Otto', birth: 'Weber', dob: '1939-02-27', pob: 'Frankfurt', dod: '2026-12-10', client: 'Claudia Weber', rel: 'Daughter', funeral: 'Cremation', grave: 'Urn wall niche', cem: 'Parkfriedhof' },
  { sal: 'Mrs.', title: '', last: 'Bauer', first: 'Ursula', birth: 'Maier', dob: '1944-08-12', pob: 'Cologne', dod: '2026-12-14', client: 'Peter Bauer', rel: 'Spouse', funeral: 'Religious funeral', grave: 'Single grave', cem: 'Suedfriedhof' },
  { sal: 'Mr.', title: '', last: 'Yilmaz', first: 'Mehmet', birth: 'Yilmaz', dob: '1952-05-30', pob: 'Ankara', dod: '2026-12-12', client: 'Ayse Yilmaz', rel: 'Spouse', funeral: 'Religious funeral', grave: 'Single grave', cem: 'Hauptfriedhof' },
  { sal: 'Mrs.', title: '', last: 'Schulz', first: 'Ingeborg', birth: 'Wolf', dob: '1940-12-05', pob: 'Bremen', dod: '2026-12-09', client: 'Katja Schulz', rel: 'Daughter', funeral: 'Cremation', grave: 'Tree burial', cem: 'Waldfriedhof' },
  { sal: 'Mr.', title: '', last: 'Richter', first: 'Werner', birth: 'Richter', dob: '1945-03-17', pob: 'Nuremberg', dod: '2026-12-07', client: 'Frank Richter', rel: 'Son', funeral: 'Burial', grave: 'Single grave', cem: 'Nordfriedhof' },
  { sal: 'Mrs.', title: '', last: 'Keller', first: 'Helga', birth: 'Klein', dob: '1942-10-21', pob: 'Bonn', dod: '2026-12-06', client: 'Sabine Keller', rel: 'Daughter', funeral: 'Non-religious funeral', grave: 'Urn grave', cem: 'Parkfriedhof' },
  { sal: 'Mr.', title: '', last: 'Schmitt', first: 'Günter', birth: 'Schmitt', dob: '1937-07-08', pob: 'Mainz', dod: '2026-12-05', client: 'Monika Schmitt', rel: 'Spouse', funeral: 'Burial', grave: 'Double grave', cem: 'Hauptfriedhof' },
  { sal: 'Mrs.', title: '', last: 'Krause', first: 'Renate', birth: 'Braun', dob: '1948-11-11', pob: 'Kiel', dod: '2026-12-04', client: 'Jörg Krause', rel: 'Son', funeral: 'Memorial service', grave: 'Urn grave', cem: 'Waldfriedhof' },
  { sal: 'Mr.', title: '', last: 'Zimmermann', first: 'Dieter', birth: 'Zimmermann', dob: '1951-01-29', pob: 'Essen', dod: '2026-12-03', client: 'Birgit Zimmermann', rel: 'Spouse', funeral: 'Cremation', grave: 'Urn wall niche', cem: 'Suedfriedhof' },
  { sal: 'Mrs.', title: '', last: 'Braun', first: 'Elfriede', birth: 'Fuchs', dob: '1935-06-14', pob: 'Augsburg', dod: '2026-12-02', client: 'Thomas Braun', rel: 'Son', funeral: 'Burial', grave: 'Family grave', cem: 'Hauptfriedhof' },
  { sal: 'Mr.', title: 'Dr.', last: 'Hofmann', first: 'Rolf', birth: 'Hofmann', dob: '1946-04-02', pob: 'Heidelberg', dod: '2026-12-01', client: 'Anja Hofmann', rel: 'Daughter', funeral: 'Cremation', grave: 'Tree burial', cem: 'Waldfriedhof' },
  { sal: 'Mrs.', title: '', last: 'Schröder', first: 'Lieselotte', birth: 'Beck', dob: '1934-09-18', pob: 'Lübeck', dod: '2026-11-29', client: 'Uwe Schröder', rel: 'Son', funeral: 'Direct burial', grave: 'Anonymous grave', cem: 'Nordfriedhof' },
  { sal: 'Mr.', title: '', last: 'Lange', first: 'Manfred', birth: 'Lange', dob: '1949-08-25', pob: 'Hannover', dod: '2026-11-27', client: 'Heike Lange', rel: 'Spouse', funeral: 'Burial', grave: 'Single grave', cem: 'Parkfriedhof' },
  { sal: 'Mrs.', title: '', last: 'Werner', first: 'Christa', birth: 'Schubert', dob: '1943-02-09', pob: 'Dortmund', dod: '2026-11-25', client: 'Markus Werner', rel: 'Son', funeral: 'Cremation', grave: 'Urn grave', cem: 'Suedfriedhof' },
  { sal: 'Mr.', title: '', last: 'Meier', first: 'Wolfgang', birth: 'Meier', dob: '1941-12-12', pob: 'Regensburg', dod: '2026-11-23', client: 'Gisela Meier', rel: 'Spouse', funeral: 'Traditional funeral', grave: 'Double grave', cem: 'Hauptfriedhof' },
  { sal: 'Mrs.', title: '', last: 'Frank', first: 'Margarete', birth: 'Horn', dob: '1938-05-06', pob: 'Ulm', dod: '2026-11-20', client: 'Bernd Frank', rel: 'Son', funeral: 'Burial', grave: 'Single grave', cem: 'Nordfriedhof' },
  { sal: 'Mr.', title: '', last: 'Berger', first: 'Harald', birth: 'Berger', dob: '1954-10-03', pob: 'Freiburg', dod: '2026-11-18', client: 'Karin Berger', rel: 'Spouse', funeral: 'Cremation', grave: 'Urn grave', cem: 'Waldfriedhof' },
  { sal: 'Mrs.', title: '', last: 'Fuchs', first: 'Ilse', birth: 'Stein', dob: '1939-03-22', pob: 'Würzburg', dod: '2026-11-15', client: 'Petra Fuchs', rel: 'Daughter', funeral: 'Religious funeral', grave: 'Family grave', cem: 'Hauptfriedhof' },
  { sal: 'Mr.', title: '', last: 'Vogel', first: 'Jürgen', birth: 'Vogel', dob: '1947-07-16', pob: 'Kassel', dod: '2026-11-12', client: 'Sabine Vogel', rel: 'Spouse', funeral: 'Direct cremation', grave: 'Community grave', cem: 'Parkfriedhof' },
  { sal: 'Mrs.', title: '', last: 'Stein', first: 'Edith', birth: 'Kramer', dob: '1942-01-28', pob: 'Erfurt', dod: '2026-11-10', client: 'Oliver Stein', rel: 'Son', funeral: 'Burial', grave: 'Single grave', cem: 'Suedfriedhof' },
  { sal: 'Mr.', title: '', last: 'Peters', first: 'Bernd', birth: 'Peters', dob: '1953-09-09', pob: 'Rostock', dod: '2026-11-08', client: 'Anke Peters', rel: 'Spouse', funeral: 'Cremation', grave: 'Tree burial', cem: 'Waldfriedhof' },
]

const STATUS_SEQUENCE: CaseStatus[] = [
  'ST_NEW',
  'ST_CONFIRMED',
  'ST_DOCS_PENDING',
  'ST_COMPLETED',
  'ST_PLANNED',
  'ST_IN_REVIEW',
  'ST_INFO_PENDING',
  'ST_CLOSED',
  'ST_CONFIRMED',
  'ST_COMPLETED',
  'ST_PLANNED',
  'ST_CLOSED',
  'ST_ARCHIVED',
  'ST_DOCS_PENDING',
  'ST_COMPLETED',
  'ST_NEW',
  'ST_INFO_PENDING',
  'ST_PLANNED',
  'ST_CONFIRMED',
  'ST_CLOSED',
  'ST_ARCHIVED',
  'ST_COMPLETED',
  'ST_DOCS_PENDING',
  'ST_CLOSED',
  'ST_NEW',
  'ST_INFO_PENDING',
]

const BRANCHES = ['01 - Head office', '02 - North', '03 - South']
const WORKERS = ['SBK', 'MKE', 'TLH', 'AWR']

export function buildSeedCases(): DeathCaseRecord[] {
  return SAMPLE_PEOPLE.map((p, idx) => {
    const orderNum = 1848 - idx
    const orderNo = `2026-${orderNum}`
    const status = STATUS_SEQUENCE[idx] ?? 'ST_NEW'
    const isDraft = idx === 24 || idx === 25
    const archived = status === 'ST_ARCHIVED'
    const branch = idx === 0 ? '01 - Head office' : BRANCHES[idx % BRANCHES.length]
    const caseWorker = idx === 0 ? 'SBK' : WORKERS[idx % WORKERS.length]
    const isNonNatural = idx === 5

    return {
      id: `case-${orderNum}`,
      orderNo,
      deathCaseId: 1000 + orderNum,
      branch,
      status,
      costCenter: idx % 2 === 0 ? 'CC-200' : 'CC-300',
      caseWorker,
      casePriority: idx % 5 === 0 ? 'High' : idx === 2 ? 'Urgent' : 'Normal',

      salutation: p.sal,
      title: p.title,
      lastName: p.last,
      firstNames: p.first,
      birthName: p.birth,
      dateOfBirth: p.dob,
      placeOfBirth: p.pob,
      nationality: idx === 3 ? 'Polish' : idx === 7 ? 'Turkish' : 'German',
      religion: idx === 7 ? 'Muslim' : idx % 2 === 0 ? 'Protestant' : 'Catholic',
      maritalStatus: idx % 3 === 0 ? 'Married' : idx % 3 === 1 ? 'Widowed' : 'Divorced',
      lastAddress: `Hauptstraße ${12 + idx * 3}`,
      zipCity: `${10115 + idx * 10} Berlin`,

      dateOfDeath: p.dod,
      timeOfDeath: `${String(6 + (idx % 14)).padStart(2, '0')}:${String((idx * 15) % 60).padStart(2, '0')}`,
      placeType: idx % 3 === 0 ? 'Hospital' : idx % 3 === 1 ? 'Home / residence' : 'Nursing home',
      placeAddress: idx % 3 === 0 ? 'Charité Campus Mitte, Charitéplatz 1' : `Hauptstraße ${12 + idx * 3}`,
      mannerOfDeath: isNonNatural ? 'non-natural' : 'natural',
      certificateNumber: `CERT-2026-${88412 - idx}`,
      physicianExamination: idx % 2 === 0 ? 'Dr. Anna Richter' : 'Dr. Paul Neumann',
      registryOffice: idx % 2 === 0 ? 'Standesamt Mitte' : 'Standesamt Nord',
      registryNotified: idx < 20,
      deathCertificateRequested: true,
      corpsePassRequired: idx === 2,
      churchDeregistration: idx % 2 === 0,

      client: p.client,
      relationship: p.rel,
      phoneHome: `+49 30 ${4120000 + idx * 111}`,
      phoneWork: `+49 30 ${9012000 + idx * 222}`,
      funeralType: p.funeral,
      cemetery: p.cem,
      graveType: p.grave,
      coffinItemNumber: p.funeral.includes('Cremation') ? 'C-102 Pine simple' : 'C-101 Oak classic',
      transferVehicle: idx === 0 ? 'S-BK 112' : idx % 2 === 0 ? 'S-BK 114' : 'S-BK 207',
      driver1: idx % 2 === 0 ? 'Michael Brandt' : 'Thomas Keller',
      driver2: idx % 2 === 0 ? 'Stefan Vogel' : 'Andreas Maier',
      coldRoomNumber: idx === 0 ? 'CR-1' : idx === 1 ? 'CR-3' : 'CR-4',
      billingType: idx === 3 ? 'Social welfare' : idx === 1 ? 'Insurance' : 'Private',

      invoiceRecipient: '= Client',
      vatCode: '19',
      deposit: idx === 0 ? '1500.00' : idx % 2 === 0 ? '500.00' : '0.00',
      remarks:
        idx === 0
          ? 'Family requested quiet morning service at Central Chapel. Three certified death certificate copies needed.'
          : `Standard operational case notes for ${orderNo}.`,

      isDraft,
      archived,
      nonNaturalAcknowledged: !isNonNatural,
      createdAt: `${p.dod}T08:15:00Z`,
      updatedAt: `${p.dod}T14:30:00Z`,
      clientDetails: {
        email: `${p.client.toLowerCase().replace(/[^a-z]/g, '.')}@example.de`,
        mobilePhone: `+49 171 ${4409000 + idx * 37}`,
        streetAddress: `Hauptstraße ${12 + idx * 3}`,
        zipCity: `${10115 + idx * 10} Berlin`,
        preferredContact: idx % 2 === 0 ? 'Phone' : 'Email',
        idDocumentNumber: `DE-P-${884100 + idx}`,
        powerOfAttorneySigned: idx < 18,
        clientNotes: 'Contact during business hours.',
      },
      familyContacts: [
        {
          id: `fc-${orderNum}-1`,
          name: p.client,
          relationship: p.rel,
          phone: `+49 30 ${4120000 + idx * 111}`,
          email: `${p.client.toLowerCase().replace(/[^a-z]/g, '.')}@example.de`,
          preferredMethod: 'Phone',
          isPrimary: true,
        },
      ],
      transferDetails: {
        transferType: idx === 2 ? 'International transfer' : 'Local transfer',
        pickupDate: p.dod,
        pickupTime: '11:30',
        originFacility: idx % 3 === 0 ? 'Charité Campus Mitte' : `Hauptstraße ${12 + idx * 3}`,
        destinationFacility: 'Head Office Cold Storage',
        destinationCountry: idx === 2 ? 'Netherlands' : 'Germany',
        internationalDocsVerified: idx !== 2,
        distanceKm: 12 + (idx % 20),
        transferStatus: idx < 3 ? 'Scheduled' : 'Completed',
        hygienicCareCompleted: idx > 0,
        personalEffectsLogged: true,
        transferNotes: 'Personal effects logged in custody bag.',
      },
      services: [
        {
          id: `srv-${orderNum}-1`,
          itemCode: 'SRV-100',
          name: 'Basic Case Administration & Registry Filing',
          category: 'Administration',
          quantity: 1,
          unitPrice: 380,
          vatRate: 0.19,
        },
        {
          id: `srv-${orderNum}-2`,
          itemCode: 'SRV-125',
          name: 'Hearse Transfer (Local Pickup)',
          category: 'Transfer',
          quantity: 1,
          unitPrice: 340,
          vatRate: 0.19,
        },
        {
          id: `srv-${orderNum}-3`,
          itemCode: p.funeral.includes('Cremation') ? 'C-102' : 'C-101',
          name: p.funeral.includes('Cremation') ? 'C-102 Pine simple Coffin' : 'C-101 Oak classic Coffin',
          category: 'Coffin & Urn',
          quantity: 1,
          unitPrice: p.funeral.includes('Cremation') ? 690 : 1450,
          vatRate: 0.19,
        },
      ],
      documents: [
        {
          id: `doc-${orderNum}-1`,
          title: 'Medical Death Certificate',
          category: 'Death certificate',
          verified: idx > 1,
          status: idx > 1 ? 'Verified' : 'Pending',
          uploadedAt: `${p.dod} 12:10`,
          owner: caseWorker,
          fileSize: '1.2 MB',
          fileName: `death_cert_${orderNo}.pdf`,
          previewText: `Official medical death certificate for ${p.first} ${p.last} (${orderNo}).`,
        },
        {
          id: `doc-${orderNum}-2`,
          title: 'Client Authorization Form',
          category: 'Authorization',
          verified: idx !== 2,
          status: idx !== 2 ? 'Verified' : 'Draft',
          uploadedAt: `${p.dod} 13:05`,
          owner: caseWorker,
          fileSize: '640 KB',
          fileName: `authorization_${orderNo}.pdf`,
          previewText: `Signed client authorization from ${p.client}.`,
        },
      ],
      tasks: [
        {
          id: `tsk-${orderNum}-1`,
          title: 'Verify official death certificate',
          assignedTo: caseWorker,
          dueDate: p.dod,
          completed: idx > 0,
          requiredForClose: true,
        },
        {
          id: `tsk-${orderNum}-2`,
          title: 'Confirm cemetery / crematorium slot',
          assignedTo: caseWorker,
          dueDate: '2026-12-20',
          completed: status === 'ST_CONFIRMED' || status === 'ST_COMPLETED' || status === 'ST_CLOSED',
          requiredForClose: true,
        },
        {
          id: `tsk-${orderNum}-3`,
          title: 'Finalize invoice & settle balance',
          assignedTo: 'MKE',
          dueDate: '2026-12-24',
          completed: status === 'ST_CLOSED',
          requiredForClose: true,
        },
      ],
      history: [
        {
          id: `h-${orderNum}-1`,
          timestamp: `${p.dod} 08:15`,
          actor: caseWorker,
          action: `Case created (${status})`,
          details: `Order ${orderNo} registered at ${branch}.`,
          category: 'status',
        },
      ],
    }
  })
}

export function buildSeedInvoices(cases: DeathCaseRecord[]): InvoiceRecord[] {
  return cases.slice(0, 8).map((c, idx) => {
    const netTotal = c.services.reduce((s, item) => s + item.unitPrice * item.quantity, 0)
    const vatPct = Number(c.vatCode) / 100 || 0.19
    const vatAmount = Math.round(netTotal * vatPct * 100) / 100
    const grossTotal = Math.round((netTotal + vatAmount) * 100) / 100
    const deposit = Number(c.deposit) || 0
    const paidAmount = idx % 3 === 0 ? grossTotal : deposit
    const balanceDue = Math.max(0, Math.round((grossTotal - paidAmount) * 100) / 100)
    const paymentStatus: InvoiceRecord['paymentStatus'] =
      balanceDue === 0
        ? 'Paid'
        : idx === 2
          ? 'Overdue'
          : paidAmount > 0
            ? 'Partially paid'
            : 'Unpaid'

    return {
      id: `inv-${c.orderNo}`,
      invoiceNumber: `INV-${c.orderNo}`,
      caseNumber: c.orderNo,
      deceasedName: `${c.lastName}, ${c.firstNames}`,
      recipient: c.invoiceRecipient === '= Client' ? c.client : c.invoiceRecipient,
      vatCode: c.vatCode,
      netTotal,
      vatAmount,
      grossTotal,
      deposit,
      paidAmount,
      balanceDue,
      paymentStatus,
      issuedDate: c.dateOfDeath,
      dueDate: '2026-12-30',
    }
  })
}

export function buildSeedPayments(invoices: InvoiceRecord[]): PaymentRecord[] {
  return invoices
    .filter((i) => i.paidAmount > 0)
    .map((inv, idx) => ({
      id: `pay-${idx + 1}`,
      invoiceId: inv.id,
      caseNumber: inv.caseNumber,
      amount: inv.paidAmount,
      method: idx % 2 === 0 ? 'Bank transfer' : 'Debit card',
      date: inv.issuedDate,
      reference: `TXN-${inv.caseNumber}`,
      recordedBy: 'SBK',
    }))
}

export function buildSeedCalendarEvents(): CalendarEvent[] {
  return [
    {
      id: 'ev-1',
      title: 'Chapel Service — Friedrich Baumann',
      type: 'Funeral',
      date: '2026-12-20',
      startTime: '10:00',
      endTime: '11:30',
      caseNumber: '2026-1848',
      vehicle: 'S-BK 112',
      driver: 'Michael Brandt',
      location: 'Hauptfriedhof Chapel',
    },
    {
      id: 'ev-2',
      title: 'Cremation Ceremony — Hildegard Hartmann',
      type: 'Funeral',
      date: '2026-12-21',
      startTime: '11:00',
      endTime: '12:00',
      caseNumber: '2026-1847',
      vehicle: 'S-BK 207',
      driver: 'Thomas Keller',
      location: 'Waldfriedhof',
    },
    {
      id: 'ev-3',
      title: 'International Transfer Prep — Walter Krüger',
      type: 'Transfer',
      date: '2026-12-19',
      startTime: '14:00',
      endTime: '16:00',
      caseNumber: '2026-1846',
      vehicle: 'S-BK 114',
      driver: 'Lukas Schneider',
      location: 'Head Office -> Border Desk',
    },
    {
      id: 'ev-4',
      title: 'Family Arrangement Meeting — Lehmann',
      type: 'Appointment',
      date: '2026-12-18',
      startTime: '16:00',
      endTime: '17:00',
      caseNumber: '2026-1844',
      location: '01 - Head office Room B',
    },
  ]
}

export function buildSeedNotifications(): NotificationItem[] {
  return [
    {
      id: 'notif-1',
      title: 'Case 2026-1848 awaiting registry certificate copy',
      message: 'Standesamt Mitte copy requested by SBK.',
      time: '15 mins ago',
      read: false,
      caseNumber: '2026-1848',
      severity: 'info',
    },
    {
      id: 'notif-2',
      title: 'Non-natural death review flagged (2026-1843)',
      message: 'Verify with Ms. Kessler (ext. -14) before finalizing scheduling.',
      time: '1 hour ago',
      read: false,
      caseNumber: '2026-1843',
      severity: 'warning',
    },
    {
      id: 'notif-3',
      title: 'Invoice INV-2026-1846 overdue',
      message: 'Payment reminder may be issued from Billing & Invoices.',
      time: 'Yesterday',
      read: false,
      caseNumber: '2026-1846',
      severity: 'warning',
    },
  ]
}
