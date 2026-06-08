import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { identitySchema, validatePanNameMatch } from '../../schemas/validation'
import { useApplicationStore } from '../../store/applicationStore'
import { sendAadhaarOtp, verifyAadhaarOtp, verifyPan } from '../../utils/verification'
import { Button } from '../ui/Button'
import { TextInput } from '../ui/FormField'

type FormValues = {
  pan: string
  panVerified: 'idle' | 'pending' | 'verified' | 'failed'
  panName: string
  aadhaar: string
  aadhaarVerified: 'idle' | 'pending' | 'verified' | 'failed'
  aadhaarOtp: string
}

export function Step3Identity() {
  const { data, updateSection, prevStep, nextStep } = useApplicationStore()
  const [panMessage, setPanMessage] = useState('')
  const [aadhaarMessage, setAadhaarMessage] = useState('')
  const [otpSent, setOtpSent] = useState(false)
  const [isVerifyingPan, setIsVerifyingPan] = useState(false)
  const [isSendingOtp, setIsSendingOtp] = useState(false)
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(identitySchema),
    defaultValues: data.identity,
    mode: 'onChange',
  })

  const panVerified = watch('panVerified')
  const aadhaarVerified = watch('aadhaarVerified')
  const pan = watch('pan')
  const panName = watch('panName')
  const aadhaar = watch('aadhaar')
  const aadhaarOtp = watch('aadhaarOtp')

  const handleVerifyPan = async () => {
    setIsVerifyingPan(true)
    setPanMessage('')
    setValue('panVerified', 'pending')

    const fullName = `${data.personalInfo.firstName} ${data.personalInfo.lastName}`
    const result = await verifyPan(pan, panName || fullName)

    if (result.success) {
      if (!validatePanNameMatch(panName || fullName, data.personalInfo.firstName, data.personalInfo.lastName)) {
        setValue('panVerified', 'failed')
        setPanMessage('Name on PAN does not match personal information provided in Step 2')
      } else {
        setValue('panVerified', 'verified')
        if (result.registeredName && !panName) {
          setValue('panName', result.registeredName)
        }
        setPanMessage(result.message)
      }
    } else {
      setValue('panVerified', 'failed')
      setPanMessage(result.message)
    }
    setIsVerifyingPan(false)
  }

  const handleSendOtp = async () => {
    setIsSendingOtp(true)
    setAadhaarMessage('')
    const result = await sendAadhaarOtp(aadhaar)
    setOtpSent(result.success)
    setAadhaarMessage(result.message)
    setIsSendingOtp(false)
  }

  const handleVerifyOtp = async () => {
    setIsVerifyingOtp(true)
    const result = await verifyAadhaarOtp(aadhaar, aadhaarOtp)
    if (result.success) {
      setValue('aadhaarVerified', 'verified')
    } else {
      setValue('aadhaarVerified', 'failed')
    }
    setAadhaarMessage(result.message)
    setIsVerifyingOtp(false)
  }

  const onSubmit = handleSubmit((values) => {
    updateSection('identity', values)
    nextStep()
  })

  return (
    <form onSubmit={onSubmit} data-testid="step-identity">
      <h2 className="text-xl font-semibold text-slate-900">Identity Verification</h2>
      <p className="mt-1 text-sm text-slate-600">
        Verify your PAN with ITD and Aadhaar with UIDAI. Demo OTP: <code>123456</code>
      </p>

      <div className="mt-6 space-y-6">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="font-medium text-slate-800">PAN Verification</h3>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <TextInput
              label="PAN Number"
              required
              placeholder="ABCDE1234F"
              error={errors.pan?.message}
              data-testid="pan-input"
              {...register('pan', {
                onChange: (e) => setValue('pan', e.target.value.toUpperCase()),
              })}
            />
            <TextInput
              label="Name as on PAN"
              required
              error={errors.panName?.message}
              data-testid="pan-name"
              {...register('panName')}
            />
          </div>
          <div className="mt-3 flex items-center gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={handleVerifyPan}
              disabled={isVerifyingPan || !pan}
              data-testid="verify-pan"
            >
              {isVerifyingPan ? 'Verifying...' : 'Verify PAN'}
            </Button>
            {panVerified === 'verified' && (
              <span className="text-sm font-medium text-green-600" data-testid="pan-verified">
                ✓ Verified
              </span>
            )}
            {panVerified === 'failed' && (
              <span className="text-sm font-medium text-red-600" data-testid="pan-failed">
                ✗ Failed
              </span>
            )}
          </div>
          {panMessage && <p className="mt-2 text-xs text-slate-600">{panMessage}</p>}
          {errors.panVerified && (
            <p className="mt-2 text-xs text-red-600">{errors.panVerified.message}</p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <h3 className="font-medium text-slate-800">Aadhaar Verification</h3>
          <div className="mt-3 grid gap-4 sm:grid-cols-2">
            <TextInput
              label="Aadhaar Number"
              required
              placeholder="12-digit Aadhaar"
              error={errors.aadhaar?.message}
              data-testid="aadhaar-input"
              {...register('aadhaar')}
            />
            <TextInput
              label="OTP"
              placeholder="Enter 6-digit OTP"
              error={errors.aadhaarOtp?.message}
              data-testid="aadhaar-otp"
              {...register('aadhaarOtp')}
            />
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={handleSendOtp}
              disabled={isSendingOtp || aadhaar.length !== 12}
              data-testid="send-aadhaar-otp"
            >
              {isSendingOtp ? 'Sending...' : 'Send OTP'}
            </Button>
            <Button
              type="button"
              variant="secondary"
              onClick={handleVerifyOtp}
              disabled={isVerifyingOtp || !otpSent || aadhaarOtp.length !== 6}
              data-testid="verify-aadhaar-otp"
            >
              {isVerifyingOtp ? 'Verifying...' : 'Verify OTP'}
            </Button>
            {aadhaarVerified === 'verified' && (
              <span className="text-sm font-medium text-green-600" data-testid="aadhaar-verified">
                ✓ Verified
              </span>
            )}
          </div>
          {aadhaarMessage && <p className="mt-2 text-xs text-slate-600">{aadhaarMessage}</p>}
          {errors.aadhaarVerified && (
            <p className="mt-2 text-xs text-red-600">{errors.aadhaarVerified.message}</p>
          )}
        </div>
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
