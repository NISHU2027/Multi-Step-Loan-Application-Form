import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { addressSchema } from '../../schemas/validation'
import { useApplicationStore } from '../../store/applicationStore'
import { createInitialApplicationData } from '../../utils/preApproval'
import { validatePincodeState } from '../../utils/addressAutocomplete'
import { Button } from '../ui/Button'
import { AddressAutocomplete } from '../ui/AddressAutocomplete'
import { SelectInput, TextInput } from '../ui/FormField'

type FormValues = {
  line1: string
  line2: string
  city: string
  state: string
  pincode: string
  residenceType: 'owned' | 'rented' | 'family'
  yearsAtAddress: number
}

export function Step4Address() {
  const { data, updateSection, prevStep, nextStep } = useApplicationStore()
  const [searchQuery, setSearchQuery] = useState('')
  const [pincodeError, setPincodeError] = useState('')

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(addressSchema),
    defaultValues: {
      ...createInitialApplicationData().address,
      ...data.address,
      residenceType: data.address?.residenceType || undefined,
      yearsAtAddress: data.address?.yearsAtAddress ?? undefined,
    } as FormValues,
    mode: 'onChange',
  })

  const state = watch('state')
  const pincode = watch('pincode')

  const onSubmit = handleSubmit((values) => {
    if (!validatePincodeState(values.pincode, values.state)) {
      setPincodeError('Pincode does not match the selected state')
      return
    }
    setPincodeError('')
    updateSection('address', values)
    nextStep()
  })

  return (
    <form onSubmit={onSubmit} data-testid="step-address">
      <h2 className="text-xl font-semibold text-slate-900">Address Details</h2>
      <p className="mt-1 text-sm text-slate-600">
        Use address autocomplete or enter details manually.
      </p>

      <div className="mt-6 space-y-4">
        <AddressAutocomplete
          value={searchQuery}
          onChange={setSearchQuery}
          onSelect={(addr) => {
            setValue('line1', addr.line1, { shouldValidate: true })
            setValue('line2', addr.line2)
            setValue('city', addr.city, { shouldValidate: true })
            setValue('state', addr.state, { shouldValidate: true })
            setValue('pincode', addr.pincode, { shouldValidate: true })
            setSearchQuery(addr.label)
          }}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <TextInput
            label="Address Line 1"
            required
            error={errors.line1?.message}
            data-testid="address-line1"
            {...register('line1')}
          />
          <TextInput
            label="Address Line 2"
            error={errors.line2?.message}
            data-testid="address-line2"
            {...register('line2')}
          />
          <TextInput
            label="City"
            required
            error={errors.city?.message}
            data-testid="city"
            {...register('city')}
          />
          <TextInput
            label="State"
            required
            error={errors.state?.message}
            data-testid="state"
            {...register('state')}
          />
          <TextInput
            label="Pincode"
            required
            error={errors.pincode?.message || pincodeError}
            data-testid="pincode"
            {...register('pincode')}
          />
          <SelectInput
            label="Residence Type"
            required
            error={errors.residenceType?.message}
            placeholder="Select type"
            options={[
              { value: 'owned', label: 'Owned' },
              { value: 'rented', label: 'Rented' },
              { value: 'family', label: 'Family' },
            ]}
            data-testid="residence-type"
            {...register('residenceType')}
          />
          <TextInput
            label="Years at Current Address"
            type="number"
            required
            error={errors.yearsAtAddress?.message}
            data-testid="years-at-address"
            {...register('yearsAtAddress', { valueAsNumber: true })}
          />
        </div>

        {state && pincode && !validatePincodeState(pincode, state) && (
          <p className="text-xs text-amber-600" data-testid="pincode-state-warning">
            Warning: Pincode prefix may not match {state}
          </p>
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
