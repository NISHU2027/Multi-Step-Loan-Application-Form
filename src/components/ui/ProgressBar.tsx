import clsx from 'clsx'
import { STEP_LABELS } from '../../types/loan'

interface ProgressBarProps {
  currentStep: number
}

export function ProgressBar({ currentStep }: ProgressBarProps) {
  const progress = ((currentStep + 1) / STEP_LABELS.length) * 100

  return (
    <div className="space-y-4" data-testid="progress-bar">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700">
          Step {currentStep + 1} of {STEP_LABELS.length}
        </span>
        <span className="text-slate-500">{STEP_LABELS[currentStep]}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-slate-200">
        <div
          className="h-full rounded-full bg-brand-600 transition-all duration-300"
          style={{ width: `${progress}%` }}
          role="progressbar"
          aria-valuenow={currentStep + 1}
          aria-valuemin={1}
          aria-valuemax={STEP_LABELS.length}
        />
      </div>
      <ol className="hidden gap-2 sm:flex">
        {STEP_LABELS.map((label, index) => (
          <li
            key={label}
            className={clsx(
              'flex-1 truncate rounded-md px-2 py-1 text-center text-xs',
              index === currentStep && 'bg-brand-100 font-semibold text-brand-700',
              index < currentStep && 'text-green-700',
              index > currentStep && 'text-slate-400',
            )}
            data-testid={`step-indicator-${index}`}
          >
            {label}
          </li>
        ))}
      </ol>
    </div>
  )
}
