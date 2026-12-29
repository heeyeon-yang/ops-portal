import { useView } from '@/context/view-provider'
import { deployments, mallName, type Status } from '@/data/mock'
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
import { inMall } from './shared'

const look: Record<(typeof deployments)[number]['result'], Status> = {
  성공: 'good',
  '확인 필요': 'warn',
  되돌림: 'crit',
}

export function Deployments() {
  const { mall } = useView()
  return (
    <Page title='배포' mallFilter>
      <Panel title='배포 기록' note='GitLab 파이프라인 기준'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>버전</TableHead>
              <TableHead>쇼핑몰</TableHead>
              <TableHead>내용</TableHead>
              <TableHead>시각</TableHead>
              <TableHead className='text-end'>걸린 시간</TableHead>
              <TableHead className='text-end'>결과</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {deployments
              .filter((d) => inMall(mall, d.mall))
              .map((d) => (
                <TableRow key={d.version + d.mall}>
                  <TableCell className='font-medium'>{d.version}</TableCell>
                  <TableCell>{mallName[d.mall]}</TableCell>
                  <TableCell>{d.title}</TableCell>
                  <TableCell className='text-muted-foreground'>
                    {d.time}
                  </TableCell>
                  <TableCell className='text-end tabular-nums'>
                    {d.elapsed}
                  </TableCell>
                  <TableCell className='text-end'>
                    <StatusTag status={look[d.result]} label={d.result} />
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </Panel>
    </Page>
  )
}
