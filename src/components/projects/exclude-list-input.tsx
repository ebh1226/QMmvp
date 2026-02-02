'use client'

import { Textarea } from '@/components/ui/textarea'

interface ExcludeListInputProps {
  value: string[]
  onChange: (value: string[]) => void
  error?: string
}

export function ExcludeListInput({ value, onChange, error }: ExcludeListInputProps) {
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const lines = e.target.value
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0)
    onChange(lines)
  }

  return (
    <div className="space-y-1">
      <label className="block text-sm font-medium text-gray-700">
        Exclude List
      </label>
      <p className="text-xs text-gray-500 mb-2">
        Enter company names to exclude, one per line. These will be filtered out of generated results.
      </p>
      <Textarea
        value={value.join('\n')}
        onChange={handleChange}
        placeholder="Company A&#10;Company B&#10;Company C"
        rows={4}
        error={error}
      />
      {value.length > 0 && (
        <p className="text-xs text-gray-500 mt-1">
          {value.length} {value.length === 1 ? 'company' : 'companies'} will be excluded
        </p>
      )}
    </div>
  )
}
