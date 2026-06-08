import type { LoanApplicationData, PreApprovalResult } from '../types/loan'

export const STORAGE_KEY = 'loan-application-draft'

export function createInitialApplicationData(): LoanApplicationData {
  return {
    loanType: null,
    personalInfo: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      dateOfBirth: '',
      gender: '',
    },
    identity: {
      pan: '',
      panVerified: 'idle',
      panName: '',
      aadhaar: '',
      aadhaarVerified: 'idle',
      aadhaarOtp: '',
    },
    address: {
      line1: '',
      line2: '',
      city: '',
      state: '',
      pincode: '',
      residenceType: '',
      yearsAtAddress: null,
    },
    employment: {
      employmentType: '',
      employerName: '',
      designation: '',
      monthlyIncome: null,
      yearsEmployed: null,
      businessName: '',
      businessType: '',
      gstNumber: '',
      yearsInBusiness: null,
      annualTurnover: null,
    },
    loanDetails: {
      loanAmount: null,
      tenureMonths: null,
      purpose: '',
      propertyType: '',
      propertyValue: null,
      downPayment: null,
      hasCoApplicant: false,
      coApplicantName: '',
      coApplicantIncome: null,
      businessLoanPurpose: '',
    },
    documents: [],
    signature: '',
    consentGiven: false,
  }
}

export function generateReferenceNumber(): string {
  const prefix = 'PA'
  const timestamp = Date.now().toString(36).toUpperCase()
  const random = Math.random().toString(36).substring(2, 6).toUpperCase()
  return `${prefix}-${timestamp}-${random}`
}

export function calculatePreApproval(data: LoanApplicationData): PreApprovalResult {
  const { loanType, employment, loanDetails, identity, address } = data

  let score = 300
  const conditions: string[] = []

  if (identity.panVerified === 'verified') score += 80
  if (identity.aadhaarVerified === 'verified') score += 80
  if (address.yearsAtAddress && address.yearsAtAddress >= 2) score += 40
  if (address.residenceType === 'owned') score += 30

  const monthlyIncome =
    loanType === 'business'
      ? (employment.annualTurnover ?? 0) / 12
      : employment.monthlyIncome ?? 0

  if (monthlyIncome >= 50000) score += 100
  else if (monthlyIncome >= 25000) score += 60
  else if (monthlyIncome >= 15000) score += 30
  else conditions.push('Income documentation may require additional review')

  const loanAmount = loanDetails.loanAmount ?? 0
  const tenure = loanDetails.tenureMonths ?? 12
  const emi = loanAmount / tenure

  if (loanType === 'home') {
    const downPct =
      loanDetails.propertyValue && loanDetails.downPayment
        ? loanDetails.downPayment / loanDetails.propertyValue
        : 0
    if (downPct >= 0.3) score += 50
    else if (downPct >= 0.2) score += 25
    else conditions.push('Increase down payment for better rates')
  }

  if (loanType === 'business') {
    if ((employment.yearsInBusiness ?? 0) >= 3) score += 50
    else conditions.push('Business vintage under 3 years — enhanced scrutiny applies')
    if (employment.gstNumber) score += 30
  }

  if (emi > monthlyIncome * 0.4) {
    score -= 50
    conditions.push('EMI exceeds recommended debt-to-income ratio')
  }

  score = Math.min(900, Math.max(300, score))

  const baseRate = loanType === 'home' ? 8.5 : loanType === 'business' ? 12.0 : 10.5
  const rateDiscount = score >= 750 ? 0.75 : score >= 650 ? 0.25 : 0
  const interestRate = Math.round((baseRate - rateDiscount) * 100) / 100

  let status: PreApprovalResult['status'] = 'declined'
  if (score >= 650) status = 'pre-approved'
  else if (score >= 550) status = 'conditional'

  const multiplier = status === 'pre-approved' ? 1 : status === 'conditional' ? 0.8 : 0.5
  const eligibleAmount = Math.round(loanAmount * multiplier)

  if (status === 'conditional') {
    conditions.push('Subject to final document verification and property/business valuation')
  }

  return {
    referenceNumber: generateReferenceNumber(),
    status,
    eligibleAmount,
    interestRate,
    emi: Math.round(emi),
    score,
    conditions,
    generatedAt: new Date().toISOString(),
  }
}
