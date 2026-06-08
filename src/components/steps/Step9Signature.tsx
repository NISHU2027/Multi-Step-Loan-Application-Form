import { useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { signatureSchema } from '../../schemas/validation'
import { useApplicationStore } from '../../store/applicationStore'
import { Button } from '../ui/Button'
import { SignaturePad } from '../ui/SignaturePad'
import { PreApprovalSummary } from '../PreApprovalSummary'

type FormValues = {
  signature: string
  consentGiven: boolean
}

export function Step9Signature() {
  const { data, preApproval, updateSection, prevStep, submitApplication, isSubmitted } =
    useApplicationStore()
  const [submitted, setSubmitted] = useState(isSubmitted)

  const {
    control,
    handleSubmit,
    register,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(signatureSchema),
    defaultValues: {
      signature: data.signature,
      consentGiven: data.consentGiven ? true : undefined,
    },
    mode: 'onChange',
  })

  const onSubmit = handleSubmit((values) => {
    updateSection('signature', values.signature)
    updateSection('consentGiven', values.consentGiven)
    submitApplication()
    setSubmitted(true)
  })

  if (submitted && preApproval) {
    return (
      <div data-testid="submission-success" className="text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-green-100 text-3xl">
          ✓
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Application Submitted!</h2>
        <p className="mt-2 text-slate-600">
          Your loan application has been submitted successfully with e-signature.
        </p>
        <div className="mt-6 text-left">
          <PreApprovalSummary result={preApproval} />
        </div>
        <Button
          className="mt-6"
          onClick={() => useApplicationStore.getState().resetApplication()}
          data-testid="new-application"
        >
          Start New Application
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} data-testid="step-signature">
      <h2 className="text-xl font-semibold text-slate-900">E-Signature & Submit</h2>
      <p className="mt-1 text-sm text-slate-600">
        Sign below to authorize processing of your loan application.
      </p>

      <div className="mt-6 space-y-4">
        {preApproval && <PreApprovalSummary result={preApproval} compact />}

        <Controller
          name="signature"
          control={control}
          render={({ field }) => (
            <SignaturePad value={field.value} onChange={field.onChange} error={errors.signature?.message} />
          )}
        />

        <label className="flex items-start gap-2 text-sm">
          <input
            type="checkbox"
            className="mt-1 rounded border-slate-300"
            data-testid="consent-checkbox"
            {...register('consentGiven')}
          />
          <span>
            I confirm that all information provided is accurate and authorize the lender to verify
            my details and process this loan application.
          </span>
        </label>
        {errors.consentGiven && (
          <p className="text-xs text-red-600">{errors.consentGiven.message}</p>
        )}
      </div>

      <div className="mt-8 flex justify-between">
        <Button variant="secondary" onClick={prevStep} data-testid="prev-step">
          Back
        </Button>
        <Button type="submit" data-testid="submit-application">
          Submit Application
        </Button>
      </div>
    </form>
  )
}
