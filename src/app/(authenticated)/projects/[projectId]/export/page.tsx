'use client'

import { useEffect, useState, use } from 'react'
import Link from 'next/link'
import { PageContainer } from '@/components/layout/page-container'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { LoadingOverlay } from '@/components/ui/spinner'

interface Project {
  id: string
  name: string
  brandName: string
  candidates: Array<{
    id: string
    scoreCard: unknown | null
  }>
}

export default function ExportPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params)
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProject()
  }, [projectId])

  const fetchProject = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}`)
      const data = await response.json()
      if (response.ok) {
        setProject(data.project)
      }
    } catch {
      // Ignore
    } finally {
      setLoading(false)
    }
  }

  const handleCSVDownload = () => {
    window.open(`/api/export/csv?projectId=${projectId}`, '_blank')
  }

  const handleViewReport = () => {
    window.open(`/api/export/report?projectId=${projectId}`, '_blank')
  }

  if (loading) {
    return (
      <PageContainer>
        <LoadingOverlay message="Loading..." />
      </PageContainer>
    )
  }

  const scoredCount = project?.candidates.filter(c => c.scoreCard !== null).length ?? 0

  return (
    <PageContainer
      title="Export Results"
      description={project ? `${project.name} • ${scoredCount} scored candidates` : ''}
      actions={
        <Link href={`/projects/${projectId}/results`}>
          <Button variant="secondary">Back to Results</Button>
        </Link>
      }
    >
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>CSV Export</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Download all candidates with their scores, tiers, and key rationale in CSV format.
              Perfect for importing into spreadsheets or other tools.
            </p>
            <ul className="text-sm text-gray-500 mb-6 space-y-1">
              <li>• All candidates (all tiers)</li>
              <li>• Complete scores and tier assignments</li>
              <li>• Key rationale points</li>
              <li>• Company details</li>
            </ul>
            <Button onClick={handleCSVDownload} className="w-full">
              Download CSV
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Printable Report</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-gray-600 mb-4">
              Generate a formatted HTML report suitable for printing or saving as PDF.
              Includes A-tier and B-tier candidates with full details.
            </p>
            <ul className="text-sm text-gray-500 mb-6 space-y-1">
              <li>• A-tier and B-tier recommendations</li>
              <li>• Full rationale and proof points</li>
              <li>• Next step suggestions</li>
              <li>• Print-optimized layout</li>
            </ul>
            <Button onClick={handleViewReport} className="w-full">
              View Printable Report
            </Button>
            <p className="text-xs text-gray-400 mt-2 text-center">
              Use your browser&apos;s Print function to save as PDF
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="mt-8 p-4 bg-gray-50 rounded-lg">
        <h3 className="font-medium text-gray-900 mb-2">Export Tips</h3>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• <strong>CSV:</strong> Open in Excel, Google Sheets, or any spreadsheet app for further analysis</li>
          <li>• <strong>PDF:</strong> In the printable report, use Ctrl/Cmd + P to print, then select &ldquo;Save as PDF&rdquo;</li>
          <li>• <strong>Privacy:</strong> Reports do not contain any personal contact information</li>
        </ul>
      </div>
    </PageContainer>
  )
}
