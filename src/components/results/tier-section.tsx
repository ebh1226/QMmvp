'use client'

import { Badge } from '@/components/ui/badge'
import { cn } from '@/lib/utils'

interface TierSectionProps {
  tier: 'A' | 'B' | 'C' | 'DISQUALIFIED'
  count: number
  children: React.ReactNode
  defaultExpanded?: boolean
}

const tierConfig = {
  A: {
    label: 'A-Tier (Client Ready)',
    description: 'Top recommendations with strong alignment',
    color: 'bg-green-500',
    bgColor: 'bg-green-50',
    textColor: 'text-green-800',
  },
  B: {
    label: 'B-Tier (Good Fits)',
    description: 'Solid candidates, may need one more element',
    color: 'bg-yellow-500',
    bgColor: 'bg-yellow-50',
    textColor: 'text-yellow-800',
  },
  C: {
    label: 'C-Tier (Potential)',
    description: 'Worth considering but lower priority',
    color: 'bg-gray-400',
    bgColor: 'bg-gray-50',
    textColor: 'text-gray-700',
  },
  DISQUALIFIED: {
    label: 'Disqualified',
    description: 'Excluded due to misalignment or red flags',
    color: 'bg-red-500',
    bgColor: 'bg-red-50',
    textColor: 'text-red-800',
  },
}

export function TierSection({ tier, count, children, defaultExpanded = true }: TierSectionProps) {
  const config = tierConfig[tier]

  if (count === 0) return null

  return (
    <div className="mb-8">
      <div className={cn('rounded-lg p-4 mb-4', config.bgColor)}>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={cn('w-3 h-3 rounded-full', config.color)} />
            <div>
              <h2 className={cn('font-semibold', config.textColor)}>{config.label}</h2>
              <p className="text-sm text-gray-600">{config.description}</p>
            </div>
          </div>
          <Badge variant={tier === 'A' ? 'success' : tier === 'B' ? 'warning' : 'default'}>
            {count} {count === 1 ? 'company' : 'companies'}
          </Badge>
        </div>
      </div>

      <div className="space-y-4">
        {children}
      </div>
    </div>
  )
}
