'use client'

import { useEffect, useState, use } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { PageContainer } from '@/components/layout/page-container'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge, StatusBadge } from '@/components/ui/badge'
import { LoadingOverlay } from '@/components/ui/spinner'
import { CandidateTable } from '@/components/candidates/candidate-table'
import { CSVUpload } from '@/components/candidates/csv-upload'
import { AddCandidateForm } from '@/components/candidates/add-candidate-form'

interface Project {
  id: string
  name: string
  brandName: string
  brandCategory: string
  productTypes: string[]
  priceRangeTier: string | null
  distributionPref: string
  geography: string[]
  keywords: string[]
  constraints: string | null
  excludeList: string[]
  status: string
  candidates: Array<{
    id: string
    name: string
    website: string | null
    description: string | null
    provenance: string
    status: string
    scoreCard: {
      totalScore: number
      tier: string
      confidence: string
    } | null
  }>
}

export default function ProjectDetailPage({ params }: { params: Promise<{ projectId: string }> }) {
  const { projectId } = use(params)
  const router = useRouter()
  const [project, setProject] = useState<Project | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [generating, setGenerating] = useState(false)
  const [scoring, setScoring] = useState(false)

  useEffect(() => {
    fetchProject()
  }, [projectId])

  const fetchProject = async () => {
    try {
      const response = await fetch(`/api/projects/${projectId}`)
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch project')
      }

      setProject(data.project)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  const handleGenerate = async () => {
    setGenerating(true)
    setError('')

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate candidates')
      }

      await fetchProject()
      alert(`Generated ${data.candidatesCreated} candidates (${data.candidatesFiltered} filtered by exclude list)`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generation failed')
    } finally {
      setGenerating(false)
    }
  }

  const handleScore = async () => {
    setScoring(true)
    setError('')

    try {
      const response = await fetch('/api/scoring/batch', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ projectId }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to score candidates')
      }

      await fetchProject()
      alert(`Scored ${data.scored} candidates${data.failed > 0 ? ` (${data.failed} failed)` : ''}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Scoring failed')
    } finally {
      setScoring(false)
    }
  }

  const handleDeleteCandidate = async (candidateId: string) => {
    try {
      const response = await fetch(`/api/candidates/${candidateId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete candidate')
      }

      await fetchProject()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Delete failed')
    }
  }

  const handleDeleteProject = async () => {
    if (!confirm('Delete this project and all its candidates? This cannot be undone.')) {
      return
    }

    try {
      const response = await fetch(`/api/projects/${projectId}`, {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to delete project')
      }

      router.push('/projects')
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Delete failed')
    }
  }

  if (loading) {
    return (
      <PageContainer>
        <LoadingOverlay message="Loading project..." />
      </PageContainer>
    )
  }

  if (!project) {
    return (
      <PageContainer>
        <div className="text-center py-12">
          <h2 className="text-xl font-semibold text-gray-900">Project not found</h2>
          <Link href="/projects" className="text-primary-600 hover:underline mt-2 inline-block">
            Back to projects
          </Link>
        </div>
      </PageContainer>
    )
  }

  const pendingCandidates = project.candidates.filter(c => c.status === 'pending').length
  const scoredCandidates = project.candidates.filter(c => c.scoreCard !== null).length

  return (
    <PageContainer
      title={project.name}
      description={`${project.brandName} • ${project.brandCategory}`}
      actions={
        <div className="flex gap-3">
          {scoredCandidates > 0 && (
            <Link href={`/projects/${projectId}/results`}>
              <Button>View Results</Button>
            </Link>
          )}
          <Button variant="danger" onClick={handleDeleteProject}>
            Delete
          </Button>
        </div>
      }
    >
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          {error}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Project details sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Project Status</CardTitle>
                <StatusBadge status={project.status} />
              </div>
            </CardHeader>
            <CardContent>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-gray-500">Total Candidates</dt>
                  <dd className="font-medium">{project.candidates.length}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Pending Scoring</dt>
                  <dd className="font-medium">{pendingCandidates}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Scored</dt>
                  <dd className="font-medium">{scoredCandidates}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Brand Requirements</CardTitle>
            </CardHeader>
            <CardContent>
              <dl className="space-y-3 text-sm">
                <div>
                  <dt className="text-gray-500">Product Types</dt>
                  <dd className="flex flex-wrap gap-1 mt-1">
                    {project.productTypes.map(type => (
                      <Badge key={type}>{type}</Badge>
                    ))}
                  </dd>
                </div>
                {project.priceRangeTier && (
                  <div>
                    <dt className="text-gray-500">Price Tier</dt>
                    <dd className="font-medium">{project.priceRangeTier}</dd>
                  </div>
                )}
                <div>
                  <dt className="text-gray-500">Distribution</dt>
                  <dd className="font-medium">{project.distributionPref}</dd>
                </div>
                <div>
                  <dt className="text-gray-500">Geography</dt>
                  <dd className="flex flex-wrap gap-1 mt-1">
                    {project.geography.map(geo => (
                      <Badge key={geo} variant="info">{geo}</Badge>
                    ))}
                  </dd>
                </div>
                {project.keywords.length > 0 && (
                  <div>
                    <dt className="text-gray-500">Keywords</dt>
                    <dd className="text-gray-700">{project.keywords.join(', ')}</dd>
                  </div>
                )}
                {project.constraints && (
                  <div>
                    <dt className="text-gray-500">Constraints</dt>
                    <dd className="text-gray-700">{project.constraints}</dd>
                  </div>
                )}
                {project.excludeList.length > 0 && (
                  <div>
                    <dt className="text-gray-500">Exclude List</dt>
                    <dd className="text-gray-700">{project.excludeList.length} companies</dd>
                  </div>
                )}
              </dl>
            </CardContent>
          </Card>
        </div>

        {/* Candidates section */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <CardTitle>Candidates</CardTitle>
                <div className="flex gap-2">
                  <AddCandidateForm projectId={projectId} onAdd={fetchProject} />
                  <CSVUpload projectId={projectId} onUploadComplete={fetchProject} />
                  <Button onClick={handleGenerate} loading={generating}>
                    Generate with AI
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <CandidateTable
                candidates={project.candidates}
                onDelete={handleDeleteCandidate}
              />

              {project.candidates.length > 0 && pendingCandidates > 0 && (
                <div className="mt-6 pt-6 border-t flex justify-between items-center">
                  <p className="text-sm text-gray-500">
                    {pendingCandidates} candidate{pendingCandidates !== 1 ? 's' : ''} ready to score
                  </p>
                  <Button onClick={handleScore} loading={scoring}>
                    Score All Candidates
                  </Button>
                </div>
              )}

              {scoredCandidates > 0 && (
                <div className="mt-6 pt-6 border-t">
                  <Link href={`/projects/${projectId}/results`}>
                    <Button className="w-full">
                      View Scored Results ({scoredCandidates} candidates)
                    </Button>
                  </Link>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </PageContainer>
  )
}
