import { analyses } from '@/data/mock'
import { Page } from '@/components/page'
import { Panel } from '@/components/panel'
import { StatusTag } from '@/components/status'

export function Analysis() {
  return (
    <Page title='AI 분석'>
      {analyses.map((a) => (
        <Panel
          key={a.id}
          title={a.title}
          note={`${a.incident}, ${a.time} 분석`}
          action={
            <StatusTag
              status={a.state === '승인 대기' ? 'warn' : 'good'}
              label={a.state}
            />
          }
        >
          <dl className='grid gap-x-6 gap-y-4 text-sm @3xl/content:grid-cols-3'>
            <div>
              <dt className='mb-1 font-semibold'>추정 원인</dt>
              <dd>{a.cause}</dd>
            </div>
            <div>
              <dt className='mb-1 font-semibold'>근거</dt>
              <dd>
                <ul className='list-disc space-y-1 ps-4'>
                  {a.evidence.map((e) => (
                    <li key={e}>{e}</li>
                  ))}
                </ul>
              </dd>
            </div>
            <div>
              <dt className='mb-1 font-semibold'>추천 조치</dt>
              <dd>
                {a.action}
                {a.state === '승인 대기' && (
                  <p className='mt-1 text-muted-foreground'>
                    Slack #incident에서 담당자가 승인하면 실행돼요.
                  </p>
                )}
              </dd>
            </div>
          </dl>
        </Panel>
      ))}
    </Page>
  )
}
