'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { cn } from '@/lib/utils'

interface ProjectFeedbackProps {
  projectId: string
  currentRating: number | null
  currentNotes: string | null
  onSave: () => void
}

export function ProjectFeedback({
  projectId,
  currentRating,
  currentNotes,
  onSave,
}: ProjectFeedbackProps) {
  const [rating, setRating] = useState(currentRating || 0)
  const [notes, setNotes] = useState(currentNotes || '')
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const handleSave = async () => {
    setSaving(true)
    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          feedbackRating: rating || null,
          feedbackNotes: notes || null,
        }),
      })

      if (response.ok) {
        setSaved(true)
        onSave()
        setTimeout(() => setSaved(false), 2000)
      }
    } catch {
      // Ignore
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Feedback</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              How useful was the A-tier list?
            </label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map(n => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  className={cn(
                    'w-10 h-10 rounded-full text-sm font-medium transition-colors',
                    rating === n
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
            <p className="text-xs text-gray-500 mt-1">1 = Not useful, 5 = Very useful</p>
          </div>

          <Textarea
            label="Additional Notes"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="What worked well? What could be improved?"
            rows={3}
          />

          <Button onClick={handleSave} loading={saving} size="sm">
            {saved ? 'Saved!' : 'Save Feedback'}
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}
