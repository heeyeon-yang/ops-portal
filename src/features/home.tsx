import { Link } from '@tanstack/react-router'
import { CircleX } from 'lucide-react'
import { useView, type Role } from '@/context/view-provider'
import {
  analyses,
  awsResources,
  budget,
  coreMetrics,
  costs,
  DEPLOY_TIME,
  incidents,
  mallName,
  payments,
  servers,
  slowApis,
  topProducts,
  type Status,
} from '@/data/mock'
import { TimeChart } from '@/components/charts'
import { Page } from '@/components/page'
import { Panel } from '@/components/panel'
import { StatusTag } from '@/components/status'
import { inMall, Kpi, KpiRow, malls, More, seriesFor } from './shared'

type KpiData = { name: string; value: string; note: string; status?: Status }

export function Home() {
  const { role, mall } = useView()
  const data = seriesFor(mall)
  const last = data[data.length - 1]
  const open = incidents.filter((i) => i.state !== '해결' && inMall(mall, i.mall))
  const resources = [...servers, ...awsResources]
  const broken = resources.filter((r) => r.status === 'crit').length
  const month = costs[costs.length - 1]
  const waiting = analyses.filter((a) => a.state === '승인 대기').length
  const diff = Math.round((last.orders / last.lastWeek - 1) * 100)
  const mark =
    mall === 'domestic' ? undefined : { x: DEPLOY_TIME, label: '글로벌몰 배포' }

  const success: KpiData = {
    name: '주문 성공률',
    value: `${last.success}%`,
    note: '목표 99.5%',
    status: last.success < 99 ? 'crit' : last.success < 99.5 ? 'warn' : 'good',
  }
  const latency: KpiData = {
    name: '응답 시간 (95%)',
    value: `${last.latency}ms`,
    note: mall === 'all' ? '두 몰 중 느린 쪽, 목표 500ms' : '목표 500ms',
    status: last.latency > 500 ? 'crit' : 'good',
  }
  const orders: KpiData = {
    name: '분당 주문 수',
    value: `${last.orders}건`,
    note: `지난주 같은 시각보다 ${Math.abs(diff)}% ${diff < 0 ? '적음' : '많음'}`,
    status: diff < -10 ? 'warn' : 'good',
  }
  const kpis: Record<Role, KpiData[]> = {
    exec: [
      success,
      orders,
      {
        name: '이번 달 비용',
        value: `${month.kt + month.aws}만 원`,
        note: `전체 예산의 ${Math.round((budget.used / budget.total) * 100)}% 사용`,
      },
      { name: '평균 복구 시간', value: '19분', note: '이관 전 34분' },
    ],
    dev: [
      success,
      latency,
      {
        name: '남은 에러 예산',
        value: '38%',
        note: '이번 달 목표 99.5% 기준',
        status: 'warn',
      },
      { name: '마지막 배포', value: 'v1.8.0', note: '글로벌몰, 오늘 11:10' },
    ],
    infra: [
      latency,
      { name: '서버 상태', value: `${resources.length - broken} / ${resources.length}`,
        note: broken ? `심각 상태 ${broken}개` : '모두 정상',
        status: broken ? 'crit' : 'good',
      },
      {
        name: '추천 조치 승인 대기',
        value: `${waiting}건`,
        note: 'Slack #incident에서 승인',
        status: waiting ? 'warn' : 'good',
      },
      { name: '평균 복구 시간', value: '19분', note: '최근 해결된 장애 3건 기준' },
    ],
  }

  return (
    <Page title='홈' mallFilter>
      {open.map((i) => (
        <Link
          key={i.id}
          to='/incidents'
          className='flex flex-wrap items-center gap-x-3 gap-y-1 rounded-lg border border-(--status-crit)/40 bg-(--status-crit)/8 px-4 py-3 text-sm hover:bg-(--status-crit)/12'
        >
          <CircleX className='size-4 shrink-0 text-crit' aria-hidden />
          <strong className='font-semibold'>{i.title}</strong>
          <span className='text-muted-foreground'>
            {i.state}, {i.duration}째, 담당 {i.team}
          </span>
          <span className='ms-auto text-xs text-muted-foreground'>{i.id}</span>
        </Link>
      ))}

      <KpiRow>
        {kpis[role].map((k) => (
          <Kpi key={k.name} {...k} />
        ))}
      </KpiRow>

      <div className='grid gap-4 @5xl/content:grid-cols-3'>
        <section className='min-w-0 space-y-4'>
          <h2 className='text-base font-semibold'>서비스 현황</h2>
          <Panel title='분당 주문 수' action={<More to='/malls'>쇼핑몰</More>}>
            <TimeChart
              label='분당 주문 수, 오늘과 지난주 비교'
              data={data}
              unit='건'
              mark={mark}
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
            <ul className='space-y-2 text-sm'>
              {malls
                .filter((m) => inMall(mall, m))
                .flatMap((m) => payments[m].map((p) => ({ ...p, mall: m })))
                .sort((a, b) => a.rate - b.rate)
                .slice(0, 5)
                .map((p) => (
                  <li key={p.name} className='flex items-center gap-2'>
                    <span>{p.name}</span>
                    <span className='text-xs text-muted-foreground'>
                      {mallName[p.mall]}
                    </span>
                    <span className='ms-auto tabular-nums'>{p.rate}%</span>
                    <StatusTag
                      status={p.rate < 98 ? 'crit' : p.rate < 99 ? 'warn' : 'good'}
                      className='w-14 text-xs'
                    />
                  </li>
                ))}
            </ul>
          </Panel>
          <Panel title='많이 팔린 상품' note='오늘 주문 기준'>
            <ol className='space-y-2 text-sm'>
              {topProducts
                .filter((p) => inMall(mall, p.mall))
                .map((p, i) => (
                  <li key={p.name} className='flex items-center gap-2'>
                    <span className='w-4 text-muted-foreground tabular-nums'>
                      {i + 1}
                    </span>
                    <span className='truncate'>{p.name}</span>
                    <span className='ms-auto shrink-0 tabular-nums'>
                      {p.count}건
                    </span>
                  </li>
                ))}
            </ol>
          </Panel>
        </section>

        <section className='min-w-0 space-y-4'>
          <h2 className='text-base font-semibold'>애플리케이션</h2>
          <Panel
            title='응답 시간 (95%)'
            action={<More to='/deployments'>배포</More>}
          >
            <TimeChart
              label='응답 시간'
              data={data}
              unit='ms'
              mark={mark}
              limit={{ y: 500, label: '목표 500ms' }}
              domain={[0, 700]}
              height={220}
              series={[
                { key: 'latency', name: '응답 시간', color: 'var(--series-1)' },
              ]}
            />
          </Panel>
          <Panel
            title='서버 오류 (5xx)'
            note='분당 건수'
            action={<More to='/logs'>로그</More>}
          >
            <TimeChart
              label='분당 서버 오류 수'
              data={data}
              unit='건'
              mark={mark}
              height={130}
              series={[
                {
                  key: 'errors',
                  name: '서버 오류',
                  color: 'var(--series-1)',
                  fill: true,
                },
              ]}
            />
          </Panel>
          <Panel title='느린 API' note='응답 시간 95% 기준'>
            <ul className='space-y-2 text-sm'>
              {slowApis
                .filter((a) => inMall(mall, a.mall))
                .slice(0, 4)
                .map((a) => (
                  <li key={a.mall + a.path} className='flex items-center gap-2'>
                    <code className='truncate text-xs'>{a.path}</code>
                    <span className='shrink-0 text-xs text-muted-foreground'>
                      {mallName[a.mall]}
                    </span>
                    <span className='ms-auto shrink-0 tabular-nums'>
                      {a.p95.toLocaleString()}ms
                    </span>
                  </li>
                ))}
            </ul>
          </Panel>
        </section>

        <section className='min-w-0 space-y-4'>
          <h2 className='text-base font-semibold'>핵심 지표</h2>
          <Panel title='먼저 볼 값' action={<More to='/infra'>인프라</More>}>
            <ul className='divide-y'>
              {coreMetrics
                .filter((m) => inMall(mall, m.mall))
                .map((m) => (
                  <li key={m.name} className='flex items-center gap-2 py-2.5'>
                    <div className='min-w-0'>
                      <div className='text-sm'>{m.name}</div>
                      <div className='text-xs text-muted-foreground'>
                        {m.limit}
                      </div>
                    </div>
                    <span className='ms-auto text-base font-semibold'>
                      {m.value}
                    </span>
                    <StatusTag status={m.status} className='w-14 text-xs' />
                  </li>
                ))}
            </ul>
          </Panel>
          <Panel title='AI 분석' action={<More to='/analysis'>전체 보기</More>}>
            <ul className='space-y-3 text-sm'>
              {analyses.map((a) => (
                <li key={a.id}>
                  <div className='flex items-center gap-2'>
                    <span className='font-medium'>{a.title}</span>
                    <StatusTag
                      status={a.state === '승인 대기' ? 'warn' : 'good'}
                      label={a.state}
                      className='ms-auto text-xs'
                    />
                  </div>
                  <p className='mt-1 text-muted-foreground'>{a.cause}</p>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title='최근 장애' action={<More to='/incidents'>전체 보기</More>}>
            <ul className='space-y-2 text-sm'>
              {incidents
                .filter((i) => inMall(mall, i.mall))
                .slice(0, 3)
                .map((i) => (
                  <li key={i.id} className='flex items-center gap-2'>
                    <span className='truncate'>{i.title}</span>
                    <span className='ms-auto shrink-0 text-xs text-muted-foreground'>
                      {i.state}
                    </span>
                  </li>
                ))}
            </ul>
          </Panel>
        </section>
      </div>
    </Page>
  )
}
