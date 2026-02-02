import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { generateStructured } from '@/lib/llm/client'
import { PROMPTS, type ProjectIntake } from '@/lib/llm/prompts'
import { GenerateCandidatesResponseSchema } from '@/lib/llm/schemas'
import { parseJsonField, stringifyJsonField } from '@/lib/utils'

// POST /api/generate - Generate candidates via LLM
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
    })

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    // Update project status
    await db.project.update({
      where: { id: projectId },
      data: { status: 'generating' },
    })

    // Prepare project intake
    const keywords = project.keywords ? parseJsonField<string[]>(project.keywords, []) : undefined
    const excludeList = project.excludeList ? parseJsonField<string[]>(project.excludeList, []) : undefined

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
      excludeList: excludeList?.length ? excludeList : undefined,
    }

    // Generate candidates via LLM
    const prompt = PROMPTS.generateCandidates(projectIntake)
    const result = await generateStructured(
      'generate_candidates',
      prompt.system,
      prompt.user,
      GenerateCandidatesResponseSchema,
      { temperature: 0.8 },
      projectId
    )

    // Get exclude list for filtering
    const excludeSet = new Set(
      (projectIntake.excludeList || []).map(name => name.toLowerCase().trim())
    )

    // Filter out excluded companies and existing candidates
    const existingNames = await db.candidate.findMany({
      where: { projectId },
      select: { name: true },
    })
    const existingSet = new Set(existingNames.map(c => c.name.toLowerCase()))

    const filteredCandidates = result.data.candidates.filter(c => {
      const nameLower = c.name.toLowerCase().trim()
      return !excludeSet.has(nameLower) && !existingSet.has(nameLower)
    })

    // Create candidates in database
    const created = await Promise.all(
      filteredCandidates.map(async (candidate) => {
        try {
          return await db.candidate.create({
            data: {
              projectId,
              name: candidate.name,
              website: candidate.website || null,
              description: candidate.description || null,
              location: candidate.location || null,
              roughSize: candidate.roughSize || null,
              provenance: 'generated',
              sourceNotes: candidate.relevanceNotes || null,
            },
          })
        } catch {
          // Skip duplicates
          return null
        }
      })
    )

    const successfullyCreated = created.filter(Boolean)

    // Update project status
    await db.project.update({
      where: { id: projectId },
      data: { status: 'intake_complete' },
    })

    return NextResponse.json({
      success: true,
      candidatesGenerated: result.data.candidates.length,
      candidatesCreated: successfullyCreated.length,
      candidatesFiltered: result.data.candidates.length - filteredCandidates.length,
      searchStrategy: result.data.searchStrategy,
      tokens: result.tokens,
    })
  } catch (error) {
    console.error('Error generating candidates:', error)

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
      { error: error instanceof Error ? error.message : 'Failed to generate candidates' },
      { status: 500 }
    )
  }
}
