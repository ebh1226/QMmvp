import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { generateHTMLReport } from '@/lib/export/html-report'
import { parseJsonField } from '@/lib/utils'
import { applyTierCaps } from '@/lib/scoring/calculator'

// GET /api/export/report?projectId=xxx - Get printable HTML report
export async function GET(request: NextRequest) {
  try {
    const session = await requireAuth()
    const { searchParams } = new URL(request.url)
    const projectId = searchParams.get('projectId')

    if (!projectId) {
      return NextResponse.json({ error: 'Project ID is required' }, { status: 400 })
    }

    const project = await db.project.findFirst({
      where: { id: projectId, userId: session.userId },
      include: {
        candidates: {
          where: {
            scoreCard: { isNot: null },
          },
          include: {
            scoreCard: true,
          },
        },
      },
    })

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    // Format candidates
    const scoredCandidates = project.candidates
      .filter(c => c.scoreCard !== null)
      .map(c => ({
        id: c.id,
        name: c.name,
        website: c.website,
        location: c.location,
        roughSize: c.roughSize,
        tier: c.scoreCard!.tier as 'A' | 'B' | 'C' | 'DISQUALIFIED',
        totalScore: c.scoreCard!.totalScore,
        scoreCard: {
          totalScore: c.scoreCard!.totalScore,
          tier: c.scoreCard!.tier,
          confidence: c.scoreCard!.confidence,
          rationaleBullets: parseJsonField<string[]>(c.scoreCard!.rationaleBullets, []),
          proofPoints: parseJsonField<string[]>(c.scoreCard!.proofPoints, []),
          flags: parseJsonField<string[]>(c.scoreCard!.flags, []),
          nextStepSuggestion: c.scoreCard!.nextStepSuggestion,
        },
      }))

    // Apply tier caps
    const tiered = applyTierCaps(scoredCandidates)

    // Generate HTML
    const projectForReport = {
      name: project.name,
      brandName: project.brandName,
      brandCategory: project.brandCategory,
      productTypes: parseJsonField<string[]>(project.productTypes, []),
      priceRangeTier: project.priceRangeTier,
      distributionPref: project.distributionPref,
      geography: parseJsonField<string[]>(project.geography, []),
    }

    const html = generateHTMLReport(projectForReport, tiered.aTier, tiered.bTier)

    return new NextResponse(html, {
      headers: {
        'Content-Type': 'text/html',
      },
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error generating report:', error)
    return NextResponse.json({ error: 'Failed to generate report' }, { status: 500 })
  }
}
