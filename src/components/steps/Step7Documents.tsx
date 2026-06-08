import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { documentsSchema } from '../../schemas/validation'
import type { DocumentCategory, UploadedDocument } from '../../types/loan'
import { useApplicationStore } from '../../store/applicationStore'
import { Button } from '../ui/Button'
import { DocumentUpload } from '../ui/DocumentUpload'

const DOCUMENT_REQUIREMENTS: Record<
  string,
  { category: DocumentCategory; label: string }[]
> = {
  personal: [
    { category: 'idProof', label: 'ID Proof (PAN/Aadhaar)' },
    { category: 'addressProof', label: 'Address Proof' },
    { category: 'incomeProof', label: 'Income Proof (Salary Slips/ITR)' },
  ],
  home: [
    { category: 'idProof', label: 'ID Proof' },
    { category: 'addressProof', label: 'Address Proof' },
    { category: 'incomeProof', label: 'Income Proof' },
    { category: 'propertyDocuments', label: 'Property Documents' },
    { category: 'bankStatements', label: 'Bank Statements (6 months)' },
  ],
  business: [
    { category: 'idProof', label: 'ID Proof' },
    { category: 'addressProof', label: 'Address Proof' },
    { category: 'businessRegistration', label: 'Business Registration' },
    { category: 'financialStatements', label: 'Financial Statements' },
    { category: 'bankStatements', label: 'Bank Statements (12 months)' },
  ],
}

export function Step7Documents() {
  const { data, updateSection, prevStep, nextStep } = useApplicationStore()
  const loanType = data.loanType!
  const requirements = DOCUMENT_REQUIREMENTS[loanType]

  const {
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(documentsSchema),
    defaultValues: { loanType: data.loanType, documents: data.documents },
    mode: 'onChange',
  })

  const documents = watch('documents') as UploadedDocument[]

  const handleUpload = (doc: UploadedDocument) => {
    const updated = [...documents, doc]
    setValue('documents', updated, { shouldValidate: true })
    updateSection('documents', updated)
  }

  const handleRemove = (id: string) => {
    const updated = documents.filter((d) => d.id !== id)
    setValue('documents', updated, { shouldValidate: true })
    updateSection('documents', updated)
  }

  const onSubmit = handleSubmit(() => {
    nextStep()
  })

  return (
    <form onSubmit={onSubmit} data-testid="step-documents">
      <h2 className="text-xl font-semibold text-slate-900">Document Upload</h2>
      <p className="mt-1 text-sm text-slate-600">
        Upload required documents. Images are automatically compressed for faster processing.
      </p>

      <div className="mt-6 space-y-4">
        {requirements.map((req) => (
          <DocumentUpload
            key={req.category}
            category={req.category}
            label={req.label}
            documents={documents}
            onUpload={handleUpload}
            onRemove={handleRemove}
          />
        ))}
      </div>

      {errors.documents && (
        <p className="mt-3 text-sm text-red-600" role="alert" data-testid="documents-error">
          {errors.documents.message}
        </p>
      )}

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
