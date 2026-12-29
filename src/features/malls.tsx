import { useView } from '@/context/view-provider'
import {
  DEPLOY_TIME,
  mallName,
  mallPlace,
  migration,
  payments,
  series,
} from '@/data/mock'
import { TimeChart } from '@/components/charts'
import { Page } from '@/components/page'
import { Panel } from '@/components/panel'
import { StatusTag } from '@/components/status'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { inMall, malls } from './shared'

export function Malls() {
  const { mall } = useView()
  const shown = malls.filter((m) => inMall(mall, m))
  return (
    <Page title='쇼핑몰' mallFilter>
      <div
        className={
          shown.length > 1 ? 'grid gap-6 @3xl/content:grid-cols-2' : 'grid gap-6'
        }
      >
        {shown.map((m) => {
          const last = series[m][series[m].length - 1]
          const mark =
            m === 'global' ? { x: DEPLOY_TIME, label: 'v1.8.0 배포' } : undefined
          return (
            <section key={m} className='min-w-0 space-y-4'>
              <div className='flex items-center gap-2'>
                <h2 className='text-lg font-semibold'>{mallName[m]}</h2>
                <span className='text-sm text-muted-foreground'>
                  {mallPlace[m]}
                </span>
                <StatusTag
                  status={last.success < 99 ? 'crit' : 'good'}
                  className='ms-auto'
                />
              </div>
              <dl className='grid grid-cols-3 gap-2 rounded-xl border bg-card p-4'>
                {[
                  ['주문 성공률', `${last.success}%`],
                  ['분당 주문', `${last.orders}건`],
                  ['응답 시간', `${last.latency}ms`],
                ].map(([name, value]) => (
                  <div key={name}>
                    <dt className='text-xs text-muted-foreground'>{name}</dt>
                    <dd className='text-xl font-semibold'>{value}</dd>
                  </div>
                ))}
              </dl>
              <Panel title='주문 성공률'>
                <TimeChart
                  label={`${mallName[m]} 주문 성공률`}
                  data={series[m]}
                  unit='%'
                  mark={mark}
                  limit={{ y: 99.5, label: '목표 99.5%' }}
                  domain={[97.5, 100]}
                  series={[
                    { key: 'success', name: '성공률', color: 'var(--series-1)' },
                  ]}
                />
              </Panel>
              <Panel title='분당 주문 수'>
                <TimeChart
                  label={`${mallName[m]} 분당 주문 수`}
                  data={series[m]}
                  unit='건'
                  mark={mark}
                  domain={[0, 120]}
                  series={[
                    { key: 'orders', name: '오늘', color: 'var(--series-1)' },
                    {
                      key: 'lastWeek',
                      name: '지난주',
                      color: 'var(--series-muted)',
                      compare: true,
                    },
                  ]}
                />
              </Panel>
              <Panel title='결제수단별 성공률'>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>결제수단</TableHead>
                      <TableHead className='text-end'>성공률</TableHead>
                      <TableHead className='text-end'>상태</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {payments[m].map((p) => (
                      <TableRow key={p.name}>
                        <TableCell>{p.name}</TableCell>
                        <TableCell className='text-end tabular-nums'>
                          {p.rate}%
                        </TableCell>
                        <TableCell className='text-end'>
                          <StatusTag
                            status={
                              p.rate < 98 ? 'crit' : p.rate < 99 ? 'warn' : 'good'
                            }
                          />
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </Panel>
            </section>
          )
        })}
      </div>
      <Panel
        title='이관 전후 비교'
        note='글로벌몰을 AWS로 옮기기 전 평소 값과 옮긴 뒤 평소 값'
      >
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>항목</TableHead>
              <TableHead className='text-end'>이관 전 (kt cloud)</TableHead>
              <TableHead className='text-end'>이관 후 (AWS)</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {migration.map((row) => (
              <TableRow key={row.name}>
                <TableCell>{row.name}</TableCell>
                <TableCell className='text-end text-muted-foreground tabular-nums'>
                  {row.before}
                </TableCell>
                <TableCell className='text-end font-medium tabular-nums'>
                  {row.after}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>
    </Page>
  )
}
