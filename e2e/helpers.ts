const STORAGE_KEY = 'loan-application-draft'

function createInitialApplicationData() {
  return {
    loanType: null as 'personal' | 'home' | 'business' | null,
    personalInfo: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      gender: '' as 'male' | 'female' | 'other' | '',
    },
    identity: {
      pan: '',
      panVerified: 'idle' as const,
      panName: '',
      aadhaar: '',
      aadhaarVerified: 'idle' as const,
      aadhaarOtp: '',
    },
    address: {
      line1: '',
      line2: '',
      city: '',
      state: '',
      pincode: '',
      residenceType: '' as 'owned' | 'rented' | 'family' | '',
      yearsAtAddress: null as number | null,
    },
    employment: {
      employmentType: '' as 'salaried' | 'self-employed' | 'business-owner' | '',
      employerName: '',
      designation: '',
      monthlyIncome: null as number | null,
      yearsEmployed: null as number | null,
      businessName: '',
      businessType: '',
      gstNumber: '',
      yearsInBusiness: null as number | null,
      annualTurnover: null as number | null,
    },
    loanDetails: {
      loanAmount: null as number | null,
      tenureMonths: null as number | null,
      purpose: '',
      propertyType: '',
      propertyValue: null as number | null,
      downPayment: null as number | null,
      hasCoApplicant: false,
      coApplicantName: '',
      coApplicantIncome: null as number | null,
      businessLoanPurpose: '',
    },
    documents: [] as Array<Record<string, unknown>>,
    signature: '',
    consentGiven: false,
  }
}

export function buildPersistedState(overrides: {
  currentStep?: number
  data?: Record<string, unknown>
  lastSavedAt?: string
}) {
  const base = createInitialApplicationData()
  const data = overrides.data ?? {}

  return {
    state: {
      currentStep: overrides.currentStep ?? 0,
      data: {
        ...base,
        ...data,
        personalInfo: { ...base.personalInfo, ...(data.personalInfo as object) },
        identity: { ...base.identity, ...(data.identity as object) },
        address: { ...base.address, ...(data.address as object) },
        employment: { ...base.employment, ...(data.employment as object) },
        loanDetails: { ...base.loanDetails, ...(data.loanDetails as object) },
        documents: (data.documents as unknown[]) ?? base.documents,
      },
      preApproval: null,
      lastSavedAt: overrides.lastSavedAt ?? new Date().toISOString(),
    },
    version: 0,
  }
}

export async function seedApplicationState(
  page: { evaluate: (fn: (payload: string) => void, arg: string) => Promise<void> },
  overrides: Parameters<typeof buildPersistedState>[0],
) {
  const payload = JSON.stringify(buildPersistedState(overrides))
  await page.evaluate(
    (stored) => {
      localStorage.setItem('loan-application-draft', stored)
    },
    payload,
  )
}

export async function resumeIfNeeded(page: {
  getByTestId: (id: string) => { isVisible: () => Promise<boolean>; click: () => Promise<void> }
}) {
  if (await page.getByTestId('resume-banner').isVisible()) {
    await page.getByTestId('resume-draft').click()
  }
}

export { STORAGE_KEY }
