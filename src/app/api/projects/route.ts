import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { ProjectCreateSchema } from '@/lib/validation'
import { stringifyJsonField } from '@/lib/utils'

// GET /api/projects - List all projects for user
export async function GET() {
  try {
    const session = await requireAuth()

    const projects = await db.project.findMany({
      where: { userId: session.userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: {
          select: { candidates: true },
        },
      },
    })

    return NextResponse.json({ projects })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error fetching projects:', error)
    return NextResponse.json({ error: 'Failed to fetch projects' }, { status: 500 })
  }
}

// POST /api/projects - Create new project
export async function POST(request: NextRequest) {
  try {
    const session = await requireAuth()
    const body = await request.json()

    const validation = ProjectCreateSchema.safeParse(body)
    if (!validation.success) {
      return NextResponse.json(
        { error: 'Validation failed', details: validation.error.flatten() },
        { status: 400 }
      )
    }

    const data = validation.data

    const project = await db.project.create({
      data: {
        userId: session.userId,
        name: data.name,
        brandName: data.brandName,
        brandCategory: data.brandCategory,
        productTypes: stringifyJsonField(data.productTypes),
        priceRangeMin: data.priceRangeMin,
        priceRangeMax: data.priceRangeMax,
        priceRangeTier: data.priceRangeTier,
        distributionPref: data.distributionPref,
        geography: stringifyJsonField(data.geography),
        keywords: data.keywords ? stringifyJsonField(data.keywords) : null,
        constraints: data.constraints,
        excludeList: data.excludeList ? stringifyJsonField(data.excludeList) : null,
        status: 'intake_complete',
      },
    })

    return NextResponse.json({ project }, { status: 201 })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error creating project:', error)
    return NextResponse.json({ error: 'Failed to create project' }, { status: 500 })
  }
}
