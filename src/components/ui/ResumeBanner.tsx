import { Button } from './Button'

interface ResumeBannerProps {
  lastSavedAt: string | null
  onResume: () => void
  onStartFresh: () => void
}

export function ResumeBanner({ lastSavedAt, onResume, onStartFresh }: ResumeBannerProps) {
  const savedDate = lastSavedAt ? new Date(lastSavedAt).toLocaleString() : 'recently'

  return (
    <div
      className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4"
      data-testid="resume-banner"
      role="alert"
    >
      <h3 className="font-semibold text-amber-900">Resume your application?</h3>
      <p className="mt-1 text-sm text-amber-800">
        We found a saved draft from {savedDate}. Your progress was auto-saved locally.
      </p>
      <div className="mt-3 flex gap-2">
        <Button onClick={onResume} data-testid="resume-draft">
          Resume Application
        </Button>
        <Button variant="secondary" onClick={onStartFresh} data-testid="start-fresh">
          Start Fresh
        </Button>
      </div>
    </div>
  )
}
