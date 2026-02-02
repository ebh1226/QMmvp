'use client'

import { useState } from 'react'
import { Card, CardContent } from '@/components/ui/card'
import { Badge, TierBadge, ConfidenceBadge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

interface ScoreCard {
  totalScore: number
  tier: string
  confidence: string
  categoryFitScore: number
  distributionAlignScore: number
  licensingActivityScore: number
  scaleAppropriatenessScore: number
  qualityReputationScore: number
  geographicCoverageScore: number
  recentMomentumScore: number
  manufacturingCapScore: number
  rationaleBullets: string[]
  proofPoints: string[]
  flags: string[]
  nextStepSuggestion: string | null
  disqualified: boolean
  disqualifyReasons: string[]
}

interface Candidate {
  id: string
  name: string
  website: string | null
  description: string | null
  location: string | null
  roughSize: string | null
  scoreCard: ScoreCard
  outreachDraft?: {
    subject: string
    body: string
  } | null
}

interface ResultCardProps {
  candidate: Candidate
  tier: 'A' | 'B' | 'C' | 'DISQUALIFIED'
  onGenerateOutreach?: () => void
  generatingOutreach?: boolean
}

export function ResultCard({ candidate, tier, onGenerateOutreach, generatingOutreach }: ResultCardProps) {
  const [expanded, setExpanded] = useState(tier === 'A')
  const { scoreCard } = candidate

  const scoreBreakdown = [
    { name: 'Category Fit', score: scoreCard.categoryFitScore, weight: 30 },
    { name: 'Distribution', score: scoreCard.distributionAlignScore, weight: 30 },
    { name: 'Licensing Activity', score: scoreCard.licensingActivityScore, weight: 20 },
    { name: 'Scale', score: scoreCard.scaleAppropriatenessScore, weight: 5 },
    { name: 'Quality', score: scoreCard.qualityReputationScore, weight: 5 },
    { name: 'Geography', score: scoreCard.geographicCoverageScore, weight: 5 },
    { name: 'Momentum', score: scoreCard.recentMomentumScore, weight: 2.5 },
    { name: 'Manufacturing', score: scoreCard.manufacturingCapScore, weight: 2.5 },
  ]

  return (
    <Card className={cn(
      'transition-all',
      expanded && 'ring-2 ring-primary-200'
    )}>
      <CardContent className="py-4">
        {/* Header */}
        <div
          className="flex justify-between items-start cursor-pointer"
          onClick={() => setExpanded(!expanded)}
        >
          <div className="flex-1">
            <div className="flex items-center gap-3">
              <h3 className="font-semibold text-gray-900">{candidate.name}</h3>
              <TierBadge tier={tier} />
              <ConfidenceBadge confidence={scoreCard.confidence} />
            </div>
            <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
              {candidate.location && <span>{candidate.location}</span>}
              {candidate.roughSize && (
                <>
                  {candidate.location && <span>•</span>}
                  <span>{candidate.roughSize}</span>
                </>
              )}
              {candidate.website && (
                <>
                  <span>•</span>
                  <a
                    href={candidate.website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary-600 hover:underline"
                    onClick={e => e.stopPropagation()}
                  >
                    Website
                  </a>
                </>
              )}
            </div>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right">
              <div className="text-2xl font-bold text-gray-900">
                {scoreCard.totalScore.toFixed(0)}
              </div>
              <div className="text-xs text-gray-500">Score</div>
            </div>
            <svg
              className={cn(
                'h-5 w-5 text-gray-400 transition-transform',
                expanded && 'transform rotate-180'
              )}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {/* Expanded content */}
        {expanded && (
          <div className="mt-6 space-y-6">
            {/* Rationale Bullets */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-2">Why This Company</h4>
              <ul className="space-y-2">
                {scoreCard.rationaleBullets.map((bullet, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                    <svg className="h-5 w-5 text-green-500 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                    {bullet}
                  </li>
                ))}
              </ul>
            </div>

            {/* Proof Points */}
            {scoreCard.proofPoints.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">
                  Evidence / Proof Points
                </h4>
                <ul className="space-y-1">
                  {scoreCard.proofPoints.map((point, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="text-primary-500">•</span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Flags / Considerations */}
            {scoreCard.flags.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-2">
                  Considerations / Flags
                </h4>
                <ul className="space-y-1">
                  {scoreCard.flags.map((flag, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-yellow-700">
                      <svg className="h-5 w-5 text-yellow-500 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      </svg>
                      {flag}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Score Breakdown */}
            <div>
              <h4 className="text-sm font-medium text-gray-900 mb-2">Score Breakdown</h4>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {scoreBreakdown.map(item => (
                  <div key={item.name} className="bg-gray-50 rounded p-2">
                    <div className="text-xs text-gray-500">{item.name} ({item.weight}%)</div>
                    <div className="text-lg font-semibold">{item.score}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Next Step Suggestion */}
            {scoreCard.nextStepSuggestion && (
              <div className="bg-primary-50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-primary-900 mb-1">Recommended Next Step</h4>
                <p className="text-sm text-primary-700">{scoreCard.nextStepSuggestion}</p>
              </div>
            )}

            {/* Outreach Button (A-tier only) */}
            {tier === 'A' && (
              <div className="flex justify-end pt-4 border-t">
                {candidate.outreachDraft ? (
                  <Badge variant="success">Outreach Draft Ready</Badge>
                ) : onGenerateOutreach ? (
                  <Button onClick={onGenerateOutreach} loading={generatingOutreach} size="sm">
                    Generate Outreach Draft
                  </Button>
                ) : null}
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  )
}
