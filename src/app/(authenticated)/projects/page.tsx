'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { PageContainer } from '@/components/layout/page-container'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { StatusBadge } from '@/components/ui/badge'
import { LoadingOverlay } from '@/components/ui/spinner'
import { formatDate } from '@/lib/utils'

interface Project {
  id: string
  name: string
  brandName: string
  brandCategory: string
  status: string
  createdAt: string
  updatedAt: string
  _count: {
    candidates: number
  }
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchProjects()
  }, [])

  const fetchProjects = async () => {
    try {
      const response = await fetch('/api/projects')
      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch projects')
      }

      setProjects(data.projects)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <PageContainer>
        <LoadingOverlay message="Loading projects..." />
      </PageContainer>
    )
  }

  return (
    <PageContainer
      title="Projects"
      description="Manage your licensing partner search projects"
      actions={
        <Link href="/projects/new">
          <Button>New Project</Button>
        </Link>
      }
    >
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-md">
          {error}
        </div>
      )}

      {projects.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <h3 className="text-lg font-medium text-gray-900">No projects yet</h3>
            <p className="mt-2 text-sm text-gray-500">
              Get started by creating your first licensing partner search project.
            </p>
            <div className="mt-6">
              <Link href="/projects/new">
                <Button>Create Project</Button>
              </Link>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {projects.map(project => (
            <Link key={project.id} href={`/projects/${project.id}`}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardContent className="py-5">
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-semibold text-gray-900 truncate">
                      {project.name}
                    </h3>
                    <StatusBadge status={project.status} />
                  </div>

                  <p className="text-sm text-gray-600 mb-4">
                    {project.brandName} • {project.brandCategory}
                  </p>

                  <div className="flex justify-between items-center text-xs text-gray-500">
                    <span>{project._count.candidates} candidates</span>
                    <span>Updated {formatDate(project.updatedAt)}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </PageContainer>
  )
}
