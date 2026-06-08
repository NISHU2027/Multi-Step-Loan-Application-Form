import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { loanTypeSchema } from '../../schemas/validation'
import type { LoanType } from '../../types/loan'
import { useApplicationStore } from '../../store/applicationStore'
import { Button } from '../ui/Button'
import clsx from 'clsx'

interface FormValues {
  loanType: LoanType
}

const LOAN_OPTIONS: { type: LoanType; title: string; description: string; icon: string }[] = [
  {
    type: 'personal',
    title: 'Personal Loan',
    description: 'For medical, travel, education, or debt consolidation',
    icon: '👤',
  },
  {
    type: 'home',
    title: 'Home Loan',
    description: 'Purchase or construct residential property',
    icon: '🏠',
  },
  {
    type: 'business',
    title: 'Business Loan',
    description: 'Working capital, expansion, or equipment financing',
    icon: '🏢',
  },
]

export function Step1LoanType() {
  const { data, updateSection } = useApplicationStore()

  const {
    setValue,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(loanTypeSchema),
    defaultValues: { loanType: data.loanType ?? undefined },
    mode: 'onChange',
  })

  const selected = watch('loanType')

  const onSubmit = handleSubmit((values) => {
    updateSection('loanType', values.loanType)
    useApplicationStore.getState().nextStep()
  })

  return (
    <form onSubmit={onSubmit} data-testid="step-loan-type">
      <h2 className="text-xl font-semibold text-slate-900">Choose Your Loan Type</h2>
      <p className="mt-1 text-sm text-slate-600">
        Select the loan product that best fits your needs. Fields in later steps will adapt accordingly.
      </p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {LOAN_OPTIONS.map((option) => (
          <button
            key={option.type}
            type="button"
            onClick={() => setValue('loanType', option.type, { shouldValidate: true })}
            className={clsx(
              'rounded-xl border-2 p-4 text-left transition-all',
              selected === option.type
                ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-500/20'
                : 'border-slate-200 bg-white hover:border-slate-300',
            )}
            data-testid={`loan-type-${option.type}`}
          >
            <span className="text-2xl">{option.icon}</span>
            <h3 className="mt-2 font-semibold text-slate-900">{option.title}</h3>
            <p className="mt-1 text-xs text-slate-500">{option.description}</p>
          </button>
        ))}
      </div>

      {errors.loanType && (
        <p className="mt-3 text-sm text-red-600" role="alert">
          {errors.loanType.message}
        </p>
      )}

      <div className="mt-8 flex justify-end">
        <Button type="submit" data-testid="next-step">
          Continue
        </Button>
      </div>
    </form>
  )
}
