export interface ScoringCriterion {
  id: string
  name: string
  description: string
  weight: number
}

export const SCORING_CRITERIA: ScoringCriterion[] = [
  {
    id: 'categoryFit',
    name: 'Category Fit',
    description: 'How well do their products/expertise match the brand needs?',
    weight: 0.30,
  },
  {
    id: 'distributionAlign',
    name: 'Distribution Alignment',
    description: 'Do their sales channels match the brand\'s preference?',
    weight: 0.30,
  },
  {
    id: 'licensingActivity',
    name: 'Licensing Activity',
    description: 'Evidence of active/recent licensing deals or programs',
    weight: 0.20,
  },
  {
    id: 'scaleAppropriateness',
    name: 'Scale Appropriateness',
    description: 'Is their company size right for this brand?',
    weight: 0.05,
  },
  {
    id: 'qualityReputation',
    name: 'Quality/Reputation',
    description: 'Known for quality products? Any reputation concerns?',
    weight: 0.05,
  },
  {
    id: 'geographicCoverage',
    name: 'Geographic Coverage',
    description: 'Can they serve the target markets?',
    weight: 0.05,
  },
  {
    id: 'recentMomentum',
    name: 'Recent Momentum',
    description: 'Are they growing, stable, or declining?',
    weight: 0.025,
  },
  {
    id: 'manufacturingCap',
    name: 'Manufacturing Capability',
    description: 'Can they produce the required product types?',
    weight: 0.025,
  },
]

export const DISQUALIFIERS = [
  {
    id: 'distributionMismatch',
    name: 'Distribution Mismatch',
    description: 'Distribution channels completely misaligned with brand preference',
  },
  {
    id: 'categoryWrong',
    name: 'Wrong Category',
    description: 'Category expertise entirely wrong for the brand needs',
  },
  {
    id: 'dormantDead',
    name: 'Dormant/Dead',
    description: 'No activity in 24+ months, website down, or company dissolved',
  },
  {
    id: 'qualityIssues',
    name: 'Quality Issues',
    description: 'Known major quality issues, recalls, or scandals',
  },
  {
    id: 'scaleMismatch',
    name: 'Extreme Scale Mismatch',
    description: 'Company size extremely mismatched with brand needs',
  },
]

export function getWeightsSnapshot(): Record<string, number> {
  return SCORING_CRITERIA.reduce((acc, criterion) => {
    acc[criterion.id] = criterion.weight
    return acc
  }, {} as Record<string, number>)
}
