import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { CandidateUpdateSchema } from '@/lib/validation'
import { stringifyJsonField, parseJsonField } from '@/lib/utils'

interface RouteParams {
  params: Promise<{ candidateId: string }>
}

// GET /api/candidates/[candidateId] - Get candidate with score card
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await requireAuth()
    const { candidateId } = await params

    const candidate = await db.candidate.findFirst({
      where: { id: candidateId },
      include: {
        project: true,
        scoreCard: true,
        outreachDraft: true,
        outcomeEvents: {
          orderBy: { occurredAt: 'desc' },
        },
      },
    })

    if (!candidate || candidate.project.userId !== session.userId) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 })
    }

    const formattedCandidate = {
      ...candidate,
      evidenceUrls: parseJsonField<string[]>(candidate.evidenceUrls, []),
      scoreCard: candidate.scoreCard ? {
        ...candidate.scoreCard,
        rationaleBullets: parseJsonField<string[]>(candidate.scoreCard.rationaleBullets, []),
        proofPoints: parseJsonField<string[]>(candidate.scoreCard.proofPoints, []),
        flags: parseJsonField<string[]>(candidate.scoreCard.flags, []),
        disqualifyReasons: parseJsonField<string[]>(candidate.scoreCard.disqualifyReasons, []),
      } : null,
      outreachDraft: candidate.outreachDraft ? {
        ...candidate.outreachDraft,
        placeholders: parseJsonField<Array<{ marker: string; description: string; required: boolean }>>(
          candidate.outreachDraft.placeholders, []
        ),
      } : null,
    }

    return NextResponse.json({ candidate: formattedCandidate })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error fetching candidate:', error)
    return NextResponse.json({ error: 'Failed to fetch candidate' }, { status: 500 })
  }
}

// PATCH /api/candidates/[candidateId] - Update candidate
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await requireAuth()
    const { candidateId } = await params
    const body = await request.json()

    // Check ownership
    const existing = await db.candidate.findFirst({
      where: { id: candidateId },
      include: { project: true },
    })

    if (!existing || existing.project.userId !== session.userId) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 })
    }

    const validation = CandidateUpdateSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const data = validation.data
    const updateData: Record<string, unknown> = {}

    if (data.name !== undefined) updateData.name = data.name
    if (data.website !== undefined) updateData.website = data.website || null
    if (data.description !== undefined) updateData.description = data.description || null
    if (data.location !== undefined) updateData.location = data.location || null
    if (data.roughSize !== undefined) updateData.roughSize = data.roughSize || null
    if (data.provenance !== undefined) updateData.provenance = data.provenance
    if (data.sourceNotes !== undefined) updateData.sourceNotes = data.sourceNotes || null
    if (data.evidenceUrls !== undefined) {
      updateData.evidenceUrls = data.evidenceUrls ? stringifyJsonField(data.evidenceUrls) : null
    }
    if (data.isMisfit !== undefined) updateData.isMisfit = data.isMisfit
    if (data.misfitReason !== undefined) updateData.misfitReason = data.misfitReason || null
    if (data.status !== undefined) updateData.status = data.status

    const candidate = await db.candidate.update({
      where: { id: candidateId },
      data: updateData,
    })

    return NextResponse.json({ candidate })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error updating candidate:', error)
    return NextResponse.json({ error: 'Failed to update candidate' }, { status: 500 })
  }
}

// DELETE /api/candidates/[candidateId] - Delete candidate
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await requireAuth()
    const { candidateId } = await params

    // Check ownership
    const existing = await db.candidate.findFirst({
      where: { id: candidateId },
      include: { project: true },
    })

    if (!existing || existing.project.userId !== session.userId) {
      return NextResponse.json({ error: 'Candidate not found' }, { status: 404 })
    }

    await db.candidate.delete({
      where: { id: candidateId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error deleting candidate:', error)
    return NextResponse.json({ error: 'Failed to delete candidate' }, { status: 500 })
  }
}
