import { SCORING_CRITERIA, getWeightsSnapshot } from './criteria'
import type { CandidateScore } from '../llm/schemas'

export interface ScoreInput {
  categoryFitScore: number
  distributionAlignScore: number
  licensingActivityScore: number
  scaleAppropriatenessScore: number
  qualityReputationScore: number
  geographicCoverageScore: number
  recentMomentumScore: number
  manufacturingCapScore: number
}

export interface TierResult {
  totalScore: number
  tier: 'A' | 'B' | 'C' | 'DISQUALIFIED'
  weightsSnapshot: string
}

export function calculateTotalScore(scores: ScoreInput): number {
  const weights = getWeightsSnapshot()

  const weightedSum =
    scores.categoryFitScore * weights.categoryFit +
    scores.distributionAlignScore * weights.distributionAlign +
    scores.licensingActivityScore * weights.licensingActivity +
    scores.scaleAppropriatenessScore * weights.scaleAppropriateness +
    scores.qualityReputationScore * weights.qualityReputation +
    scores.geographicCoverageScore * weights.geographicCoverage +
    scores.recentMomentumScore * weights.recentMomentum +
    scores.manufacturingCapScore * weights.manufacturingCap

  return Math.round(weightedSum * 100) / 100
}

export function determineTier(
  totalScore: number,
  confidence: 'High' | 'Medium' | 'Low',
  disqualified: boolean
): 'A' | 'B' | 'C' | 'DISQUALIFIED' {
  if (disqualified) {
    return 'DISQUALIFIED'
  }

  // A-tier: score >= 75 AND confidence is not Low
  if (totalScore >= 75 && confidence !== 'Low') {
    return 'A'
  }

  // B-tier: score >= 55
  if (totalScore >= 55) {
    return 'B'
  }

  // C-tier: everything else
  return 'C'
}

export function processScoreCard(llmScore: CandidateScore): TierResult {
  const totalScore = calculateTotalScore({
    categoryFitScore: llmScore.categoryFitScore,
    distributionAlignScore: llmScore.distributionAlignScore,
    licensingActivityScore: llmScore.licensingActivityScore,
    scaleAppropriatenessScore: llmScore.scaleAppropriatenessScore,
    qualityReputationScore: llmScore.qualityReputationScore,
    geographicCoverageScore: llmScore.geographicCoverageScore,
    recentMomentumScore: llmScore.recentMomentumScore,
    manufacturingCapScore: llmScore.manufacturingCapScore,
  })

  const tier = determineTier(totalScore, llmScore.confidence, llmScore.disqualified)

  return {
    totalScore,
    tier,
    weightsSnapshot: JSON.stringify(getWeightsSnapshot()),
  }
}

export interface TieredCandidates<T> {
  aTier: T[]
  bTier: T[]
  cTier: T[]
  disqualified: T[]
}

export function applyTierCaps<T extends { tier: string; totalScore: number }>(
  candidates: T[]
): TieredCandidates<T> {
  // Sort by score descending
  const sorted = [...candidates].sort((a, b) => b.totalScore - a.totalScore)

  const aTier: T[] = []
  const bTier: T[] = []
  const cTier: T[] = []
  const disqualified: T[] = []

  for (const candidate of sorted) {
    if (candidate.tier === 'DISQUALIFIED') {
      disqualified.push(candidate)
    } else if (candidate.tier === 'A' && aTier.length < 5) {
      aTier.push(candidate)
    } else if ((candidate.tier === 'A' || candidate.tier === 'B') && bTier.length < 7) {
      // Overflow from A goes to B
      bTier.push({ ...candidate, tier: candidate.tier === 'A' ? 'B' : candidate.tier } as T)
    } else {
      // Everything else goes to C
      cTier.push({ ...candidate, tier: 'C' } as T)
    }
  }

  return { aTier, bTier, cTier, disqualified }
}

export function getScoreBreakdown(scores: ScoreInput) {
  const criteria = SCORING_CRITERIA
  const weights = getWeightsSnapshot()

  return criteria.map(c => {
    const scoreKey = `${c.id}Score` as keyof ScoreInput
    const score = scores[scoreKey] ?? 0
    return {
      id: c.id,
      name: c.name,
      weight: c.weight,
      weightPercent: Math.round(c.weight * 100),
      score,
      weightedScore: Math.round(score * c.weight * 100) / 100,
    }
  })
}
