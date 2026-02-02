import { cn } from '@/lib/utils'

export interface BadgeProps {
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info'
  className?: string
}

const Badge = ({ children, variant = 'default', className }: BadgeProps) => {
  const variants = {
    default: 'bg-gray-100 text-gray-800',
    success: 'bg-green-100 text-green-800',
    warning: 'bg-yellow-100 text-yellow-800',
    danger: 'bg-red-100 text-red-800',
    info: 'bg-blue-100 text-blue-800',
  }

  return (
    <span
      className={cn(
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  )
}

export { Badge }

export function TierBadge({ tier }: { tier: string }) {
  const variants: Record<string, 'success' | 'warning' | 'default' | 'danger'> = {
    A: 'success',
    B: 'warning',
    C: 'default',
    DISQUALIFIED: 'danger',
  }

  return (
    <Badge variant={variants[tier] || 'default'}>
      {tier === 'DISQUALIFIED' ? 'Disqualified' : `${tier}-Tier`}
    </Badge>
  )
}

export function ConfidenceBadge({ confidence }: { confidence: string }) {
  const variants: Record<string, 'success' | 'warning' | 'danger'> = {
    High: 'success',
    Medium: 'warning',
    Low: 'danger',
  }

  return (
    <Badge variant={variants[confidence] || 'default'}>
      {confidence} Confidence
    </Badge>
  )
}

export function StatusBadge({ status }: { status: string }) {
  const variants: Record<string, 'default' | 'success' | 'warning' | 'danger' | 'info'> = {
    draft: 'default',
    intake_complete: 'info',
    generating: 'warning',
    scoring: 'warning',
    scored: 'success',
    archived: 'default',
    pending: 'default',
    disqualified: 'danger',
    shortlisted: 'success',
  }

  const labels: Record<string, string> = {
    draft: 'Draft',
    intake_complete: 'Intake Complete',
    generating: 'Generating...',
    scoring: 'Scoring...',
    scored: 'Scored',
    archived: 'Archived',
    pending: 'Pending',
    disqualified: 'Disqualified',
    shortlisted: 'Shortlisted',
  }

  return (
    <Badge variant={variants[status] || 'default'}>
      {labels[status] || status}
    </Badge>
  )
}
