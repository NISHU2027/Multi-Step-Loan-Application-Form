export type LoanType = 'personal' | 'home' | 'business'

export type EmploymentType = 'salaried' | 'self-employed' | 'business-owner'

export type VerificationStatus = 'idle' | 'pending' | 'verified' | 'failed'

export interface UploadedDocument {
  id: string
  name: string
  type: string
  size: number
  previewUrl: string
  compressedSize?: number
  category: DocumentCategory
}

export type DocumentCategory =
  | 'idProof'
  | 'addressProof'
  | 'incomeProof'
  | 'propertyDocuments'
  | 'businessRegistration'
  | 'gstCertificate'
  | 'financialStatements'
  | 'bankStatements'

export interface LoanApplicationData {
  loanType: LoanType | null
  personalInfo: {
    firstName: string
    lastName: string
    email: string
    phone: string
    dateOfBirth: string
    gender: 'male' | 'female' | 'other' | ''
  }
  identity: {
    pan: string
    panVerified: VerificationStatus
    panName: string
    aadhaar: string
    aadhaarVerified: VerificationStatus
    aadhaarOtp: string
  }
  address: {
    line1: string
    line2: string
    city: string
    state: string
    pincode: string
    residenceType: 'owned' | 'rented' | 'family' | ''
    yearsAtAddress: number | null
  }
  employment: {
    employmentType: EmploymentType | ''
    employerName: string
    designation: string
    monthlyIncome: number | null
    yearsEmployed: number | null
    businessName: string
    businessType: string
    gstNumber: string
    yearsInBusiness: number | null
    annualTurnover: number | null
  }
  loanDetails: {
    loanAmount: number | null
    tenureMonths: number | null
    purpose: string
    propertyType: string
    propertyValue: number | null
    downPayment: number | null
    hasCoApplicant: boolean
    coApplicantName: string
    coApplicantIncome: number | null
    businessLoanPurpose: string
  }
  documents: UploadedDocument[]
  signature: string
  consentGiven: boolean
}

export interface PreApprovalResult {
  referenceNumber: string
  status: 'pre-approved' | 'conditional' | 'declined'
  eligibleAmount: number
  interestRate: number
  emi: number
  score: number
  conditions: string[]
  generatedAt: string
}

export const STEP_LABELS = [
  'Loan Type',
  'Personal Info',
  'Identity',
  'Address',
  'Employment',
  'Loan Details',
  'Documents',
  'Review',
  'Signature',
] as const

export const TOTAL_STEPS = STEP_LABELS.length
