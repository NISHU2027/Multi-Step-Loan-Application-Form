import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useCallback } from 'react'
import { personalInfoSchema } from '../../schemas/validation'
import { useApplicationStore } from '../../store/applicationStore'
import { useDebouncedAutoSave } from '../../hooks/useDebouncedAutoSave'
import { Button } from '../ui/Button'
import { SelectInput, TextInput } from '../ui/FormField'

type FormValues = {
  firstName: string
  lastName: string
  email: string
  phone: string
  dateOfBirth: string
  gender: 'male' | 'female' | 'other'
}

export function Step2PersonalInfo() {
  const { data, updateSection, prevStep, nextStep } = useApplicationStore()

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(personalInfoSchema),
    defaultValues: {
      ...data.personalInfo,
      gender: data.personalInfo.gender || undefined,
    } as FormValues,
    mode: 'onChange',
  })

  const watchedValues = watch()
  const saveDraft = useCallback(
    (values: FormValues) => updateSection('personalInfo', values),
    [updateSection],
  )
  useDebouncedAutoSave(watchedValues, saveDraft)

  const onSubmit = handleSubmit((values) => {
    updateSection('personalInfo', values)
    nextStep()
  })

  return (
    <form onSubmit={onSubmit} data-testid="step-personal-info">
      <h2 className="text-xl font-semibold text-slate-900">Personal Information</h2>
      <p className="mt-1 text-sm text-slate-600">Tell us about yourself. All fields are required.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <TextInput
          label="First Name"
          required
          error={errors.firstName?.message}
          data-testid="first-name"
          {...register('firstName')}
        />
        <TextInput
          label="Last Name"
          required
          error={errors.lastName?.message}
          data-testid="last-name"
          {...register('lastName')}
        />
        <TextInput
          label="Email"
          type="email"
          required
          error={errors.email?.message}
          data-testid="email"
          {...register('email')}
        />
        <TextInput
          label="Mobile Number"
          required
          error={errors.phone?.message}
          placeholder="10-digit mobile"
          data-testid="phone"
          {...register('phone')}
        />
        <TextInput
          label="Date of Birth"
          type="date"
          required
          error={errors.dateOfBirth?.message}
          data-testid="dob"
          {...register('dateOfBirth')}
        />
        <SelectInput
          label="Gender"
          required
          error={errors.gender?.message}
          placeholder="Select gender"
          options={[
            { value: 'male', label: 'Male' },
            { value: 'female', label: 'Female' },
            { value: 'other', label: 'Other' },
          ]}
          data-testid="gender"
          {...register('gender')}
        />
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
