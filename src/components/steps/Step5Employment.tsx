import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { employmentSchema } from '../../schemas/validation'
import { useApplicationStore } from '../../store/applicationStore'
import { createInitialApplicationData } from '../../utils/preApproval'
import { Button } from '../ui/Button'
import { SelectInput, TextInput } from '../ui/FormField'

type FormValues = {
  employmentType: 'salaried' | 'self-employed' | 'business-owner'
  employerName: string
  designation: string
  monthlyIncome: number | null
  yearsEmployed: number | null
  businessName: string
  businessType: string
  gstNumber: string
  yearsInBusiness: number | null
  annualTurnover: number | null
  loanType: 'personal' | 'home' | 'business' | null
}

export function Step5Employment() {
  const { data, updateSection, prevStep, nextStep } = useApplicationStore()
  const isBusinessLoan = data.loanType === 'business'

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(employmentSchema),
    defaultValues: {
      ...createInitialApplicationData().employment,
      ...data.employment,
      employmentType: data.employment.employmentType || undefined,
      loanType: data.loanType,
    } as FormValues,
    mode: 'onChange',
  })

  const onSubmit = handleSubmit((values) => {
    const { loanType: _, ...employment } = values
    updateSection('employment', employment)
    nextStep()
  })

  return (
    <form onSubmit={onSubmit} data-testid="step-employment">
      <h2 className="text-xl font-semibold text-slate-900">
        {isBusinessLoan ? 'Business Details' : 'Employment & Income'}
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        {isBusinessLoan
          ? 'Provide your business information for credit assessment.'
          : 'Employment details help us determine your repayment capacity.'}
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        {!isBusinessLoan && (
          <>
            <SelectInput
              label="Employment Type"
              required
              error={errors.employmentType?.message}
              placeholder="Select type"
              options={[
                { value: 'salaried', label: 'Salaried' },
                { value: 'self-employed', label: 'Self Employed' },
                { value: 'business-owner', label: 'Business Owner' },
              ]}
              data-testid="employment-type"
              {...register('employmentType')}
            />
            <TextInput
              label="Employer / Business Name"
              required
              error={errors.employerName?.message}
              data-testid="employer-name"
              {...register('employerName')}
            />
            <TextInput
              label="Designation"
              error={errors.designation?.message}
              data-testid="designation"
              {...register('designation')}
            />
            <TextInput
              label="Monthly Income (₹)"
              type="number"
              required
              error={errors.monthlyIncome?.message}
              data-testid="monthly-income"
              {...register('monthlyIncome', { valueAsNumber: true })}
            />
            <TextInput
              label="Years Employed"
              type="number"
              required
              error={errors.yearsEmployed?.message}
              data-testid="years-employed"
              {...register('yearsEmployed', { valueAsNumber: true })}
            />
          </>
        )}

        {isBusinessLoan && (
          <>
            <TextInput
              label="Business Name"
              required
              error={errors.businessName?.message}
              data-testid="business-name"
              {...register('businessName')}
            />
            <SelectInput
              label="Business Type"
              required
              error={errors.businessType?.message}
              placeholder="Select type"
              options={[
                { value: 'proprietorship', label: 'Proprietorship' },
                { value: 'partnership', label: 'Partnership' },
                { value: 'llp', label: 'LLP' },
                { value: 'private-limited', label: 'Private Limited' },
              ]}
              data-testid="business-type"
              {...register('businessType')}
            />
            <TextInput
              label="GST Number (if applicable)"
              error={errors.gstNumber?.message}
              placeholder="22AAAAA0000A1Z5"
              hint="Required if annual turnover exceeds ₹20 lakh"
              data-testid="gst-number"
              {...register('gstNumber')}
            />
            <TextInput
              label="Years in Business"
              type="number"
              required
              error={errors.yearsInBusiness?.message}
              data-testid="years-in-business"
              {...register('yearsInBusiness', { valueAsNumber: true })}
            />
            <TextInput
              label="Annual Turnover (₹)"
              type="number"
              required
              error={errors.annualTurnover?.message}
              data-testid="annual-turnover"
              {...register('annualTurnover', { valueAsNumber: true })}
            />
          </>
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
