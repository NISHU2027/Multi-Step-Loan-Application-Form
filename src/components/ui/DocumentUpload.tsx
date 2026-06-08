import { useCallback, useState } from 'react'
import type { DocumentCategory, UploadedDocument } from '../../types/loan'
import { compressImage, formatFileSize, readFileAsDataUrl } from '../../utils/documentCompression'
import { Button } from './Button'

interface DocumentUploadProps {
  category: DocumentCategory
  label: string
  documents: UploadedDocument[]
  onUpload: (doc: UploadedDocument) => void
  onRemove: (id: string) => void
  accept?: string
}

export function DocumentUpload({
  category,
  label,
  documents,
  onUpload,
  onRemove,
  accept = 'image/*,.pdf',
}: DocumentUploadProps) {
  const [isCompressing, setIsCompressing] = useState(false)
  const categoryDocs = documents.filter((d) => d.category === category)

  const handleFileChange = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0]
      if (!file) return

      setIsCompressing(true)
      try {
        const compressed = await compressImage(file)
        const previewUrl = await readFileAsDataUrl(compressed)

        onUpload({
          id: crypto.randomUUID(),
          name: file.name,
          type: compressed.type,
          size: file.size,
          compressedSize: compressed.size,
          previewUrl,
          category,
        })
      } finally {
        setIsCompressing(false)
        e.target.value = ''
      }
    },
    [category, onUpload],
  )

  return (
    <div
      className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4"
      data-testid={`document-upload-${category}`}
    >
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h4 className="text-sm font-medium text-slate-800">{label}</h4>
          <p className="text-xs text-slate-500">Images auto-compressed. PDFs accepted as-is.</p>
        </div>
        <label className="cursor-pointer">
          <input
            type="file"
            className="hidden"
            accept={accept}
            onChange={handleFileChange}
            disabled={isCompressing}
            data-testid={`file-input-${category}`}
          />
          <span className="inline-flex items-center rounded-lg bg-brand-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-brand-700">
            {isCompressing ? 'Processing...' : 'Upload'}
          </span>
        </label>
      </div>

      {categoryDocs.length === 0 ? (
        <p className="text-xs text-slate-400">No file uploaded yet</p>
      ) : (
        <ul className="space-y-2">
          {categoryDocs.map((doc) => (
            <li
              key={doc.id}
              className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-2"
              data-testid={`document-item-${doc.id}`}
            >
              {doc.type.startsWith('image/') ? (
                <img
                  src={doc.previewUrl}
                  alt={doc.name}
                  className="h-12 w-12 rounded object-cover"
                  data-testid={`document-preview-${doc.id}`}
                />
              ) : (
                <div className="flex h-12 w-12 items-center justify-center rounded bg-red-50 text-xs font-bold text-red-600">
                  PDF
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium">{doc.name}</p>
                <p className="text-xs text-slate-500">
                  {formatFileSize(doc.size)}
                  {doc.compressedSize && doc.compressedSize < doc.size && (
                    <span className="text-green-600">
                      {' '}
                      → {formatFileSize(doc.compressedSize)} (compressed)
                    </span>
                  )}
                </p>
              </div>
              <Button variant="ghost" onClick={() => onRemove(doc.id)} data-testid={`remove-doc-${doc.id}`}>
                Remove
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
