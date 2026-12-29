import { cn } from '@/lib/utils'
import { useTheme } from '@/context/theme-provider'
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'

const GRAFANA = import.meta.env.VITE_GRAFANA_URL as string | undefined

type PanelProps = {
  title: string
  note?: string
  action?: React.ReactNode
  /**
   * Grafana 패널 주소의 뒷부분. 예: "d-solo/<대시보드 uid>/<이름>?orgId=1&panelId=2"
   * VITE_GRAFANA_URL과 이 값이 모두 있으면 예시 차트 대신 실제 Grafana 패널이 나온다.
   */
  grafana?: string
  height?: number
  className?: string
  children: React.ReactNode
}

export function Panel({
  title,
  note,
  action,
  grafana,
  height = 240,
  className,
  children,
}: PanelProps) {
  const { resolvedTheme } = useTheme()
  return (
    <Card className={cn('min-w-0 gap-3 py-4', className)}>
      <CardHeader className='px-4'>
        <CardTitle className='text-sm'>{title}</CardTitle>
        {note && <CardDescription className='text-xs'>{note}</CardDescription>}
        {action && <CardAction>{action}</CardAction>}
      </CardHeader>
      <CardContent className='min-w-0 px-4'>
        {GRAFANA && grafana ? (
          <iframe
            title={title}
            src={`${GRAFANA.replace(/\/$/, '')}/${grafana}&theme=${resolvedTheme}`}
            className='w-full rounded-md border-0'
            style={{ height }}
          />
        ) : (
          children
        )}
      </CardContent>
    </Card>
  )
}
