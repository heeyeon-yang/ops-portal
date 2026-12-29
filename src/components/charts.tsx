import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

type Series = {
  key: string
  name: string
  color: string
  /** 비교용 선은 점선으로 흐리게 */
  compare?: boolean
  fill?: boolean
}

const tick = { fontSize: 11, fill: 'var(--muted-foreground)' }
const tooltip = {
  contentStyle: {
    background: 'var(--popover)',
    color: 'var(--popover-foreground)',
    border: '1px solid var(--border)',
    borderRadius: 8,
    fontSize: 12,
  },
  labelStyle: { fontWeight: 600 },
  itemStyle: { color: 'var(--popover-foreground)' },
}

export function Legend({ series }: { series: Series[] }) {
  if (series.length < 2) return null
  return (
    <ul className='mb-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground'>
      {series.map((s) => (
        <li key={s.key} className='flex items-center gap-1.5'>
          <svg width='16' height='4' aria-hidden>
            <line
              x1='0'
              y1='2'
              x2='16'
              y2='2'
              stroke={s.color}
              strokeWidth='2'
              strokeDasharray={s.compare ? '4 3' : undefined}
            />
          </svg>
          {s.name}
        </li>
      ))}
    </ul>
  )
}

export function TimeChart({
  data,
  series,
  unit = '',
  mark,
  limit,
  domain,
  height = 200,
  label,
}: {
  data: object[]
  series: Series[]
  unit?: string
  mark?: { x: string; label: string }
  limit?: { y: number; label: string }
  domain?: [number | 'auto', number | 'auto']
  height?: number
  label: string
}) {
  return (
    <div role='img' aria-label={label}>
      <Legend series={series} />
      <ResponsiveContainer width='100%' height={height}>
        <ComposedChart
          data={data}
          margin={{ top: 16, right: 8, bottom: 0, left: 0 }}
        >
          <CartesianGrid vertical={false} stroke='var(--grid)' />
          <XAxis
            dataKey='time'
            tick={tick}
            tickLine={false}
            axisLine={{ stroke: 'var(--grid)' }}
            interval='preserveStartEnd'
            minTickGap={48}
          />
          <YAxis
            tick={tick}
            tickLine={false}
            axisLine={false}
            width={44}
            domain={domain ?? [0, 'auto']}
            tickFormatter={(v: number) => `${v}${unit}`}
          />
          <Tooltip
            {...tooltip}
            formatter={(v, name) => [`${v}${unit}`, name]}
          />
          {limit && (
            <ReferenceLine
              y={limit.y}
              stroke='var(--status-crit)'
              label={{
                value: limit.label,
                position: 'insideTopLeft',
                fontSize: 11,
                fill: 'var(--ink-crit)',
              }}
            />
          )}
          {mark && (
            <ReferenceLine
              x={mark.x}
              stroke='var(--muted-foreground)'
              label={{
                value: mark.label,
                position: 'top',
                fontSize: 11,
                fill: 'var(--muted-foreground)',
              }}
            />
          )}
          {series.map((s) =>
            s.fill ? (
              <Area
                key={s.key}
                dataKey={s.key}
                name={s.name}
                type='monotone'
                stroke={s.color}
                strokeWidth={2}
                fill={s.color}
                fillOpacity={0.1}
                isAnimationActive={false}
              />
            ) : (
              <Line
                key={s.key}
                dataKey={s.key}
                name={s.name}
                type='monotone'
                stroke={s.color}
                strokeWidth={s.compare ? 1.5 : 2}
                strokeDasharray={s.compare ? '4 3' : undefined}
                dot={false}
                isAnimationActive={false}
              />
            )
          )}
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  )
}

export function CostChart({ data }: { data: object[] }) {
  return (
    <div role='img' aria-label='월별 비용, kt cloud와 AWS'>
      <ul className='mb-2 flex gap-4 text-xs text-muted-foreground'>
        <li className='flex items-center gap-1.5'>
          <span className='size-2.5 rounded-xs bg-(--series-1)' /> kt cloud
        </li>
        <li className='flex items-center gap-1.5'>
          <span className='size-2.5 rounded-xs bg-(--series-2)' /> AWS
        </li>
      </ul>
      <ResponsiveContainer width='100%' height={240}>
        <BarChart data={data} barGap={2} barSize={20} margin={{ left: 0 }}>
          <CartesianGrid vertical={false} stroke='var(--grid)' />
          <XAxis
            dataKey='month'
            tick={tick}
            tickLine={false}
            axisLine={{ stroke: 'var(--grid)' }}
          />
          <YAxis
            tick={tick}
            tickLine={false}
            axisLine={false}
            width={32}
          />
          <Tooltip
            {...tooltip}
            cursor={{ fill: 'var(--muted)', opacity: 0.5 }}
            formatter={(v, name) => [`${v}만 원`, name]}
          />
          <Bar dataKey='kt' name='kt cloud' fill='var(--series-1)' radius={[4, 4, 0, 0]} isAnimationActive={false} />
          <Bar dataKey='aws' name='AWS' fill='var(--series-2)' radius={[4, 4, 0, 0]} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}
