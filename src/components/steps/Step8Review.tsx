import { useApplicationStore } from '../../store/applicationStore'
import { calculatePreApproval } from '../../utils/preApproval'
import { Button } from '../ui/Button'
import { PreApprovalSummary } from '../PreApprovalSummary'

export function Step8Review() {
  const { data, preApproval, setPreApproval, prevStep, nextStep } = useApplicationStore()

  const handleGeneratePreApproval = () => {
    const result = calculatePreApproval(data)
    setPreApproval(result)
  }

  const loanTypeLabel = {
    personal: 'Personal Loan',
    home: 'Home Loan',
    business: 'Business Loan',
  }[data.loanType!]

  return (
    <div data-testid="step-review">
      <h2 className="text-xl font-semibold text-slate-900">Review Application</h2>
      <p className="mt-1 text-sm text-slate-600">
        Verify all details before generating your pre-approval summary.
      </p>

      <div className="mt-6 space-y-4">
        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="font-medium text-slate-800">Loan Summary</h3>
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate-500">Loan Type</dt>
              <dd className="font-medium" data-testid="review-loan-type">
                {loanTypeLabel}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Amount</dt>
              <dd className="font-medium" data-testid="review-loan-amount">
                ₹{(data.loanDetails.loanAmount ?? 0).toLocaleString('en-IN')}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Tenure</dt>
              <dd className="font-medium">{data.loanDetails.tenureMonths} months</dd>
            </div>
            <div>
              <dt className="text-slate-500">Applicant</dt>
              <dd className="font-medium">
                {data.personalInfo.firstName} {data.personalInfo.lastName}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="font-medium text-slate-800">Identity & Address</h3>
          <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-slate-500">PAN</dt>
              <dd className="font-medium">
                {data.identity.pan}{' '}
                {data.identity.panVerified === 'verified' && (
                  <span className="text-green-600">✓</span>
                )}
              </dd>
            </div>
            <div>
              <dt className="text-slate-500">Aadhaar</dt>
              <dd className="font-medium">
                XXXX-XXXX-{data.identity.aadhaar.slice(-4)}{' '}
                {data.identity.aadhaarVerified === 'verified' && (
                  <span className="text-green-600">✓</span>
                )}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-slate-500">Address</dt>
              <dd className="font-medium">
                {data.address.line1}, {data.address.city}, {data.address.state} —{' '}
                {data.address.pincode}
              </dd>
            </div>
          </dl>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="font-medium text-slate-800">Documents</h3>
          <p className="mt-2 text-sm text-slate-600" data-testid="review-doc-count">
            {data.documents.length} document(s) uploaded
          </p>
        </section>

        {!preApproval && (
          <Button onClick={handleGeneratePreApproval} data-testid="generate-pre-approval">
            Generate Pre-Approval Summary
          </Button>
        )}

        {preApproval && <PreApprovalSummary result={preApproval} />}
      </div>

      <div className="mt-8 flex justify-between">
        <Button variant="secondary" onClick={prevStep} data-testid="prev-step">
          Back
        </Button>
        <Button onClick={nextStep} disabled={!preApproval} data-testid="next-step">
          Proceed to Signature
        </Button>
      </div>
    </div>
  )
}
