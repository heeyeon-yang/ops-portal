import { useState } from 'react'
import { cn } from '@/lib/utils'
import { useView } from '@/context/view-provider'
import { logs, mallName, type LogLevel } from '@/data/mock'
import { Page } from '@/components/page'
import { Panel } from '@/components/panel'
import { Input } from '@/components/ui/input'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { inMall } from './shared'

const levelCls: Record<LogLevel, string> = {
  ERROR: 'text-crit',
  WARN: 'text-warn',
  INFO: 'text-muted-foreground',
}

export function Logs() {
  const { mall } = useView()
  const [level, setLevel] = useState<'all' | LogLevel>('all')
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const rows = logs.filter(
    (l) =>
      inMall(mall, l.mall) &&
      (level === 'all' || l.level === level) &&
      `${l.service} ${l.text}`.toLowerCase().includes(q)
  )
  return (
    <Page title='로그' mallFilter>
      <div className='flex flex-wrap gap-2'>
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder='서비스 이름이나 내용으로 찾기'
          aria-label='로그 검색'
          className='max-w-sm'
        />
        <Tabs value={level} onValueChange={(v) => setLevel(v as typeof level)}>
          <TabsList>
            <TabsTrigger value='all'>모두</TabsTrigger>
            <TabsTrigger value='ERROR'>ERROR</TabsTrigger>
            <TabsTrigger value='WARN'>WARN</TabsTrigger>
            <TabsTrigger value='INFO'>INFO</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>
      <Panel title={`최근 로그 ${rows.length}건`}>
        <ul className='divide-y font-mono text-xs'>
          {rows.map((l, i) => (
            <li
              key={i}
              className='flex flex-wrap items-baseline gap-x-3 gap-y-1 py-2'
            >
              <span className='text-muted-foreground tabular-nums'>
                {l.time}
              </span>
              <span className={cn('w-12 font-semibold', levelCls[l.level])}>
                {l.level}
              </span>
              <span className='w-24'>{l.service}</span>
              <span className='w-16 font-sans text-muted-foreground'>
                {mallName[l.mall]}
              </span>
              <span className='min-w-0 break-words max-md:w-full'>
                {l.text}
              </span>
            </li>
          ))}
        </ul>
        {rows.length === 0 && (
          <p className='py-8 text-center text-sm text-muted-foreground'>
            조건에 맞는 로그가 없어요.
          </p>
        )}
      </Panel>
    </Page>
  )
}
