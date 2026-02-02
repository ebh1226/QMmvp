interface CandidateForReport {
  name: string
  website: string | null
  location: string | null
  roughSize: string | null
  scoreCard: {
    totalScore: number
    tier: string
    confidence: string
    rationaleBullets: string[]
    proofPoints: string[]
    flags: string[]
    nextStepSuggestion: string | null
  }
}

interface ProjectForReport {
  name: string
  brandName: string
  brandCategory: string
  productTypes: string[]
  priceRangeTier: string | null
  distributionPref: string
  geography: string[]
}

export function generateHTMLReport(
  project: ProjectForReport,
  aTierCandidates: CandidateForReport[],
  bTierCandidates: CandidateForReport[]
): string {
  const today = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>License Partner Recommendations - ${project.brandName}</title>
  <style>
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', sans-serif;
      line-height: 1.5;
      color: #1f2937;
      background: white;
      padding: 2rem;
      max-width: 900px;
      margin: 0 auto;
    }
    h1 { font-size: 1.5rem; margin-bottom: 0.5rem; }
    h2 { font-size: 1.25rem; margin: 1.5rem 0 0.75rem; color: #374151; }
    h3 { font-size: 1rem; margin-bottom: 0.5rem; }
    .header {
      border-bottom: 2px solid #e5e7eb;
      padding-bottom: 1rem;
      margin-bottom: 1.5rem;
    }
    .meta {
      color: #6b7280;
      font-size: 0.875rem;
    }
    .summary {
      background: #f9fafb;
      padding: 1rem;
      border-radius: 0.5rem;
      margin-bottom: 1.5rem;
    }
    .summary-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 0.5rem;
      font-size: 0.875rem;
    }
    .summary-label { color: #6b7280; }
    .candidate-card {
      border: 1px solid #e5e7eb;
      border-radius: 0.5rem;
      padding: 1rem;
      margin-bottom: 1rem;
      page-break-inside: avoid;
    }
    .candidate-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 0.75rem;
    }
    .candidate-name { font-weight: 600; }
    .candidate-meta { font-size: 0.875rem; color: #6b7280; }
    .badge {
      display: inline-block;
      padding: 0.125rem 0.5rem;
      border-radius: 9999px;
      font-size: 0.75rem;
      font-weight: 500;
    }
    .badge-a { background: #dcfce7; color: #166534; }
    .badge-b { background: #fef3c7; color: #92400e; }
    .score { font-size: 1.25rem; font-weight: 700; }
    .section { margin-bottom: 0.75rem; }
    .section-title {
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      color: #6b7280;
      margin-bottom: 0.25rem;
    }
    ul { padding-left: 1.25rem; font-size: 0.875rem; }
    li { margin-bottom: 0.25rem; }
    .next-step {
      background: #eff6ff;
      padding: 0.75rem;
      border-radius: 0.375rem;
      font-size: 0.875rem;
      margin-top: 0.75rem;
    }
    .next-step-label { font-weight: 600; color: #1e40af; }
    .disclaimer {
      margin-top: 2rem;
      padding: 1rem;
      background: #f9fafb;
      border-radius: 0.5rem;
      font-size: 0.75rem;
      color: #6b7280;
    }
    @media print {
      body { padding: 0; }
      .candidate-card { break-inside: avoid; }
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>License Partner Recommendations</h1>
    <p class="meta">${project.brandName} • ${project.brandCategory} • ${today}</p>
  </div>

  <div class="summary">
    <h2 style="margin-top: 0;">Project Summary</h2>
    <div class="summary-grid">
      <div><span class="summary-label">Product Types:</span> ${project.productTypes.join(', ')}</div>
      <div><span class="summary-label">Price Tier:</span> ${project.priceRangeTier || 'Not specified'}</div>
      <div><span class="summary-label">Distribution:</span> ${project.distributionPref}</div>
      <div><span class="summary-label">Geography:</span> ${project.geography.join(', ')}</div>
    </div>
  </div>

  <h2>A-Tier Recommendations (${aTierCandidates.length})</h2>
  ${aTierCandidates.map(c => renderCandidate(c, 'A')).join('\n')}

  ${bTierCandidates.length > 0 ? `
  <h2>B-Tier Candidates (${bTierCandidates.length})</h2>
  ${bTierCandidates.map(c => renderCandidate(c, 'B')).join('\n')}
  ` : ''}

  <div class="disclaimer">
    <strong>Disclaimer:</strong> These recommendations are generated based on publicly available information and the criteria provided. All information should be independently verified before taking action. Confidence levels indicate the strength of available evidence, not guaranteed outcomes.
  </div>
</body>
</html>`
}

function renderCandidate(candidate: CandidateForReport, tier: 'A' | 'B'): string {
  const { scoreCard } = candidate

  return `
  <div class="candidate-card">
    <div class="candidate-header">
      <div>
        <div class="candidate-name">${escapeHTML(candidate.name)}</div>
        <div class="candidate-meta">
          ${[candidate.location, candidate.roughSize, candidate.website ? 'Website' : ''].filter(Boolean).join(' • ')}
        </div>
      </div>
      <div style="text-align: right;">
        <span class="badge badge-${tier.toLowerCase()}">${tier}-Tier</span>
        <div class="score">${scoreCard.totalScore.toFixed(0)}</div>
        <div style="font-size: 0.75rem; color: #6b7280;">${scoreCard.confidence} Confidence</div>
      </div>
    </div>

    <div class="section">
      <div class="section-title">Why This Company</div>
      <ul>
        ${scoreCard.rationaleBullets.map(b => `<li>${escapeHTML(b)}</li>`).join('\n')}
      </ul>
    </div>

    ${scoreCard.proofPoints.length > 0 ? `
    <div class="section">
      <div class="section-title">Evidence / Proof Points</div>
      <ul>
        ${scoreCard.proofPoints.map(p => `<li>${escapeHTML(p)}</li>`).join('\n')}
      </ul>
    </div>
    ` : ''}

    ${scoreCard.flags.length > 0 ? `
    <div class="section">
      <div class="section-title">Considerations</div>
      <ul>
        ${scoreCard.flags.map(f => `<li>${escapeHTML(f)}</li>`).join('\n')}
      </ul>
    </div>
    ` : ''}

    ${scoreCard.nextStepSuggestion ? `
    <div class="next-step">
      <span class="next-step-label">Recommended Next Step:</span> ${escapeHTML(scoreCard.nextStepSuggestion)}
    </div>
    ` : ''}
  </div>`
}

function escapeHTML(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;')
}
