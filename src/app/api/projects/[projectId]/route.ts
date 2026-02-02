import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { ProjectUpdateSchema } from '@/lib/validation'
import { stringifyJsonField, parseJsonField } from '@/lib/utils'

interface RouteParams {
  params: Promise<{ projectId: string }>
}

// GET /api/projects/[projectId] - Get single project with candidates
export async function GET(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await requireAuth()
    const { projectId } = await params

    const project = await db.project.findFirst({
      where: {
        id: projectId,
        userId: session.userId,
      },
      include: {
        candidates: {
          include: {
            scoreCard: true,
            outreachDraft: true,
          },
          orderBy: [
            { status: 'asc' },
            { createdAt: 'desc' },
          ],
        },
      },
    })

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    // Parse JSON fields
    const formattedProject = {
      ...project,
      productTypes: parseJsonField<string[]>(project.productTypes, []),
      geography: parseJsonField<string[]>(project.geography, []),
      keywords: parseJsonField<string[]>(project.keywords, []),
      excludeList: parseJsonField<string[]>(project.excludeList, []),
      candidates: project.candidates.map(c => ({
        ...c,
        evidenceUrls: parseJsonField<string[]>(c.evidenceUrls, []),
        scoreCard: c.scoreCard ? {
          ...c.scoreCard,
          rationaleBullets: parseJsonField<string[]>(c.scoreCard.rationaleBullets, []),
          proofPoints: parseJsonField<string[]>(c.scoreCard.proofPoints, []),
          flags: parseJsonField<string[]>(c.scoreCard.flags, []),
          disqualifyReasons: parseJsonField<string[]>(c.scoreCard.disqualifyReasons, []),
          weightsSnapshot: parseJsonField<Record<string, number>>(c.scoreCard.weightsSnapshot, {}),
        } : null,
        outreachDraft: c.outreachDraft ? {
          ...c.outreachDraft,
          placeholders: parseJsonField<Array<{ marker: string; description: string; required: boolean }>>(
            c.outreachDraft.placeholders, []
          ),
        } : null,
      })),
    }

    return NextResponse.json({ project: formattedProject })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error fetching project:', error)
    return NextResponse.json({ error: 'Failed to fetch project' }, { status: 500 })
  }
}

// PATCH /api/projects/[projectId] - Update project
export async function PATCH(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await requireAuth()
    const { projectId } = await params
    const body = await request.json()

    // Check ownership
    const existing = await db.project.findFirst({
      where: { id: projectId, userId: session.userId },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    const validation = ProjectUpdateSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const data = validation.data

    const updateData: Record<string, unknown> = {}

    if (data.name !== undefined) updateData.name = data.name
    if (data.brandName !== undefined) updateData.brandName = data.brandName
    if (data.brandCategory !== undefined) updateData.brandCategory = data.brandCategory
    if (data.productTypes !== undefined) updateData.productTypes = stringifyJsonField(data.productTypes)
    if (data.priceRangeMin !== undefined) updateData.priceRangeMin = data.priceRangeMin
    if (data.priceRangeMax !== undefined) updateData.priceRangeMax = data.priceRangeMax
    if (data.priceRangeTier !== undefined) updateData.priceRangeTier = data.priceRangeTier
    if (data.distributionPref !== undefined) updateData.distributionPref = data.distributionPref
    if (data.geography !== undefined) updateData.geography = stringifyJsonField(data.geography)
    if (data.keywords !== undefined) updateData.keywords = data.keywords ? stringifyJsonField(data.keywords) : null
    if (data.constraints !== undefined) updateData.constraints = data.constraints
    if (data.excludeList !== undefined) updateData.excludeList = data.excludeList ? stringifyJsonField(data.excludeList) : null
    if (data.status !== undefined) updateData.status = data.status
    if (data.feedbackRating !== undefined) updateData.feedbackRating = data.feedbackRating
    if (data.feedbackNotes !== undefined) updateData.feedbackNotes = data.feedbackNotes

    const project = await db.project.update({
      where: { id: projectId },
      data: updateData,
    })

    return NextResponse.json({ project })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error updating project:', error)
    return NextResponse.json({ error: 'Failed to update project' }, { status: 500 })
  }
}

// DELETE /api/projects/[projectId] - Delete project
export async function DELETE(request: NextRequest, { params }: RouteParams) {
  try {
    const session = await requireAuth()
    const { projectId } = await params

    // Check ownership
    const existing = await db.project.findFirst({
      where: { id: projectId, userId: session.userId },
    })

    if (!existing) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 })
    }

    await db.project.delete({
      where: { id: projectId },
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error deleting project:', error)
    return NextResponse.json({ error: 'Failed to delete project' }, { status: 500 })
  }
}
