'use client'

import { useState, useRef } from 'react'
import Papa from 'papaparse'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'

interface CSVUploadProps {
  projectId: string
  onUploadComplete: () => void
}

interface CSVRow {
  name?: string
  company?: string
  website?: string
  notes?: string
  description?: string
}

export function CSVUpload({ projectId, onUploadComplete }: CSVUploadProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [preview, setPreview] = useState<Array<{ name: string; website?: string; notes?: string }>>([])
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setError('')
    setPreview([])

    Papa.parse<CSVRow>(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        const parsed = results.data
          .map(row => ({
            name: row.name || row.company || '',
            website: row.website || '',
            notes: row.notes || row.description || '',
          }))
          .filter(row => row.name.trim())

        if (parsed.length === 0) {
          setError('No valid rows found. CSV must have a "name" or "company" column.')
          return
        }

        setPreview(parsed)
      },
      error: (error) => {
        setError(`Failed to parse CSV: ${error.message}`)
      },
    })
  }

  const handleUpload = async () => {
    if (preview.length === 0) return

    setUploading(true)
    setError('')

    try {
      let created = 0
      let skipped = 0

      for (const candidate of preview) {
        try {
          const response = await fetch(`/api/projects/${projectId}/candidates`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              name: candidate.name,
              website: candidate.website || null,
              description: candidate.notes || null,
              provenance: 'uploaded',
              sourceNotes: 'Uploaded via CSV',
            }),
          })

          if (response.ok) {
            created++
          } else {
            skipped++
          }
        } catch {
          skipped++
        }
      }

      setIsOpen(false)
      setPreview([])
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }

      onUploadComplete()
      alert(`Upload complete: ${created} added, ${skipped} skipped (duplicates or errors)`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <>
      <Button variant="secondary" onClick={() => setIsOpen(true)}>
        Upload CSV
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={() => {
          setIsOpen(false)
          setPreview([])
          setError('')
        }}
        title="Upload Candidates CSV"
        size="lg"
      >
        <div className="space-y-4">
          <div>
            <p className="text-sm text-gray-600 mb-3">
              Upload a CSV file with candidate companies. Required column: <code className="bg-gray-100 px-1 rounded">name</code> or <code className="bg-gray-100 px-1 rounded">company</code>.
              Optional: <code className="bg-gray-100 px-1 rounded">website</code>, <code className="bg-gray-100 px-1 rounded">notes</code>
            </p>

            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileSelect}
              className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100"
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
              {error}
            </div>
          )}

          {preview.length > 0 && (
            <div>
              <h4 className="font-medium text-sm mb-2">Preview ({preview.length} candidates)</h4>
              <div className="max-h-60 overflow-y-auto border rounded-md">
                <table className="min-w-full divide-y divide-gray-200 text-sm">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th className="px-3 py-2 text-left font-medium text-gray-500">Name</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-500">Website</th>
                      <th className="px-3 py-2 text-left font-medium text-gray-500">Notes</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {preview.slice(0, 20).map((row, i) => (
                      <tr key={i}>
                        <td className="px-3 py-2">{row.name}</td>
                        <td className="px-3 py-2 text-gray-500 truncate max-w-xs">{row.website || '-'}</td>
                        <td className="px-3 py-2 text-gray-500 truncate max-w-xs">{row.notes || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {preview.length > 20 && (
                  <p className="text-xs text-gray-500 p-2 bg-gray-50">
                    ...and {preview.length - 20} more
                  </p>
                )}
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button
              variant="secondary"
              onClick={() => {
                setIsOpen(false)
                setPreview([])
                setError('')
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={preview.length === 0}
              loading={uploading}
            >
              Upload {preview.length > 0 ? `${preview.length} candidates` : ''}
            </Button>
          </div>
        </div>
      </Modal>
    </>
  )
}
