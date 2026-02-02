'use client'

import { useEffect, useState, use } from 'react'
import Link from 'next/link'
import { PageContainer } from '@/components/layout/page-container'
import { Button } from '@/components/ui/button'
import { LoadingOverlay } from '@/components/ui/spinner'
import { TierSection } from '@/components/results/tier-section'
import { ResultCard } from '@/components/results/result-card'
import { applyTierCaps } from '@/lib/scoring/calculator'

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
  status: string
  scoreCard: ScoreCard | null
  outreachDraft?: {
    subject: string
    body: string
  } | null
}

interface Project {
  id: string
  name: string
  brandName: string
  brandCategory: string
  candidates: Candidate[]
}

export default function ResultsPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params)
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [generatingOutreach, setGeneratingOutreach] = useState<string | null>(null)

  useEffect(() => {
    fetchProject()
  }, [projectId])

  const fetchProject = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch project')
      }

      setProject(data.project)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerateOutreach = async (candidateId: string) => {
    setGeneratingOutreach(candidateId)
    try {
      const response = await fetch(`/api/candidates/${candidateId}/outreach`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tone: 'warm_professional' }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Failed to generate outreach')
      }

      await fetchProject()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to generate outreach')
    } finally {
      setGeneratingOutreach(null)
    }
  }

  if (loading) {
    return (
      <PageContainer>
        <LoadingOverlay message="Loading results..." />
      </PageContainer>
    )
  }

  if (!project) {
    return (
      <PageContainer>
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-gray-900">Project not found</h2>
          <Link href="/projects" className="text-primary-600 hover:underline mt-2 inline-block">
            Back to projects
          </Link>
        </div>
      </PageContainer>
    )
  }

  // Filter to scored candidates only
  const scoredCandidates = project.candidates
    .filter(c => c.scoreCard !== null)
    .map(c => ({
      ...c,
      scoreCard: c.scoreCard!,
      tier: c.scoreCard!.tier as 'A' | 'B' | 'C' | 'DISQUALIFIED',
      totalScore: c.scoreCard!.totalScore,
    }))

  // Apply tier caps
  const tiered = applyTierCaps(scoredCandidates)

  return (
    <PageContainer
      title={`Results: ${project.name}`}
      description={`${project.brandName} • ${scoredCandidates.length} scored candidates`}
      actions={
        <div className="flex gap-3">
          <Link href={`/projects/${projectId}/export`}>
            <Button variant="secondary">Export</Button>
          </Link>
          <Link href={`/projects/${projectId}`}>
            <Button variant="secondary">Back to Project</Button>
          </Link>
        </div>
      }
    >
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          {error}
        </div>
      )}

      {scoredCandidates.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-lg shadow-sm border">
          <h3 className="text-lg font-medium text-gray-900">No scored candidates yet</h3>
          <p className="mt-2 text-sm text-gray-500">
            Go back to the project and score your candidates first.
          </p>
          <Link href={`/projects/${projectId}`}>
            <Button className="mt-4">Back to Project</Button>
          </Link>
        </div>
      ) : (
        <>
          {/* Summary */}
          <div className="bg-white rounded-lg shadow-sm border p-6 mb-8">
            <h2 className="text-lg font-semibold mb-4">Results Summary</h2>
            <div className="grid grid-cols-4 gap-4 text-center">
              <div className="bg-green-50 rounded-lg p-4">
                <div className="text-3xl font-bold text-green-700">{tiered.aTier.length}</div>
                <div className="text-sm text-green-600">A-Tier</div>
              </div>
              <div className="bg-yellow-50 rounded-lg p-4">
                <div className="text-3xl font-bold text-yellow-700">{tiered.bTier.length}</div>
                <div className="text-sm text-yellow-600">B-Tier</div>
              </div>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="text-3xl font-bold text-gray-700">{tiered.cTier.length}</div>
                <div className="text-sm text-gray-600">C-Tier</div>
              </div>
              <div className="bg-red-50 rounded-lg p-4">
                <div className="text-3xl font-bold text-red-700">{tiered.disqualified.length}</div>
                <div className="text-sm text-red-600">Disqualified</div>
              </div>
            </div>
          </div>

          {/* Tier Sections */}
          <TierSection tier="A" count={tiered.aTier.length}>
            {tiered.aTier.map(candidate => (
              <ResultCard
                key={candidate.id}
                candidate={candidate}
                tier="A"
                onGenerateOutreach={() => handleGenerateOutreach(candidate.id)}
                generatingOutreach={generatingOutreach === candidate.id}
              />
            ))}
          </TierSection>

          <TierSection tier="B" count={tiered.bTier.length} defaultExpanded={tiered.aTier.length === 0}>
            {tiered.bTier.map(candidate => (
              <ResultCard
                key={candidate.id}
                candidate={candidate}
                tier="B"
              />
            ))}
          </TierSection>

          <TierSection tier="C" count={tiered.cTier.length} defaultExpanded={false}>
            {tiered.cTier.map(candidate => (
              <ResultCard
                key={candidate.id}
                candidate={candidate}
                tier="C"
              />
            ))}
          </TierSection>

          <TierSection tier="DISQUALIFIED" count={tiered.disqualified.length} defaultExpanded={false}>
            {tiered.disqualified.map(candidate => (
              <ResultCard
                key={candidate.id}
                candidate={candidate}
                tier="DISQUALIFIED"
              />
            ))}
          </TierSection>

          {/* Disclaimer */}
          <div className="mt-8 p-4 bg-gray-50 rounded-lg text-sm text-gray-600">
            <strong>Disclaimer:</strong> These recommendations are AI-generated based on publicly available information and the criteria provided. Results should be verified before taking action. Confidence levels indicate the strength of available evidence, not guaranteed outcomes.
          </div>
        </>
      )}
    </PageContainer>
  )
}
