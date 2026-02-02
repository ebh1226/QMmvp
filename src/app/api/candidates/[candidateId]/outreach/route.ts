import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { generateStructured } from '@/lib/llm/client'
import { PROMPTS, type ProjectIntake, type CandidateInfo } from '@/lib/llm/prompts'
import { OutreachDraftSchema } from '@/lib/llm/schemas'
import { parseJsonField, stringifyJsonField } from '@/lib/utils'

interface RouteParams {
  params: Promise<{ candidateId: string }>
}

// GET /api/candidates/[candidateId]/outreach - Get outreach draft
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await requireAuth()
    const { candidateId } = await params

    const candidate = await db.candidate.findFirst({
      where: { id: candidateId },
      include: {
        project: true,
        outreachDraft: true,
      },
    })

    if (!candidate || candidate.project.userId !== session.userId) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 })
    }

    if (!candidate.outreachDraft) {
      return NextResponse.json({ error: 'No outreach draft exists' }, { status: 404 })
    }

    const formatted = {
      ...candidate.outreachDraft,
      placeholders: parseJsonField<Array<{ marker: string; description: string; required: boolean }>>(
        candidate.outreachDraft.placeholders, []
      ),
    }

    return NextResponse.json({ outreachDraft: formatted })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error fetching outreach draft:', error)
    return NextResponse.json({ error: 'Failed to fetch outreach draft' }, { status: 500 })
  }
}

// POST /api/candidates/[candidateId]/outreach - Generate/regenerate outreach
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await requireAuth()
    const { candidateId } = await params
    const body = await request.json()
    const tone = body.tone || 'warm_professional'

    const candidate = await db.candidate.findFirst({
      where: { id: candidateId },
      include: {
        project: true,
        scoreCard: true,
      },
    })

    if (!candidate || candidate.project.userId !== session.userId) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 })
    }

    if (!candidate.scoreCard) {
      return NextResponse.json({ error: 'Candidate must be scored first' }, { status: 400 })
    }

    // Prepare project intake
    const project = candidate.project
    const projectIntake: ProjectIntake = {
      brandName: project.brandName,
      brandCategory: project.brandCategory,
      productTypes: parseJsonField<string[]>(project.productTypes, []),
      priceRangeTier: project.priceRangeTier || undefined,
      distributionPref: project.distributionPref,
      geography: parseJsonField<string[]>(project.geography, []),
    }

    const candidateInfo: CandidateInfo = {
      name: candidate.name,
      website: candidate.website || undefined,
      description: candidate.description || undefined,
    }

    const rationaleBullets = parseJsonField<string[]>(candidate.scoreCard.rationaleBullets, [])

    // Generate outreach via LLM
    const prompt = PROMPTS.draftOutreach(projectIntake, candidateInfo, rationaleBullets, tone)
    const result = await generateStructured(
      'draft_outreach',
      prompt.system,
      prompt.user,
      OutreachDraftSchema,
      { temperature: 0.7 },
      project.id
    )

    // Upsert outreach draft
    const outreachDraft = await db.outreachDraft.upsert({
      where: { candidateId },
      create: {
        candidateId,
        subject: result.data.subject,
        body: result.data.body,
        tonePreset: tone,
        placeholders: result.data.placeholders
          ? stringifyJsonField(result.data.placeholders)
          : null,
      },
      update: {
        subject: result.data.subject,
        body: result.data.body,
        tonePreset: tone,
        placeholders: result.data.placeholders
          ? stringifyJsonField(result.data.placeholders)
          : null,
        status: 'draft',
      },
    })

    return NextResponse.json({
      success: true,
      outreachDraft: {
        ...outreachDraft,
        placeholders: parseJsonField(outreachDraft.placeholders, []),
      },
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error generating outreach:', error)
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to generate outreach' },
      { status: 500 }
    )
  }
}
