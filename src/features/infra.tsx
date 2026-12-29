import { awsResources, linkHistory, servers, type Status } from '@/data/mock'
import { Page } from '@/components/page'
import { Panel } from '@/components/panel'
import { Meter, StatusTag } from '@/components/status'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'

const cell: Record<Status, { color: string; text: string }> = {
  good: { color: 'var(--status-good)', text: '연결됨' },
  warn: { color: 'var(--status-warn)', text: '느림' },
  crit: { color: 'var(--status-crit)', text: '끊김' },
}
/** 12:00에서 거꾸로 24시간, 한 칸 30분 */
const cellTime = (i: number) => {
  const m = (12 * 60 + i * 30) % 1440
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${m % 60 ? '30' : '00'}`
}

export function Infra() {
  return (
    <Page title='인프라'>
      <Panel
        title='서울과 AWS 연결'
        note='최근 24시간, 한 칸이 30분'
        action={<StatusTag status='good' label='연결됨, 142ms' />}
      >
        <div
          role='img'
          aria-label='최근 24시간 연결 상태. 어제 20시 30분에 끊겼다가 21시 이후 복구됨'
          className='flex h-8 gap-0.5'
        >
          {linkHistory.map((s, i) => (
            <span
              key={i}
              title={`${i < 24 ? '어제' : '오늘'} ${cellTime(i)} ${cell[s].text}`}
              className='flex-1 rounded-xs'
              style={{
                background: cell[s].color,
                opacity: s === 'good' ? 0.55 : 1,
              }}
            />
          ))}
        </div>
        <div className='mt-1 flex justify-between text-xs text-muted-foreground'>
          <span>어제 12:00</span>
          <span>오늘 00:00</span>
          <span>오늘 12:00</span>
        </div>
        <ul className='mt-3 flex gap-4 text-xs text-muted-foreground'>
          {Object.values(cell).map((c) => (
            <li key={c.text} className='flex items-center gap-1.5'>
              <span
                className='size-2.5 rounded-xs'
                style={{ background: c.color }}
              />
              {c.text}
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title='kt cloud 서버' note='국내몰과 공통 서버'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>서버</TableHead>
              <TableHead>역할</TableHead>
              <TableHead className='min-w-32'>CPU</TableHead>
              <TableHead className='min-w-32'>메모리</TableHead>
              <TableHead className='min-w-32'>디스크</TableHead>
              <TableHead className='text-end'>상태</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {servers.map((s) => (
              <TableRow key={s.name}>
                <TableCell className='font-medium'>{s.name}</TableCell>
                <TableCell className='text-muted-foreground'>{s.role}</TableCell>
                <TableCell>
                  <Meter value={s.cpu} name={`${s.name} CPU`} />
                </TableCell>
                <TableCell>
                  <Meter value={s.mem} name={`${s.name} 메모리`} />
                </TableCell>
                <TableCell>
                  <Meter value={s.disk} name={`${s.name} 디스크`} />
                </TableCell>
                <TableCell className='text-end'>
                  <StatusTag status={s.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>

      <Panel title='AWS 자원' note='글로벌몰'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>이름</TableHead>
              <TableHead>종류</TableHead>
              <TableHead>현재 값</TableHead>
              <TableHead className='text-end'>상태</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {awsResources.map((r) => (
              <TableRow key={r.name}>
                <TableCell className='font-medium'>{r.name}</TableCell>
                <TableCell className='text-muted-foreground'>{r.kind}</TableCell>
                <TableCell>{r.detail}</TableCell>
                <TableCell className='text-end'>
                  <StatusTag status={r.status} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>
    </Page>
  )
}
