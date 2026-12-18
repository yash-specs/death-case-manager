import {
  Archive,
  Calendar,
  CheckCheck,
  CheckCircle2,
  Clock,
  Eye,
  FileWarning,
  Lock,
  Sparkles,
} from 'lucide-react'
import type { CaseStatus } from '../../types/case'
import { STATUS_META } from '../../data/seedCatalogs'

interface StatusBadgeProps {
  status: CaseStatus
  showLabel?: boolean
}

const ICONS = {
  sparkles: Sparkles,
  clock: Clock,
  'file-warning': FileWarning,
  eye: Eye,
  calendar: Calendar,
  'check-circle': CheckCircle2,
  'check-check': CheckCheck,
  lock: Lock,
  archive: Archive,
} as const

export function StatusBadge({ status, showLabel = true }: StatusBadgeProps) {
  const meta = STATUS_META[status] ?? STATUS_META.ST_NEW
  const Icon = ICONS[meta.iconName]

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-[7px] border px-2.5 py-1 text-[13px] font-semibold tracking-tight ${meta.badgeClass}`}
      title={meta.description}
    >
      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      <span>{meta.code}</span>
      {showLabel && <span className="font-normal opacity-85">· {meta.label}</span>}
    </span>
  )
}
