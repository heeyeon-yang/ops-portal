import { Link } from '@tanstack/react-router'
import { ArrowRight } from 'lucide-react'
import type { NavUrl } from '@/config/nav'
import type { MallFilter } from '@/context/view-provider'
import { series, type Mall, type Status } from '@/data/mock'
import { StatusTag } from '@/components/status'
import { Card } from '@/components/ui/card'

export const malls: Mall[] = ['domestic', 'global']
export const inMall = (filter: MallFilter, mall?: Mall) =>
  filter === 'all' || !mall || mall === filter

/** 고른 쇼핑몰의 5분 간격 값. 전체일 때 주문과 오류는 더하고, 성공률은 주문 수로 가중평균한다. */
export function seriesFor(filter: MallFilter) {
  if (filter !== 'all') return series[filter]
  return series.domestic.map((d, i) => {
    const g = series.global[i]
    const orders = d.orders + g.orders
    return {
      time: d.time,
      orders,
      lastWeek: d.lastWeek + g.lastWeek,
      errors: d.errors + g.errors,
      latency: Math.max(d.latency, g.latency),
      success: +(
        (d.success * d.orders + g.success * g.orders) /
        orders
      ).toFixed(2),
    }
  })
}

export function More({ to, children }: { to: NavUrl; children: string }) {
  return (
    <Link
      to={to}
      className='inline-flex items-center gap-0.5 text-xs text-muted-foreground hover:text-foreground'
    >
      {children}
      <ArrowRight className='size-3' aria-hidden />
    </Link>
  )
}

export function Kpi({
  name,
  value,
  note,
  status,
}: {
  name: string
  value: string
  note: string
  status?: Status
}) {
  return (
    <Card className='gap-1 px-4 py-4'>
      <div className='flex items-center justify-between gap-2'>
        <span className='text-sm text-muted-foreground'>{name}</span>
        {status && status !== 'good' && <StatusTag status={status} />}
      </div>
      <span className='text-2xl font-semibold tracking-tight'>{value}</span>
      <span className='text-xs text-muted-foreground'>{note}</span>
    </Card>
  )
}

export function KpiRow({ children }: { children: React.ReactNode }) {
  return (
    <div className='grid grid-cols-1 gap-3 @md/content:grid-cols-2 @4xl/content:grid-cols-4'>
      {children}
    </div>
  )
}
