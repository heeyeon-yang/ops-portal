import { CircleCheck, CircleX, TriangleAlert } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { Status } from '@/data/mock'

const look = {
  good: { icon: CircleCheck, text: '정상', cls: 'text-good' },
  warn: { icon: TriangleAlert, text: '주의', cls: 'text-warn' },
  crit: { icon: CircleX, text: '심각', cls: 'text-crit' },
} as const

export function StatusTag({
  status,
  label,
  className,
}: {
  status: Status
  label?: string
  className?: string
}) {
  const { icon: Icon, text, cls } = look[status]
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 text-sm font-medium whitespace-nowrap',
        cls,
        className
      )}
    >
      <Icon className='size-4 shrink-0' aria-hidden />
      {label ?? text}
    </span>
  )
}

/** 사용률 막대. 80% 이상 주의, 90% 이상 심각. */
export function Meter({ value, name }: { value: number; name: string }) {
  const color =
    value >= 90
      ? 'var(--status-crit)'
      : value >= 80
        ? 'var(--status-warn)'
        : 'var(--series-1)'
  return (
    <div className='flex items-center gap-2'>
      <div
        role='meter'
        aria-label={name}
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={100}
        className='h-1.5 w-full min-w-12 overflow-hidden rounded-full bg-muted'
      >
        <div
          className='h-full rounded-full'
          style={{ width: `${value}%`, background: color }}
        />
      </div>
      <span className='w-9 text-end text-sm tabular-nums'>{value}%</span>
    </div>
  )
}
