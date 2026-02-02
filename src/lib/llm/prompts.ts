export interface ProjectIntake {
  brandName: string
  brandCategory: string
  productTypes: string[]
  priceRangeTier?: string
  priceRangeMin?: number
  priceRangeMax?: number
  distributionPref: string
  geography: string[]
  keywords?: string[]
  constraints?: string
  excludeList?: string[]
}

export interface CandidateInfo {
  name: string
  website?: string
  description?: string
  location?: string
  roughSize?: string
  evidenceSummary?: string
}

const SYSTEM_PROMPT = `You are an expert licensing industry analyst with deep knowledge of manufacturers, brand licensing, and consumer products. You provide accurate, specific, and actionable intelligence for licensing professionals.

Your responses must be:
1. Based on real companies and factual information
2. Specific with concrete details, not generic statements
3. Focused on licensing potential and category expertise
4. Aware of distribution channel alignment
5. Honest about limitations when evidence is lacking

You must always respond with valid JSON matching the requested schema.`

export const PROMPTS = {
  generateCandidates: (project: ProjectIntake) => {
    const excludeSection = project.excludeList?.length
      ? `\n\nDO NOT include these companies (exclude list):\n${project.excludeList.map(c => `- ${c}`).join('\n')}`
      : ''

    const priceRange = project.priceRangeTier
      ? project.priceRangeTier
      : project.priceRangeMin && project.priceRangeMax
        ? `$${(project.priceRangeMin / 100).toFixed(0)}-$${(project.priceRangeMax / 100).toFixed(0)}`
        : 'Not specified'

    return {
      system: SYSTEM_PROMPT,
      user: `Generate a list of potential licensee/manufacturer partners for the following brand licensing opportunity:

BRAND REQUIREMENTS:
- Brand Name: ${project.brandName}
- Category: ${project.brandCategory}
- Product Types Sought: ${project.productTypes.join(', ')}
- Price Range: ${priceRange}
- Distribution Preference: ${project.distributionPref}
- Target Geography: ${project.geography.join(', ')}
${project.keywords?.length ? `- Keywords/Positioning: ${project.keywords.join(', ')}` : ''}
${project.constraints ? `- Constraints: ${project.constraints}` : ''}
${excludeSection}

REQUIREMENTS FOR CANDIDATES:
1. Generate 12-15 real, existing companies that would be strong potential licensing partners
2. Focus on companies with:
   - Active licensing programs OR demonstrated manufacturing capability in relevant categories
   - Distribution channels aligned with the brand's preference
   - Quality standards matching the brand's positioning
3. Include a MIX of:
   - 2-3 well-known companies in the space (but not industry giants everyone knows)
   - 5-7 mid-market companies with strong category expertise
   - 3-5 emerging or less obvious companies that show promise
4. Prioritize companies NOT typically seen at major licensing trade shows
5. For each candidate, note WHY they might be a good fit (specific evidence)

Respond with JSON matching this structure:
{
  "candidates": [
    {
      "name": "Company Name",
      "website": "https://example.com" (or null),
      "description": "Brief description of the company and what they do",
      "location": "City, State/Country",
      "roughSize": "Small" | "Mid-size" | "Large" | "Enterprise" (or null),
      "relevanceNotes": "Specific reason why this company is a good fit for this opportunity"
    }
  ],
  "searchStrategy": "Brief explanation of how you identified these candidates"
}`
    }
  },

  scoreCandidate: (project: ProjectIntake, candidate: CandidateInfo) => {
    const priceRange = project.priceRangeTier
      ? project.priceRangeTier
      : project.priceRangeMin && project.priceRangeMax
        ? `$${(project.priceRangeMin / 100).toFixed(0)}-$${(project.priceRangeMax / 100).toFixed(0)}`
        : 'Not specified'

    return {
      system: SYSTEM_PROMPT,
      user: `Score this potential licensee partner against the brand requirements.

BRAND REQUIREMENTS:
- Brand: ${project.brandName}
- Category: ${project.brandCategory}
- Products Sought: ${project.productTypes.join(', ')}
- Price Tier: ${priceRange}
- Distribution: ${project.distributionPref}
- Geography: ${project.geography.join(', ')}
${project.keywords?.length ? `- Brand Keywords: ${project.keywords.join(', ')}` : ''}
${project.constraints ? `- Constraints: ${project.constraints}` : ''}

CANDIDATE TO EVALUATE:
- Company: ${candidate.name}
${candidate.website ? `- Website: ${candidate.website}` : ''}
${candidate.description ? `- Description: ${candidate.description}` : ''}
${candidate.location ? `- Location: ${candidate.location}` : ''}
${candidate.roughSize ? `- Size: ${candidate.roughSize}` : ''}
${candidate.evidenceSummary ? `\nRESEARCH EVIDENCE:\n${candidate.evidenceSummary}` : ''}

SCORING CRITERIA (0-100 for each):
1. Category Fit (30% weight): How well do their products/expertise match the brand's needs?
2. Distribution Alignment (30% weight): Do their sales channels match the brand's preference?
3. Licensing Activity (20% weight): Evidence of active/recent licensing deals or programs?
4. Scale Appropriateness (5% weight): Is their size right for this brand?
5. Quality/Reputation (5% weight): Known for quality? Any reputation concerns?
6. Geographic Coverage (5% weight): Can they serve the target markets?
7. Recent Momentum (2.5% weight): Are they growing, stable, or declining?
8. Manufacturing Capability (2.5% weight): Can they produce the required product types?

DISQUALIFICATION TRIGGERS (mark disqualified=true if ANY apply):
- Distribution completely mismatched (e.g., mass-only retailer for premium boutique brand)
- Category expertise entirely wrong (e.g., food company for apparel)
- Company appears dormant/dead (no activity 24+ months, website down)
- Known major quality issues, recalls, or scandals
- Scale extremely mismatched (tiny startup for major global brand, or vice versa)

Respond with JSON:
{
  "categoryFitScore": 0-100,
  "distributionAlignScore": 0-100,
  "licensingActivityScore": 0-100,
  "scaleAppropriatenessScore": 0-100,
  "qualityReputationScore": 0-100,
  "geographicCoverageScore": 0-100,
  "recentMomentumScore": 0-100,
  "manufacturingCapScore": 0-100,
  "confidence": "High" | "Medium" | "Low",
  "rationaleBullets": ["3-5 specific bullets explaining the score"],
  "proofPoints": ["Evidence-based points if you have specific knowledge"] (or null),
  "flags": ["Any concerns or considerations"] (or null),
  "nextStepSuggestion": "Recommended approach for outreach",
  "disqualified": true/false,
  "disqualifyReasons": ["Reasons if disqualified"] (or null)
}`
    }
  },

  draftOutreach: (project: ProjectIntake, candidate: CandidateInfo, scoreRationale: string[], tone: string) => {
    const toneDescription = tone === 'warm_professional'
      ? 'Warm and professional - friendly but businesslike, showing genuine interest'
      : tone === 'formal'
        ? 'Formal and traditional business correspondence'
        : 'Casual and approachable, startup-friendly tone'

    return {
      system: SYSTEM_PROMPT,
      user: `Write an initial outreach email for a licensing opportunity.

BRAND: ${project.brandName} (${project.brandCategory})
RECIPIENT COMPANY: ${candidate.name}
${candidate.description ? `About them: ${candidate.description}` : ''}

WHY THEY WERE SELECTED (use these points):
${scoreRationale.map(r => `- ${r}`).join('\n')}

PRODUCTS BEING LICENSED: ${project.productTypes.join(', ')}
TARGET PRICE: ${project.priceRangeTier || 'Premium'}
TARGET CHANNELS: ${project.distributionPref}

TONE: ${toneDescription}

REQUIREMENTS:
1. Keep the email concise (150-250 words body)
2. Open with something specific about WHY this company caught attention
3. Briefly introduce the licensing opportunity
4. Include 1-2 specific reasons why this partnership makes sense
5. End with a clear, low-pressure call to action (exploratory call)
6. Use [PLACEHOLDER_NAME] format for any information you don't have:
   - [YOUR_NAME] - sender's name
   - [YOUR_TITLE] - sender's title
   - [CONTACT_NAME] - recipient's name if unknown
   - [SPECIFIC_PRODUCT] - if specific product detail needed
7. DO NOT include personal contact details like phone numbers or personal emails
8. Avoid spammy phrases: "game-changing", "synergy", "circle back", "touch base"

Respond with JSON:
{
  "subject": "Email subject line (compelling but professional)",
  "body": "Full email body with placeholders",
  "placeholders": [
    {"marker": "[PLACEHOLDER]", "description": "What this placeholder needs", "required": true/false}
  ]
}`
    }
  },

  summarizeEvidence: (candidateName: string, urlContent: string) => {
    return {
      system: SYSTEM_PROMPT,
      user: `Summarize the following web content for licensing relevance assessment.

COMPANY: ${candidateName}

CONTENT FROM URL:
${urlContent.slice(0, 8000)}

Extract and summarize:
1. Any evidence of licensing activity or partnerships
2. Product categories and capabilities
3. Distribution channels mentioned
4. Company size/scale indicators
5. Recent news or developments
6. Any quality or reputation signals

Respond with JSON:
{
  "summary": "2-3 sentence overview of what this content tells us",
  "relevantFacts": ["Specific facts relevant to licensing assessment"],
  "licensingIndicators": ["Any direct evidence of licensing activity"] (or null),
  "concerns": ["Any red flags or concerns noted"] (or null)
}`
    }
  },
}
