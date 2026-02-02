interface CandidateForExport {
  name: string
  website: string | null
  location: string | null
  roughSize: string | null
  provenance: string
  status: string
  scoreCard: {
    totalScore: number
    tier: string
    confidence: string
    categoryFitScore: number
    distributionAlignScore: number
    licensingActivityScore: number
    rationaleBullets: string[]
  } | null
}

export function generateCSV(candidates: CandidateForExport[]): string {
  const headers = [
    'Name',
    'Website',
    'Location',
    'Size',
    'Source',
    'Status',
    'Total Score',
    'Tier',
    'Confidence',
    'Category Fit',
    'Distribution',
    'Licensing Activity',
    'Key Rationale',
  ]

  const rows = candidates.map(c => [
    escapeCSV(c.name),
    escapeCSV(c.website || ''),
    escapeCSV(c.location || ''),
    escapeCSV(c.roughSize || ''),
    escapeCSV(c.provenance),
    escapeCSV(c.status),
    c.scoreCard ? c.scoreCard.totalScore.toFixed(1) : '',
    c.scoreCard ? c.scoreCard.tier : '',
    c.scoreCard ? c.scoreCard.confidence : '',
    c.scoreCard ? c.scoreCard.categoryFitScore.toString() : '',
    c.scoreCard ? c.scoreCard.distributionAlignScore.toString() : '',
    c.scoreCard ? c.scoreCard.licensingActivityScore.toString() : '',
    c.scoreCard ? escapeCSV(c.scoreCard.rationaleBullets.slice(0, 2).join('; ')) : '',
  ])

  return [
    headers.join(','),
    ...rows.map(row => row.join(',')),
  ].join('\n')
}

function escapeCSV(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}
