import { useEffect, useRef, useState } from 'react'
import type { AddressSuggestion } from '../../utils/addressAutocomplete'
import { searchAddresses } from '../../utils/addressAutocomplete'
import { TextInput } from './FormField'

interface AddressAutocompleteProps {
  value: string
  onChange: (value: string) => void
  onSelect: (address: AddressSuggestion) => void
  error?: string
}

export function AddressAutocomplete({ value, onChange, onSelect, error }: AddressAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let cancelled = false

    if (value.length >= 2) {
      searchAddresses(value).then((results) => {
        if (!cancelled) {
          setSuggestions(results)
          setIsOpen(results.length > 0)
        }
      })
    } else {
      setSuggestions([])
      setIsOpen(false)
    }

    return () => {
      cancelled = true
    }
  }, [value])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  return (
    <div ref={containerRef} className="relative" data-testid="address-autocomplete">
      <TextInput
        label="Search Address"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Start typing city, pincode, or street..."
        error={error}
        autoComplete="off"
        data-testid="address-search-input"
      />
      {isOpen && suggestions.length > 0 && (
        <ul
          className="absolute z-20 mt-1 max-h-48 w-full overflow-auto rounded-lg border border-slate-200 bg-white shadow-lg"
          role="listbox"
        >
          {suggestions.map((suggestion) => (
            <li key={suggestion.id}>
              <button
                type="button"
                className="w-full px-3 py-2.5 text-left text-sm hover:bg-brand-50"
                onClick={() => {
                  onSelect(suggestion)
                  setIsOpen(false)
                }}
                data-testid={`address-suggestion-${suggestion.id}`}
              >
                <span className="font-medium">{suggestion.label}</span>
                <span className="block text-xs text-slate-500">
                  {suggestion.city}, {suggestion.state} — {suggestion.pincode}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
