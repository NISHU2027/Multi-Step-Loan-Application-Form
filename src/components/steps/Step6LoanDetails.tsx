import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loanDetailsSchema } from '../../schemas/validation'
import { useApplicationStore } from '../../store/applicationStore'
import { createInitialApplicationData } from '../../utils/preApproval'
import { Button } from '../ui/Button'
import { SelectInput, TextInput } from '../ui/FormField'

type FormValues = {
  loanType: 'personal' | 'home' | 'business' | null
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
  monthlyIncome: number | null
  annualTurnover: number | null
}

export function Step6LoanDetails() {
  const { data, updateSection, prevStep, nextStep } = useApplicationStore()
  const loanType = data.loanType

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(loanDetailsSchema),
    defaultValues: {
      ...createInitialApplicationData().loanDetails,
      ...data.loanDetails,
      loanType: data.loanType,
      monthlyIncome: data.employment.monthlyIncome,
      annualTurnover: data.employment.annualTurnover,
    },
    mode: 'onChange',
  })

  const hasCoApplicant = watch('hasCoApplicant')
  const loanAmount = watch('loanAmount')
  const tenureMonths = watch('tenureMonths')
  const estimatedEmi =
    loanAmount && tenureMonths ? Math.round(loanAmount / tenureMonths) : null

  const onSubmit = handleSubmit((values) => {
    const { loanType: _, monthlyIncome: __, annualTurnover: ___, ...loanDetails } = values
    updateSection('loanDetails', loanDetails)
    nextStep()
  })

  return (
    <form onSubmit={onSubmit} data-testid="step-loan-details">
      <h2 className="text-xl font-semibold text-slate-900">Loan Details</h2>
      <p className="mt-1 text-sm text-slate-600">
        EMI is validated against your income from Step 5 (max 50% of monthly income).
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <TextInput
          label="Loan Amount (₹)"
          type="number"
          required
          error={errors.loanAmount?.message}
          data-testid="loan-amount"
          {...register('loanAmount', { valueAsNumber: true })}
        />
        <TextInput
          label="Tenure (months)"
          type="number"
          required
          error={errors.tenureMonths?.message}
          data-testid="tenure-months"
          {...register('tenureMonths', { valueAsNumber: true })}
        />

        {estimatedEmi && (
          <div className="sm:col-span-2 rounded-lg bg-brand-50 p-3 text-sm text-brand-800" data-testid="estimated-emi">
            Estimated EMI: ₹{estimatedEmi.toLocaleString('en-IN')}/month
          </div>
        )}

        {loanType === 'personal' && (
          <SelectInput
            label="Loan Purpose"
            required
            error={errors.purpose?.message}
            placeholder="Select purpose"
            options={[
              { value: 'medical', label: 'Medical Expenses' },
              { value: 'travel', label: 'Travel' },
              { value: 'education', label: 'Education' },
              { value: 'debt-consolidation', label: 'Debt Consolidation' },
              { value: 'other', label: 'Other' },
            ]}
            data-testid="loan-purpose"
            {...register('purpose')}
          />
        )}

        {loanType === 'home' && (
          <>
            <SelectInput
              label="Property Type"
              required
              error={errors.propertyType?.message}
              placeholder="Select type"
              options={[
                { value: 'apartment', label: 'Apartment' },
                { value: 'villa', label: 'Villa / Independent House' },
                { value: 'plot', label: 'Plot + Construction' },
              ]}
              data-testid="property-type"
              {...register('propertyType')}
            />
            <TextInput
              label="Property Value (₹)"
              type="number"
              required
              error={errors.propertyValue?.message}
              data-testid="property-value"
              {...register('propertyValue', { valueAsNumber: true })}
            />
            <TextInput
              label="Down Payment (₹)"
              type="number"
              required
              error={errors.downPayment?.message}
              hint="Minimum 20% of property value"
              data-testid="down-payment"
              {...register('downPayment', { valueAsNumber: true })}
            />
            <div className="sm:col-span-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  className="rounded border-slate-300"
                  data-testid="has-co-applicant"
                  {...register('hasCoApplicant')}
                />
                Add co-applicant
              </label>
            </div>
            {hasCoApplicant && (
              <>
                <TextInput
                  label="Co-applicant Name"
                  required
                  error={errors.coApplicantName?.message}
                  data-testid="co-applicant-name"
                  {...register('coApplicantName')}
                />
                <TextInput
                  label="Co-applicant Monthly Income (₹)"
                  type="number"
                  required
                  error={errors.coApplicantIncome?.message}
                  data-testid="co-applicant-income"
                  {...register('coApplicantIncome', { valueAsNumber: true })}
                />
              </>
            )}
          </>
        )}

        {loanType === 'business' && (
          <SelectInput
            label="Business Loan Purpose"
            required
            error={errors.businessLoanPurpose?.message}
            placeholder="Select purpose"
            options={[
              { value: 'working-capital', label: 'Working Capital' },
              { value: 'expansion', label: 'Business Expansion' },
              { value: 'equipment', label: 'Equipment Purchase' },
              { value: 'inventory', label: 'Inventory Financing' },
            ]}
            data-testid="business-loan-purpose"
            {...register('businessLoanPurpose')}
          />
        )}
      </div>

      <div className="mt-8 flex justify-between">
        <Button variant="secondary" onClick={prevStep} data-testid="prev-step">
          Back
        </Button>
        <Button type="submit" data-testid="next-step">
          Continue
        </Button>
      </div>
    </form>
  )
}
