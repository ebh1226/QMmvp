'use client'

import { TierBadge, ConfidenceBadge, StatusBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'

interface Candidate {
  id: string
  name: string
  website: string | null
  description: string | null
  provenance: string
  status: string
  scoreCard: {
    totalScore: number
    tier: string
    confidence: string
  } | null
}

interface CandidateTableProps {
  candidates: Candidate[]
  onDelete: (id: string) => void
  onViewDetails?: (id: string) => void
}

export function CandidateTable({ candidates, onDelete, onViewDetails }: CandidateTableProps) {
  if (candidates.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No candidates yet. Generate candidates using AI, upload a CSV, or add manually.
      </div>
    )
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full divide-y divide-gray-200">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Company
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Source
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Status
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Score
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
              Tier
            </th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="bg-white divide-y divide-gray-200">
          {candidates.map(candidate => (
            <tr key={candidate.id} className="hover:bg-gray-50">
              <td className="px-4 py-3">
                <div>
                  <div className="font-medium text-gray-900">{candidate.name}</div>
                  {candidate.website && (
                    <a
                      href={candidate.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-primary-600 hover:underline"
                    >
                      {candidate.website.replace(/^https?:\/\//, '').split('/')[0]}
                    </a>
                  )}
                </div>
              </td>
              <td className="px-4 py-3">
                <span className="text-sm text-gray-500 capitalize">{candidate.provenance}</span>
              </td>
              <td className="px-4 py-3">
                <StatusBadge status={candidate.status} />
              </td>
              <td className="px-4 py-3">
                {candidate.scoreCard ? (
                  <span className="text-sm font-medium">
                    {candidate.scoreCard.totalScore.toFixed(0)}
                  </span>
                ) : (
                  <span className="text-sm text-gray-400">-</span>
                )}
              </td>
              <td className="px-4 py-3">
                {candidate.scoreCard ? (
                  <div className="flex items-center gap-2">
                    <TierBadge tier={candidate.scoreCard.tier} />
                  </div>
                ) : (
                  <span className="text-sm text-gray-400">-</span>
                )}
              </td>
              <td className="px-4 py-3 text-right">
                <div className="flex justify-end gap-2">
                  {onViewDetails && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onViewDetails(candidate.id)}
                    >
                      View
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      if (confirm('Delete this candidate?')) {
                        onDelete(candidate.id)
                      }
                    }}
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    Delete
                  </Button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
