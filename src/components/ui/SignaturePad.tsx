import { useRef } from 'react'
import SignatureCanvas from 'react-signature-canvas'
import { Button } from './Button'

interface SignaturePadProps {
  value: string
  onChange: (dataUrl: string) => void
  error?: string
}

export function SignaturePad({ value, onChange, error }: SignaturePadProps) {
  const sigRef = useRef<SignatureCanvas>(null)

  const handleClear = () => {
    sigRef.current?.clear()
    onChange('')
  }

  const handleEnd = () => {
    if (sigRef.current && !sigRef.current.isEmpty()) {
      onChange(sigRef.current.toDataURL('image/png'))
    }
  }

  return (
    <div data-testid="signature-pad">
      <label className="mb-1.5 block text-sm font-medium text-slate-700">
        E-Signature <span className="text-red-500">*</span>
      </label>
      <div
        className={`overflow-hidden rounded-lg border-2 bg-white ${error ? 'border-red-400' : 'border-slate-300'}`}
        data-testid="signature-canvas-wrapper"
      >
        <SignatureCanvas
          ref={sigRef}
          penColor="#1e3a8a"
          canvasProps={{
            className: 'w-full h-40 cursor-crosshair',
          }}
          onEnd={handleEnd}
        />
      </div>
      {value && (
        <p className="mt-1 text-xs text-green-600" data-testid="signature-captured">
          Signature captured
        </p>
      )}
      {error && (
        <p className="mt-1 text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
      <div className="mt-2 flex gap-2">
        <Button variant="secondary" onClick={handleClear} data-testid="clear-signature">
          Clear
        </Button>
      </div>
    </div>
  )
}
