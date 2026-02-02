import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { generateStructured } from '@/lib/llm/client'
import { PROMPTS, type ProjectIntake, type CandidateInfo } from '@/lib/llm/prompts'
import { CandidateScoreSchema } from '@/lib/llm/schemas'
import { processScoreCard } from '@/lib/scoring/calculator'
import { parseJsonField, stringifyJsonField } from '@/lib/utils'

// POST /api/scoring/batch - Score all pending candidates in project
export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth()
    const { projectId } = await request.json()

    if (!projectId) {
      return NextResponse.json({ error: 'Project ID is required' }, { status: 400 })
    }

    // Get project and check ownership
    const project = await db.project.findFirst({
      where: { id: projectId, userId: session.userId },
      include: {
        candidates: {
          where: {
            status: 'pending',
            scoreCard: null,
          },
        },
      },
    })

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    if (project.candidates.length === 0) {
      return NextResponse.json({
        success: true,
        message: 'No candidates to score',
        scored: 0,
      })
    }

    // Update project status
    await db.project.update({
      where: { id: projectId },
      data: { status: 'scoring' },
    })

    // Prepare project intake
    const keywords = project.keywords ? parseJsonField<string[]>(project.keywords, []) : undefined

    const projectIntake: ProjectIntake = {
      brandName: project.brandName,
      brandCategory: project.brandCategory,
      productTypes: parseJsonField<string[]>(project.productTypes, []),
      priceRangeTier: project.priceRangeTier || undefined,
      priceRangeMin: project.priceRangeMin || undefined,
      priceRangeMax: project.priceRangeMax || undefined,
      distributionPref: project.distributionPref,
      geography: parseJsonField<string[]>(project.geography, []),
      keywords: keywords?.length ? keywords : undefined,
      constraints: project.constraints || undefined,
    }

    // Score each candidate
    const results: Array<{ candidateId: string; success: boolean; error?: string }> = []

    for (const candidate of project.candidates) {
      try {
        const candidateInfo: CandidateInfo = {
          name: candidate.name,
          website: candidate.website || undefined,
          description: candidate.description || undefined,
          location: candidate.location || undefined,
          roughSize: candidate.roughSize || undefined,
          evidenceSummary: candidate.evidenceSummary || undefined,
        }

        const prompt = PROMPTS.scoreCandidate(projectIntake, candidateInfo)
        const result = await generateStructured(
          'score_candidate',
          prompt.system,
          prompt.user,
          CandidateScoreSchema,
          { temperature: 0.3 },
          projectId
        )

        const llmScore = result.data
        const tierResult = processScoreCard(llmScore)

        // Create score card
        await db.scoreCard.create({
          data: {
            candidateId: candidate.id,
            categoryFitScore: llmScore.categoryFitScore,
            distributionAlignScore: llmScore.distributionAlignScore,
            licensingActivityScore: llmScore.licensingActivityScore,
            scaleAppropriatenessScore: llmScore.scaleAppropriatenessScore,
            qualityReputationScore: llmScore.qualityReputationScore,
            geographicCoverageScore: llmScore.geographicCoverageScore,
            recentMomentumScore: llmScore.recentMomentumScore,
            manufacturingCapScore: llmScore.manufacturingCapScore,
            weightsSnapshot: tierResult.weightsSnapshot,
            totalScore: tierResult.totalScore,
            tier: tierResult.tier,
            confidence: llmScore.confidence,
            rationaleBullets: stringifyJsonField(llmScore.rationaleBullets),
            proofPoints: llmScore.proofPoints ? stringifyJsonField(llmScore.proofPoints) : null,
            flags: llmScore.flags ? stringifyJsonField(llmScore.flags) : null,
            nextStepSuggestion: llmScore.nextStepSuggestion || null,
            disqualified: llmScore.disqualified,
            disqualifyReasons: llmScore.disqualifyReasons
              ? stringifyJsonField(llmScore.disqualifyReasons)
              : null,
          },
        })

        // Update candidate status
        await db.candidate.update({
          where: { id: candidate.id },
          data: {
            status: llmScore.disqualified ? 'disqualified' : 'scored',
          },
        })

        results.push({ candidateId: candidate.id, success: true })
      } catch (error) {
        console.error(`Error scoring candidate ${candidate.id}:`, error)
        results.push({
          candidateId: candidate.id,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error',
        })
      }
    }

    // Update project status
    await db.project.update({
      where: { id: projectId },
      data: { status: 'scored' },
    })

    const successful = results.filter(r => r.success).length
    const failed = results.filter(r => !r.success).length

    return NextResponse.json({
      success: true,
      scored: successful,
      failed,
      results,
    })
  } catch (error) {
    console.error('Error in batch scoring:', error)

    // Try to reset project status
    try {
      const { projectId } = await request.json().catch(() => ({}))
      if (projectId) {
        await db.project.update({
          where: { id: projectId },
          data: { status: 'intake_complete' },
        })
      }
    } catch {
      // Ignore
    }

    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to score candidates' },
      { status: 500 }
    )
  }
}
