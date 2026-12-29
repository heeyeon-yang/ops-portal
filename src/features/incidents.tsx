import { useState } from 'react'
import { useView } from '@/context/view-provider'
import {
  incidents,
  mallName,
  type Incident,
  type IncidentState,
  type Status,
} from '@/data/mock'
import { Page } from '@/components/page'
import { Panel } from '@/components/panel'
import { StatusTag } from '@/components/status'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { inMall } from './shared'

const stateLook: Record<IncidentState, Status> = {
  발생: 'crit',
  '대응 중': 'warn',
  해결: 'good',
}

export function Incidents() {
  const { mall } = useView()
  const [state, setState] = useState<'all' | IncidentState>('all')
  const [picked, setPicked] = useState<Incident | null>(null)
  const [isOpen, setIsOpen] = useState(false)
  const rows = incidents.filter(
    (i) => inMall(mall, i.mall) && (state === 'all' || i.state === state)
  )
  return (
    <Page title='장애' mallFilter>
      <Panel
        title='장애 목록'
        note='Jira INC 티켓과 같은 번호를 써요. 제목을 누르면 처리 과정이 보여요.'
        action={
          <Select
            value={state}
            onValueChange={(v) => setState(v as typeof state)}
          >
            <SelectTrigger size='sm' aria-label='상태' className='w-28'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent align='end'>
              <SelectItem value='all'>모든 상태</SelectItem>
              {Object.keys(stateLook).map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>번호</TableHead>
              <TableHead>제목</TableHead>
              <TableHead>상태</TableHead>
              <TableHead>담당</TableHead>
              <TableHead>발생</TableHead>
              <TableHead className='text-end'>지속 시간</TableHead>
              <TableHead className='text-end'>영향 요청</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map((i) => (
              <TableRow key={i.id}>
                <TableCell className='text-muted-foreground'>{i.id}</TableCell>
                <TableCell>
                  <button
                    className='text-start font-medium underline-offset-4 hover:underline'
                    onClick={() => {
                      setPicked(i)
                      setIsOpen(true)
                    }}
                  >
                    {i.title}
                  </button>
                </TableCell>
                <TableCell>
                  <StatusTag status={stateLook[i.state]} label={i.state} />
                </TableCell>
                <TableCell>{i.team}</TableCell>
                <TableCell className='text-muted-foreground'>
                  {i.opened}
                </TableCell>
                <TableCell className='text-end tabular-nums'>
                  {i.duration}
                </TableCell>
                <TableCell className='text-end tabular-nums'>
                  {i.impact}%
                </TableCell>
              </TableRow>
            ))}
            {rows.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className='h-24 text-center text-muted-foreground'
                >
                  조건에 맞는 장애가 없어요.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </Panel>

      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetContent className='w-full overflow-y-auto sm:max-w-md'>
          {picked && (
            <>
              <SheetHeader>
                <SheetDescription>{picked.id}</SheetDescription>
                <SheetTitle className='pe-6'>{picked.title}</SheetTitle>
              </SheetHeader>
              <div className='space-y-6 px-4 pb-6 text-sm'>
                <dl className='grid grid-cols-[6rem_1fr] gap-y-2'>
                  <dt className='text-muted-foreground'>상태</dt>
                  <dd>
                    <StatusTag
                      status={stateLook[picked.state]}
                      label={picked.state}
                    />
                  </dd>
                  <dt className='text-muted-foreground'>쇼핑몰</dt>
                  <dd>{mallName[picked.mall]}</dd>
                  <dt className='text-muted-foreground'>담당</dt>
                  <dd>{picked.team}</dd>
                  <dt className='text-muted-foreground'>지속 시간</dt>
                  <dd>{picked.duration}</dd>
                  <dt className='text-muted-foreground'>영향 요청</dt>
                  <dd>전체 요청의 {picked.impact}%</dd>
                  <dt className='text-muted-foreground'>원인</dt>
                  <dd>{picked.cause}</dd>
                </dl>
                <div>
                  <h3 className='mb-3 font-semibold'>처리 과정</h3>
                  <ol className='space-y-4 border-s ps-4'>
                    {picked.timeline.map((t) => (
                      <li key={t.time + t.text} className='relative'>
                        <span className='absolute -start-[1.3rem] top-1.5 size-2 rounded-full bg-foreground' />
                        <div className='text-xs text-muted-foreground tabular-nums'>
                          {t.time}
                        </div>
                        <div>{t.text}</div>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>
    </Page>
  )
}
