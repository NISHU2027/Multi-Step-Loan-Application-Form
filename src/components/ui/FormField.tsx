import clsx from 'clsx'
import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'

interface FieldWrapperProps {
  label: string
  error?: string
  hint?: string
  required?: boolean
  children: ReactNode
}

export function FieldWrapper({ label, error, hint, required, children }: FieldWrapperProps) {
  return (
    <div className="space-y-1.5">
      <label className="block text-sm font-medium text-slate-700">
        {label}
        {required && <span className="text-red-500"> *</span>}
      </label>
      {children}
      {hint && !error && <p className="text-xs text-slate-500">{hint}</p>}
      {error && (
        <p className="text-xs text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 disabled:bg-slate-100'

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
  hint?: string
}

export function TextInput({ label, error, hint, className, ...props }: TextInputProps) {
  return (
    <FieldWrapper label={label} error={error} hint={hint} required={props.required}>
      <input
        className={clsx(inputClass, error && 'border-red-400 focus:border-red-500 focus:ring-red-500/20', className)}
        aria-invalid={!!error}
        {...props}
      />
    </FieldWrapper>
  )
}

interface SelectInputProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: string
  error?: string
  options: { value: string; label: string }[]
  placeholder?: string
}

export function SelectInput({ label, error, options, placeholder, ...props }: SelectInputProps) {
  return (
    <FieldWrapper label={label} error={error} required={props.required}>
      <select
        className={clsx(inputClass, error && 'border-red-400', props.className)}
        aria-invalid={!!error}
        {...props}
      >
        {placeholder && (
          <option value="" disabled>
            {placeholder}
          </option>
        )}
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </FieldWrapper>
  )
}

interface TextAreaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: string
  error?: string
}

export function TextArea({ label, error, ...props }: TextAreaProps) {
  return (
    <FieldWrapper label={label} error={error} required={props.required}>
      <textarea
        className={clsx(inputClass, 'min-h-[80px] resize-y', error && 'border-red-400')}
        aria-invalid={!!error}
        {...props}
      />
    </FieldWrapper>
  )
}
