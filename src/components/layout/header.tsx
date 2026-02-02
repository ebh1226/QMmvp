'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

export function Header() {
  const router = useRouter()
  const [loggingOut, setLoggingOut] = useState(false)

  const handleLogout = async () => {
    setLoggingOut(true)
    try {
      await fetch('/api/auth', { method: 'DELETE' })
      router.push('/login')
    } catch {
      console.error('Logout failed')
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <header className="bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center gap-8">
            <Link href="/projects" className="text-xl font-bold text-gray-900">
              QM License Finder
            </Link>
            <nav className="hidden md:flex gap-4">
              <Link
                href="/projects"
                className="text-gray-600 hover:text-gray-900 px-3 py-2 text-sm font-medium"
              >
                Projects
              </Link>
            </nav>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            loading={loggingOut}
          >
            Sign out
          </Button>
        </div>
      </div>
    </header>
  )
}
