import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { CandidateCreateSchema } from '@/lib/validation'
import { stringifyJsonField, parseJsonField } from '@/lib/utils'

interface RouteParams {
  params: Promise<{ projectId: string }>
}

// GET /api/projects/[projectId]/candidates - List candidates for project
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await requireAuth()
    const { projectId } = await params

    // Check ownership
    const project = await db.project.findFirst({
      where: { id: projectId, userId: session.userId },
    })

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    const candidates = await db.candidate.findMany({
      where: { projectId },
      include: {
        scoreCard: true,
        outreachDraft: true,
      },
      orderBy: [
        { status: 'asc' },
        { createdAt: 'desc' },
      ],
    })

    const formattedCandidates = candidates.map(c => ({
      ...c,
      evidenceUrls: parseJsonField<string[]>(c.evidenceUrls, []),
      scoreCard: c.scoreCard ? {
        ...c.scoreCard,
        rationaleBullets: parseJsonField<string[]>(c.scoreCard.rationaleBullets, []),
        proofPoints: parseJsonField<string[]>(c.scoreCard.proofPoints, []),
        flags: parseJsonField<string[]>(c.scoreCard.flags, []),
        disqualifyReasons: parseJsonField<string[]>(c.scoreCard.disqualifyReasons, []),
      } : null,
    }))

    return NextResponse.json({ candidates: formattedCandidates })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error fetching candidates:', error)
    return NextResponse.json({ error: 'Failed to fetch candidates' }, { status: 500 })
  }
}

// POST /api/projects/[projectId]/candidates - Add candidate (manual)
export async function POST(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await requireAuth()
    const { projectId } = await params
    const body = await request.json()

    // Check ownership
    const project = await db.project.findFirst({
      where: { id: projectId, userId: session.userId },
    })

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    const validation = CandidateCreateSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const data = validation.data

    // Check for duplicate name
    const existing = await db.candidate.findFirst({
      where: { projectId, name: data.name },
    })

    if (existing) {
      return NextResponse.json(
        { error: 'A candidate with this name already exists in this project' },
        { status: 400 }
      )
    }

    const candidate = await db.candidate.create({
      data: {
        projectId,
        name: data.name,
        website: data.website || null,
        description: data.description || null,
        location: data.location || null,
        roughSize: data.roughSize || null,
        provenance: data.provenance || 'manual',
        sourceNotes: data.sourceNotes || null,
        evidenceUrls: data.evidenceUrls ? stringifyJsonField(data.evidenceUrls) : null,
      },
    })

    return NextResponse.json({ candidate }, { status: 201 })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error creating candidate:', error)
    return NextResponse.json({ error: 'Failed to create candidate' }, { status: 500 })
  }
}
