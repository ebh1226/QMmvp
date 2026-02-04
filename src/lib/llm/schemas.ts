import { z } from 'zod'

// Schema for candidate generation
export const GeneratedCandidateSchema = z.object({
  name: z.string().min(1),
  website: z.string().url().optional().nullable(),
  description: z.string().max(500),
  location: z.string().max(100).optional().nullable(),
  roughSize: z.enum(['Startup', 'Small', 'Mid-size', 'Large', 'Enterprise']).optional().nullable(),
  relevanceNotes: z.string().max(600),
})

export const GenerateCandidatesResponseSchema = z.object({
  candidates: z.array(GeneratedCandidateSchema).min(5).max(20),
  searchStrategy: z.string().max(600),
})

export type GeneratedCandidate = z.infer<typeof GeneratedCandidateSchema>
export type GenerateCandidatesResponse = z.infer<typeof GenerateCandidatesResponseSchema>

// Schema for scoring
export const CandidateScoreSchema = z.object({
  categoryFitScore: z.number().int().min(0).max(100),
  distributionAlignScore: z.number().int().min(0).max(100),
  licensingActivityScore: z.number().int().min(0).max(100),
  scaleAppropriatenessScore: z.number().int().min(0).max(100),
  qualityReputationScore: z.number().int().min(0).max(100),
  geographicCoverageScore: z.number().int().min(0).max(100),
  recentMomentumScore: z.number().int().min(0).max(100),
  manufacturingCapScore: z.number().int().min(0).max(100),
  confidence: z.enum(['High', 'Medium', 'Low']),
  rationaleBullets: z.array(z.string().max(300)).min(2).max(5),
  proofPoints: z.array(z.string().max(300)).optional().nullable(),
  flags: z.array(z.string().max(300)).optional().nullable(),
  nextStepSuggestion: z.string().max(400).optional().nullable(),
  disqualified: z.boolean(),
  disqualifyReasons: z.array(z.string()).optional().nullable(),
})

export type CandidateScore = z.infer<typeof CandidateScoreSchema>

// Schema for outreach draft
export const OutreachDraftSchema = z.object({
  subject: z.string().min(10).max(100),
  body: z.string().min(100).max(2500),
  placeholders: z.array(z.object({
    marker: z.string(),
    description: z.string(),
    required: z.boolean(),
  })).optional().nullable(),
})

export type OutreachDraftResponse = z.infer<typeof OutreachDraftSchema>

// Schema for evidence summary
export const EvidenceSummarySchema = z.object({
  summary: z.string().max(600),
  relevantFacts: z.array(z.string().max(250)).max(5),
  licensingIndicators: z.array(z.string()).optional().nullable(),
  concerns: z.array(z.string()).optional().nullable(),
})

export type EvidenceSummary = z.infer<typeof EvidenceSummarySchema>
