'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { cn } from '@/lib/utils'

interface CandidateFeedbackProps {
  candidateId: string
  isMisfit: boolean
  misfitReason: string | null
  onUpdate: () => void
}

export function CandidateFeedback({
  candidateId,
  isMisfit,
  misfitReason,
  onUpdate,
}: CandidateFeedbackProps) {
  const [misfit, setMisfit] = useState(isMisfit)
  const [reason, setReason] = useState(misfitReason || '')
  const [saving, setSaving] = useState(false)

  const handleToggleMisfit = async () => {
    setSaving(true)
    const newMisfit = !misfit
    setMisfit(newMisfit)

    try {
      await fetch(`/api/candidates/${candidateId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          isMisfit: newMisfit,
          misfitReason: newMisfit ? reason : null,
        }),
      })
      onUpdate()
    } catch {
      setMisfit(!newMisfit) // Revert on error
    } finally {
      setSaving(false)
    }
  }

  const handleSaveReason = async () => {
    if (!misfit) return

    setSaving(true)
    try {
      await fetch(`/api/candidates/${candidateId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          misfitReason: reason || null,
        }),
      })
      onUpdate()
    } catch {
      // Ignore
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="flex items-center gap-3">
      <button
        onClick={handleToggleMisfit}
        disabled={saving}
        className={cn(
          'flex items-center gap-2 px-3 py-1.5 rounded-md text-sm transition-colors',
          misfit
            ? 'bg-red-100 text-red-700 hover:bg-red-200'
            : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
        )}
      >
        <input
          type="checkbox"
          checked={misfit}
          onChange={() => {}}
          className="h-4 w-4 text-red-600 border-gray-300 rounded"
        />
        Mark as Misfit
      </button>

      {misfit && (
        <div className="flex items-center gap-2">
          <Input
            value={reason}
            onChange={e => setReason(e.target.value)}
            placeholder="Why is this a misfit?"
            className="text-sm h-8 w-48"
          />
          <Button
            size="sm"
            variant="secondary"
            onClick={handleSaveReason}
            disabled={saving}
          >
            Save
          </Button>
        </div>
      )}
    </div>
  )
}
