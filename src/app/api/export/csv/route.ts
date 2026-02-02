import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { requireAuth } from '@/lib/auth'
import { generateCSV } from '@/lib/export/csv'
import { parseJsonField } from '@/lib/utils'

// GET /api/export/csv?projectId=xxx - Download CSV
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
          include: {
            scoreCard: true,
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

    const candidatesForExport = project.candidates.map(c => ({
      name: c.name,
      website: c.website,
      location: c.location,
      roughSize: c.roughSize,
      provenance: c.provenance,
      status: c.status,
      scoreCard: c.scoreCard ? {
        totalScore: c.scoreCard.totalScore,
        tier: c.scoreCard.tier,
        confidence: c.scoreCard.confidence,
        categoryFitScore: c.scoreCard.categoryFitScore,
        distributionAlignScore: c.scoreCard.distributionAlignScore,
        licensingActivityScore: c.scoreCard.licensingActivityScore,
        rationaleBullets: parseJsonField<string[]>(c.scoreCard.rationaleBullets, []),
      } : null,
    }))

    const csv = generateCSV(candidatesForExport)
    const filename = `${project.name.replace(/[^a-z0-9]/gi, '_')}_candidates.csv`

    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    })
  } catch (error) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }
    console.error('Error exporting CSV:', error)
    return NextResponse.json({ error: 'Failed to export CSV' }, { status: 500 })
  }
}
