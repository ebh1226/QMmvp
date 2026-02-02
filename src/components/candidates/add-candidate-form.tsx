'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Modal } from '@/components/ui/modal'

interface AddCandidateFormProps {
  projectId: string
  onAdd: () => void
}

export function AddCandidateForm({ projectId, onAdd }: AddCandidateFormProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [name, setName] = useState('')
  const [website, setWebsite] = useState('')
  const [description, setDescription] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await fetch(`/api/projects/${projectId}/candidates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          website: website || null,
          description: description || null,
          provenance: 'manual',
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to add candidate')
      }

      setIsOpen(false)
      setName('')
      setWebsite('')
      setDescription('')
      onAdd()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      <Button variant="secondary" onClick={() => setIsOpen(true)}>
        Add Manually
      </Button>

      <Modal
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        title="Add Candidate"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md text-sm">
              {error}
            </div>
          )}

          <Input
            id="name"
            label="Company Name"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="e.g., Acme Manufacturing"
            required
          />

          <Input
            id="website"
            label="Website (optional)"
            type="url"
            value={website}
            onChange={e => setWebsite(e.target.value)}
            placeholder="https://example.com"
          />

          <Input
            id="description"
            label="Notes (optional)"
            value={description}
            onChange={e => setDescription(e.target.value)}
            placeholder="Brief description or why this company was added"
          />

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="secondary" onClick={() => setIsOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              Add Candidate
            </Button>
          </div>
        </form>
      </Modal>
    </>
  )
}
