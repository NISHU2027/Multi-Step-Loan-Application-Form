import { useEffect, useState } from 'react'
import { useApplicationStore } from '../store/applicationStore'
import { ProgressBar } from './ui/ProgressBar'
import { ResumeBanner } from './ui/ResumeBanner'
import { Step1LoanType } from './steps/Step1LoanType'
import { Step2PersonalInfo } from './steps/Step2PersonalInfo'
import { Step3Identity } from './steps/Step3Identity'
import { Step4Address } from './steps/Step4Address'
import { Step5Employment } from './steps/Step5Employment'
import { Step6LoanDetails } from './steps/Step6LoanDetails'
import { Step7Documents } from './steps/Step7Documents'
import { Step8Review } from './steps/Step8Review'
import { Step9Signature } from './steps/Step9Signature'

const STEPS = [
  Step1LoanType,
  Step2PersonalInfo,
  Step3Identity,
  Step4Address,
  Step5Employment,
  Step6LoanDetails,
  Step7Documents,
  Step8Review,
  Step9Signature,
]

export function LoanApplicationWizard() {
  const { currentStep, lastSavedAt, hasDraft, resetApplication, isSubmitted } = useApplicationStore()
  const [showResumePrompt, setShowResumePrompt] = useState(false)
  const [initialized, setInitialized] = useState(false)

  useEffect(() => {
    if (!initialized && hasDraft() && currentStep > 0 && !isSubmitted) {
      setShowResumePrompt(true)
    }
    setInitialized(true)
  }, [initialized, hasDraft, currentStep, isSubmitted])

  const StepComponent = STEPS[currentStep]

  return (
    <div className="mx-auto max-w-3xl px-4 py-8" data-testid="loan-wizard">
      <header className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">Loan Application</h1>
        <p className="mt-2 text-sm text-slate-600">
          Complete all steps to get your pre-approval decision. Progress is auto-saved.
        </p>
        {lastSavedAt && !showResumePrompt && (
          <p className="mt-1 text-xs text-slate-400" data-testid="auto-save-indicator">
            Auto-saved {new Date(lastSavedAt).toLocaleTimeString()}
          </p>
        )}
      </header>

      {showResumePrompt && (
        <ResumeBanner
          lastSavedAt={lastSavedAt}
          onResume={() => setShowResumePrompt(false)}
          onStartFresh={() => {
            resetApplication()
            setShowResumePrompt(false)
          }}
        />
      )}

      {!showResumePrompt && (
        <>
          <ProgressBar currentStep={currentStep} />
          <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <StepComponent />
          </div>
        </>
      )}
    </div>
  )
}
