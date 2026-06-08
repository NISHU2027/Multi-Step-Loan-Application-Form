import clsx from 'clsx'
import type { PreApprovalResult } from '../types/loan'

interface PreApprovalSummaryProps {
  result: PreApprovalResult
  compact?: boolean
}

export function PreApprovalSummary({ result, compact }: PreApprovalSummaryProps) {
  const statusColors = {
    'pre-approved': 'bg-green-100 text-green-800 border-green-200',
    conditional: 'bg-amber-100 text-amber-800 border-amber-200',
    declined: 'bg-red-100 text-red-800 border-red-200',
  }

  const statusLabels = {
    'pre-approved': 'Pre-Approved',
    conditional: 'Conditionally Approved',
    declined: 'Declined',
  }

  return (
    <div
      className={clsx(
        'rounded-xl border p-4',
        statusColors[result.status],
        compact && 'text-sm',
      )}
      data-testid="pre-approval-summary"
    >
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Pre-Approval Summary</h3>
        <span className="rounded-full px-2 py-0.5 text-xs font-bold uppercase" data-testid="pre-approval-status">
          {statusLabels[result.status]}
        </span>
      </div>

      <dl className="mt-4 grid gap-3 sm:grid-cols-2">
        <div>
          <dt className="text-xs opacity-70">Reference Number</dt>
          <dd className="font-mono font-medium" data-testid="reference-number">
            {result.referenceNumber}
          </dd>
        </div>
        <div>
          <dt className="text-xs opacity-70">Credit Score</dt>
          <dd className="font-medium" data-testid="credit-score">
            {result.score}
          </dd>
        </div>
        <div>
          <dt className="text-xs opacity-70">Eligible Amount</dt>
          <dd className="font-medium" data-testid="eligible-amount">
            ₹{result.eligibleAmount.toLocaleString('en-IN')}
          </dd>
        </div>
        <div>
          <dt className="text-xs opacity-70">Interest Rate</dt>
          <dd className="font-medium">{result.interestRate}% p.a.</dd>
        </div>
        <div>
          <dt className="text-xs opacity-70">Estimated EMI</dt>
          <dd className="font-medium" data-testid="estimated-emi-summary">
            ₹{result.emi.toLocaleString('en-IN')}/month
          </dd>
        </div>
        <div>
          <dt className="text-xs opacity-70">Generated</dt>
          <dd className="font-medium">{new Date(result.generatedAt).toLocaleString()}</dd>
        </div>
      </dl>

      {result.conditions.length > 0 && (
        <div className="mt-4">
          <h4 className="text-xs font-semibold uppercase opacity-70">Conditions</h4>
          <ul className="mt-1 list-inside list-disc text-sm" data-testid="pre-approval-conditions">
            {result.conditions.map((condition, i) => (
              <li key={i}>{condition}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
