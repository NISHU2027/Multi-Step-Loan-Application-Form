import { z } from 'zod'

const panRegex = /^[A-Z]{5}[0-9]{4}[A-Z]$/
const aadhaarRegex = /^[2-9]{1}[0-9]{11}$/
const phoneRegex = /^[6-9]\d{9}$/
const pincodeRegex = /^[1-9][0-9]{5}$/

export const loanTypeSchema = z.object({
  loanType: z.enum(['personal', 'home', 'business'], {
    message: 'Please select a loan type',
  }),
})

export const personalInfoSchema = z.object({
  firstName: z
    .string()
    .min(2, 'First name must be at least 2 characters')
    .max(50, 'First name is too long'),
  lastName: z
    .string()
    .min(2, 'Last name must be at least 2 characters')
    .max(50, 'Last name is too long'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().regex(phoneRegex, 'Enter a valid 10-digit Indian mobile number'),
  dateOfBirth: z.string().min(1, 'Date of birth is required'),
  gender: z.enum(['male', 'female', 'other'], {
    message: 'Please select gender',
  }),
})

export const identitySchema = z
  .object({
    pan: z.string().regex(panRegex, 'Invalid PAN format (e.g. ABCDE1234F)'),
    panVerified: z.enum(['idle', 'pending', 'verified', 'failed']),
    panName: z.string().min(2, 'Name on PAN is required'),
    aadhaar: z.string().regex(aadhaarRegex, 'Aadhaar must be 12 digits and cannot start with 0 or 1'),
    aadhaarVerified: z.enum(['idle', 'pending', 'verified', 'failed']),
    aadhaarOtp: z.string(),
  })
  .superRefine((data, ctx) => {
    if (data.panVerified !== 'verified') {
      ctx.addIssue({
        code: 'custom',
        message: 'PAN must be verified before proceeding',
        path: ['panVerified'],
      })
    }
    if (data.aadhaarVerified !== 'verified') {
      ctx.addIssue({
        code: 'custom',
        message: 'Aadhaar must be verified before proceeding',
        path: ['aadhaarVerified'],
      })
    }
  })

export const addressSchema = z.object({
  line1: z.string().min(5, 'Address line 1 is required'),
  line2: z.string(),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  pincode: z.string().regex(pincodeRegex, 'Enter a valid 6-digit pincode'),
  residenceType: z.enum(['owned', 'rented', 'family'], {
    message: 'Select residence type',
  }),
  yearsAtAddress: z
    .number({ message: 'Years at address is required' })
    .min(0, 'Cannot be negative')
    .max(80, 'Invalid value'),
})

export const employmentSchema = z
  .object({
    employmentType: z.enum(['salaried', 'self-employed', 'business-owner'], {
      message: 'Select employment type',
    }),
    employerName: z.string(),
    designation: z.string(),
    monthlyIncome: z.number().nullable(),
    yearsEmployed: z.number().nullable(),
    businessName: z.string(),
    businessType: z.string(),
    gstNumber: z.string(),
    yearsInBusiness: z.number().nullable(),
    annualTurnover: z.number().nullable(),
    loanType: z.enum(['personal', 'home', 'business']).nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.loanType === 'business') {
      if (!data.businessName || data.businessName.length < 2) {
        ctx.addIssue({ code: 'custom', message: 'Business name is required', path: ['businessName'] })
      }
      if (!data.businessType) {
        ctx.addIssue({ code: 'custom', message: 'Business type is required', path: ['businessType'] })
      }
      if (data.yearsInBusiness === null || data.yearsInBusiness < 1) {
        ctx.addIssue({ code: 'custom', message: 'Minimum 1 year in business', path: ['yearsInBusiness'] })
      }
      if (data.annualTurnover === null || data.annualTurnover < 100000) {
        ctx.addIssue({
          code: 'custom',
          message: 'Annual turnover must be at least ₹1,00,000',
          path: ['annualTurnover'],
        })
      }
      if (data.annualTurnover && data.annualTurnover > 2000000 && !data.gstNumber) {
        ctx.addIssue({
          code: 'custom',
          message: 'GST number required for turnover above ₹20 lakh',
          path: ['gstNumber'],
        })
      }
    } else {
      if (!data.employerName || data.employerName.length < 2) {
        ctx.addIssue({ code: 'custom', message: 'Employer name is required', path: ['employerName'] })
      }
      if (data.monthlyIncome === null || data.monthlyIncome < 10000) {
        ctx.addIssue({
          code: 'custom',
          message: 'Monthly income must be at least ₹10,000',
          path: ['monthlyIncome'],
        })
      }
      if (data.yearsEmployed === null || data.yearsEmployed < 0) {
        ctx.addIssue({ code: 'custom', message: 'Years employed is required', path: ['yearsEmployed'] })
      }
    }
  })

export const loanDetailsSchema = z
  .object({
    loanType: z.enum(['personal', 'home', 'business']).nullable(),
    loanAmount: z.number().nullable(),
    tenureMonths: z.number().nullable(),
    purpose: z.string(),
    propertyType: z.string(),
    propertyValue: z.number().nullable(),
    downPayment: z.number().nullable(),
    hasCoApplicant: z.boolean(),
    coApplicantName: z.string(),
    coApplicantIncome: z.number().nullable(),
    businessLoanPurpose: z.string(),
    monthlyIncome: z.number().nullable(),
    annualTurnover: z.number().nullable(),
  })
  .superRefine((data, ctx) => {
    if (!data.loanType) return

    if (data.loanAmount === null || data.loanAmount < 10000) {
      ctx.addIssue({ code: 'custom', message: 'Minimum loan amount is ₹10,000', path: ['loanAmount'] })
    }

    if (data.tenureMonths === null || data.tenureMonths < 6 || data.tenureMonths > 360) {
      ctx.addIssue({
        code: 'custom',
        message: 'Tenure must be between 6 and 360 months',
        path: ['tenureMonths'],
      })
    }

    const income =
      data.loanType === 'business'
        ? (data.annualTurnover ?? 0) / 12
        : data.monthlyIncome ?? 0

    if (data.loanAmount && data.tenureMonths && income > 0) {
      const emi = data.loanAmount / data.tenureMonths
      if (emi > income * 0.5) {
        ctx.addIssue({
          code: 'custom',
          message: 'EMI cannot exceed 50% of monthly income',
          path: ['loanAmount'],
        })
      }
    }

    if (data.loanType === 'personal' && !data.purpose) {
      ctx.addIssue({ code: 'custom', message: 'Loan purpose is required', path: ['purpose'] })
    }

    if (data.loanType === 'home') {
      if (!data.propertyType) {
        ctx.addIssue({ code: 'custom', message: 'Property type is required', path: ['propertyType'] })
      }
      if (data.propertyValue === null || data.propertyValue < 500000) {
        ctx.addIssue({
          code: 'custom',
          message: 'Property value must be at least ₹5,00,000',
          path: ['propertyValue'],
        })
      }
      if (data.downPayment === null || data.propertyValue === null) {
        ctx.addIssue({ code: 'custom', message: 'Down payment is required', path: ['downPayment'] })
      } else if (data.downPayment < data.propertyValue * 0.2) {
        ctx.addIssue({
          code: 'custom',
          message: 'Down payment must be at least 20% of property value',
          path: ['downPayment'],
        })
      }
      if (data.hasCoApplicant) {
        if (!data.coApplicantName) {
          ctx.addIssue({ code: 'custom', message: 'Co-applicant name is required', path: ['coApplicantName'] })
        }
        if (data.coApplicantIncome === null || data.coApplicantIncome < 10000) {
          ctx.addIssue({
            code: 'custom',
            message: 'Co-applicant income is required',
            path: ['coApplicantIncome'],
          })
        }
      }
    }

    if (data.loanType === 'business' && !data.businessLoanPurpose) {
      ctx.addIssue({
        code: 'custom',
        message: 'Business loan purpose is required',
        path: ['businessLoanPurpose'],
      })
    }
  })

export const documentsSchema = z
  .object({
    loanType: z.enum(['personal', 'home', 'business']).nullable(),
    documents: z.array(
      z.object({
        id: z.string(),
        name: z.string(),
        type: z.string(),
        size: z.number(),
        previewUrl: z.string(),
        category: z.string(),
      }),
    ),
  })
  .superRefine((data, ctx) => {
    if (!data.loanType) return

    const categories = data.documents.map((d) => d.category)
    const required: Record<string, string[]> = {
      personal: ['idProof', 'addressProof', 'incomeProof'],
      home: ['idProof', 'addressProof', 'incomeProof', 'propertyDocuments', 'bankStatements'],
      business: [
        'idProof',
        'addressProof',
        'businessRegistration',
        'financialStatements',
        'bankStatements',
      ],
    }

    for (const cat of required[data.loanType]) {
      if (!categories.includes(cat)) {
        ctx.addIssue({
          code: 'custom',
          message: `Missing required document: ${cat}`,
          path: ['documents'],
        })
      }
    }
  })

export const signatureSchema = z.object({
  signature: z.string().min(100, 'Signature is required'),
  consentGiven: z
    .boolean()
    .refine((v) => v === true, { message: 'You must agree to the terms and conditions' }),
})

export function validatePanNameMatch(
  panName: string,
  firstName: string,
  lastName: string,
): boolean {
  const normalized = panName.toLowerCase().replace(/\s+/g, ' ').trim()
  const fullName = `${firstName} ${lastName}`.toLowerCase().trim()
  return normalized.includes(firstName.toLowerCase()) || fullName.includes(normalized.split(' ')[0])
}
