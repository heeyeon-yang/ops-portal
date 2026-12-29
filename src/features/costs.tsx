import { budget, costs } from '@/data/mock'
import { CostChart } from '@/components/charts'
import { Page } from '@/components/page'
import { Panel } from '@/components/panel'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Kpi, KpiRow } from './shared'

export function Costs() {
  const now = costs[costs.length - 1]
  return (
    <Page title='비용'>
      <KpiRow>
        <Kpi name='이번 달' value={`${now.kt + now.aws}만 원`} note='kt cloud와 AWS 합계' />
        <Kpi name='남은 예산' value={`${budget.total - budget.used}만 원`} note={`전체 ${budget.total}만 원`} />
      </KpiRow>
      <Panel title='월별 비용' note='단위: 만 원'>
        <CostChart data={costs} />
      </Panel>
      <Panel title='월별 금액'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>월</TableHead>
              <TableHead className='text-end'>kt cloud</TableHead>
              <TableHead className='text-end'>AWS</TableHead>
              <TableHead className='text-end'>합계</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {costs.map((c) => (
              <TableRow key={c.month}>
                <TableCell>{c.month}</TableCell>
                <TableCell className='text-end tabular-nums'>{c.kt}만 원</TableCell>
                <TableCell className='text-end tabular-nums'>{c.aws}만 원</TableCell>
                <TableCell className='text-end font-medium tabular-nums'>
                  {c.kt + c.aws}만 원
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Panel>
    </Page>
  )
}
