/**
 * 화면에 나오는 숫자는 모두 이 파일의 예시 값이다.
 * 실제 값으로 바꿀 때는 주석에 적힌 곳에서 가져와 같은 모양으로 넘기면 된다.
 */

export type Mall = 'domestic' | 'global'
export type Status = 'good' | 'warn' | 'crit'

export const mallName: Record<Mall, string> = {
  domestic: '국내몰',
  global: '글로벌몰',
}
export const mallPlace: Record<Mall, string> = {
  domestic: 'kt cloud',
  global: 'AWS',
}

const N = 37 // 09:00부터 12:00까지 5분 간격
const DEPLOY = 26 // 11:10 글로벌몰 배포
export const DEPLOY_TIME = '11:10'
export const NOW = '12:00'

const label = (i: number) => {
  const m = 9 * 60 + i * 5
  return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`
}
const wave = (i: number, seed: number) =>
  Math.sin(i * 0.9 + seed) * 0.6 + Math.sin(i * 0.37 + seed * 2) * 0.4

export type Point = {
  time: string
  orders: number
  lastWeek: number
  latency: number
  success: number
  errors: number
}

/** Prometheus: 앱의 /metrics (주문 수, 성공 수, 응답 시간 히스토그램) */
export const series: Record<Mall, Point[]> = {
  domestic: Array.from({ length: N }, (_, i) => ({
    time: label(i),
    orders: Math.round(62 + i * 0.9 + wave(i, 1) * 6),
    lastWeek: Math.round(58 + i * 0.7 + wave(i, 4) * 5),
    latency: Math.round(182 + wave(i, 2) * 14),
    success: +(99.8 + wave(i, 3) * 0.08).toFixed(2),
    errors: Math.max(0, Math.round(1 + wave(i, 5))),
  })),
  global: Array.from({ length: N }, (_, i) => {
    const after = Math.max(0, i - DEPLOY)
    const hit = Math.min(1, after / 4)
    return {
      time: label(i),
      orders: Math.round(48 + i * 0.6 + wave(i, 6) * 5 - hit * 14),
      lastWeek: Math.round(45 + i * 0.6 + wave(i, 7) * 4),
      latency: Math.round(228 + wave(i, 8) * 16 + hit * 390),
      success: +(99.7 + wave(i, 9) * 0.1 - hit * 1.6).toFixed(2),
      errors: Math.max(0, Math.round(1 + wave(i, 10) + hit * 11)),
    }
  }),
}

/** Prometheus: 결제수단별 결제 성공 수 / 시도 수 */
export const payments: Record<Mall, { name: string; rate: number }[]> = {
  domestic: [
    { name: '신용카드', rate: 99.7 },
    { name: '네이버페이', rate: 99.9 },
    { name: '카카오페이', rate: 99.8 },
    { name: '계좌이체', rate: 99.1 },
  ],
  global: [
    { name: 'Visa', rate: 98.4 },
    { name: 'Mastercard', rate: 98.2 },
    { name: 'PayPal', rate: 97.6 },
    { name: 'Apple Pay', rate: 98.8 },
  ],
}

/** Loki: 주문 완료 로그를 상품별로 집계 */
export const topProducts: { name: string; mall: Mall; count: number }[] = [
  { name: '수분 진정 토너 300ml', mall: 'domestic', count: 412 },
  { name: 'Glow Serum 50ml', mall: 'global', count: 388 },
  { name: '데일리 선크림 SPF50+', mall: 'domestic', count: 301 },
  { name: 'Barrier Cream 80ml', mall: 'global', count: 214 },
  { name: '약산성 클렌징폼', mall: 'domestic', count: 187 },
]

/** Prometheus: 경로별 응답 시간 */
export const slowApis: {
  path: string
  mall: Mall
  p95: number
  perMin: number
}[] = [
  { path: 'GET /products/popular', mall: 'global', p95: 1840, perMin: 620 },
  { path: 'POST /orders', mall: 'global', p95: 912, perMin: 58 },
  { path: 'GET /products/:id', mall: 'global', p95: 344, perMin: 910 },
  { path: 'POST /orders', mall: 'domestic', p95: 236, perMin: 94 },
  { path: 'GET /products', mall: 'domestic', p95: 171, perMin: 1240 },
]

/** Prometheus: node_exporter, blackbox_exporter */
export const servers: {
  name: string
  role: string
  cpu: number
  mem: number
  disk: number
  status: Status
}[] = [
  { name: 'lb', role: '로드밸런서', cpu: 18, mem: 34, disk: 21, status: 'good' },
  { name: 'app-domestic', role: '국내몰', cpu: 46, mem: 61, disk: 38, status: 'good' },
  { name: 'mq', role: 'RabbitMQ', cpu: 12, mem: 41, disk: 27, status: 'good' },
  { name: 'db', role: 'PostgreSQL', cpu: 39, mem: 72, disk: 81, status: 'warn' },
  { name: 'mon', role: '모니터링', cpu: 27, mem: 58, disk: 64, status: 'good' },
  { name: 'dify', role: '챗봇', cpu: 33, mem: 66, disk: 45, status: 'good' },
  { name: 'mgmt', role: '관리', cpu: 6, mem: 22, disk: 19, status: 'good' },
]

/** Grafana의 CloudWatch 데이터 소스, EKS 안의 수집기 */
export const awsResources: {
  name: string
  kind: string
  detail: string
  status: Status
}[] = [
  { name: 'global-eks', kind: 'EKS', detail: '노드 3대, 파드 14개 실행 중', status: 'good' },
  { name: 'global-aurora', kind: 'Aurora', detail: 'CPU 91%, 연결 184개', status: 'crit' },
  { name: 'global-alb', kind: 'ALB', detail: '5xx 분당 12건', status: 'warn' },
  { name: 'order-queue', kind: 'SQS', detail: '대기 메시지 36개', status: 'good' },
]

/** 핵심 지표: 두 환경에서 하나씩만 고른 값 */
export const coreMetrics: {
  name: string
  value: string
  limit: string
  status: Status
  mall?: Mall
}[] = [
  { name: 'Aurora CPU', value: '91%', limit: '기준 80%', status: 'crit', mall: 'global' },
  { name: '주문 DB 디스크', value: '81%', limit: '기준 80%', status: 'warn', mall: 'domestic' },
  { name: 'DB 연결 수', value: '112개', limit: '최대 200개', status: 'good', mall: 'domestic' },
  { name: '상품 DB 복제 지연', value: '0.8초', limit: '기준 5초', status: 'good' },
  { name: '서울과 AWS VPN', value: '연결됨', limit: '지연 142ms', status: 'good' },
]

/** blackbox_exporter: 최근 24시간, 한 칸이 30분 */
export const linkHistory: Status[] = Array.from({ length: 48 }, (_, i) =>
  i === 17 ? 'crit' : i === 16 || i === 18 ? 'warn' : 'good'
)

export type IncidentState = '발생' | '대응 중' | '해결'
export type Incident = {
  id: string
  title: string
  mall: Mall
  state: IncidentState
  team: string
  opened: string
  duration: string
  impact: number
  cause: string
  timeline: { time: string; text: string }[]
}

/** Jira API: INC 스페이스 */
export const incidents: Incident[] = [
  {
    id: 'INC-12',
    title: '[글로벌몰] 주문 지연, 성공률 98.1%',
    mall: 'global',
    state: '대응 중',
    team: '클라우드팀',
    opened: '오늘 11:18',
    duration: '42분',
    impact: 14,
    cause: '배포 직후 인기 상품 조회가 늘어 Aurora CPU가 91%까지 올라감',
    timeline: [
      { time: '11:10', text: '글로벌몰 v1.8.0 배포' },
      { time: '11:18', text: '심각 알림 발생, Jira 티켓 자동 생성' },
      { time: '11:21', text: '클라우드팀이 담당자로 지정됨' },
      { time: '11:26', text: 'AI 분석 완료: 배포 직후 같은 조회가 반복 실행됨' },
      { time: '11:48', text: '#incident에서 직전 버전으로 되돌리기 승인 대기' },
    ],
  },
  {
    id: 'INC-11',
    title: '[공통] 서울과 AWS 연결 끊김',
    mall: 'global',
    state: '해결',
    team: '시스템팀',
    opened: '어제 20:34',
    duration: '21분',
    impact: 6,
    cause: 'VPN 터널 재연결 실패, 예비 터널로 전환 후 복구',
    timeline: [
      { time: '20:34', text: '심각 알림 발생, Jira 티켓 자동 생성' },
      { time: '20:41', text: '예비 터널로 전환' },
      { time: '20:55', text: '상품 DB 복제 정상 확인, 해결로 변경' },
    ],
  },
  {
    id: 'INC-10',
    title: '[국내몰] 주문 페이지 접속 불가',
    mall: 'domestic',
    state: '해결',
    team: '시스템팀',
    opened: '12월 26일 14:02',
    duration: '9분',
    impact: 31,
    cause: '로드밸런서 설정 변경 후 상태 확인 경로가 맞지 않음',
    timeline: [
      { time: '14:02', text: '심각 알림 발생, Jira 티켓 자동 생성' },
      { time: '14:08', text: '로드밸런서 설정을 이전 값으로 되돌림' },
      { time: '14:11', text: '주문 정상 확인, 해결로 변경' },
    ],
  },
  {
    id: 'INC-9',
    title: '[국내몰] 결제 실패 증가',
    mall: 'domestic',
    state: '해결',
    team: 'AI팀',
    opened: '12월 24일 19:40',
    duration: '27분',
    impact: 4,
    cause: '결제 응답 대기 시간이 짧아 정상 결제를 실패로 처리',
    timeline: [
      { time: '19:40', text: '심각 알림 발생, Jira 티켓 자동 생성' },
      { time: '19:58', text: '대기 시간 3초에서 10초로 변경해 배포' },
      { time: '20:07', text: '결제 성공률 회복 확인, 해결로 변경' },
    ],
  },
]

export type LogLevel = 'ERROR' | 'WARN' | 'INFO'
/** Loki: OpenTelemetry Collector가 모은 로그 */
export const logs: {
  time: string
  level: LogLevel
  service: string
  mall: Mall
  text: string
}[] = [
  { time: '11:59:41', level: 'ERROR', service: 'order-api', mall: 'global', text: 'order create failed: db query timeout after 3000ms' },
  { time: '11:59:38', level: 'WARN', service: 'product-api', mall: 'global', text: 'slow query 1.84s: select popular products' },
  { time: '11:59:33', level: 'INFO', service: 'order-api', mall: 'domestic', text: 'order completed payment=card status=approved' },
  { time: '11:59:27', level: 'ERROR', service: 'order-api', mall: 'global', text: 'order create failed: db query timeout after 3000ms' },
  { time: '11:59:20', level: 'INFO', service: 'order-worker', mall: 'domestic', text: 'message consumed queue=orders elapsed=38ms' },
  { time: '11:59:12', level: 'WARN', service: 'postgres', mall: 'domestic', text: 'disk usage 81% on /var/lib/postgresql' },
  { time: '11:58:57', level: 'INFO', service: 'auth-api', mall: 'domestic', text: 'login succeeded method=password' },
  { time: '11:58:44', level: 'WARN', service: 'product-api', mall: 'global', text: 'slow query 1.79s: select popular products' },
  { time: '11:58:30', level: 'INFO', service: 'chatbot', mall: 'domestic', text: 'answer generated elapsed=2.4s' },
  { time: '11:58:12', level: 'ERROR', service: 'alb', mall: 'global', text: 'upstream returned 504 path=/orders' },
]

/** GitLab API: 파이프라인과 배포 기록 */
export const deployments: {
  version: string
  mall: Mall
  time: string
  title: string
  result: '성공' | '확인 필요' | '되돌림'
  elapsed: string
}[] = [
  { version: 'v1.8.0', mall: 'global', time: '오늘 11:10', title: '인기 상품 영역 개편', result: '확인 필요', elapsed: '4분 12초' },
  { version: 'v1.8.0', mall: 'domestic', time: '오늘 10:20', title: '인기 상품 영역 개편', result: '성공', elapsed: '3분 48초' },
  { version: 'v1.7.3', mall: 'global', time: '어제 16:05', title: '주문 재시도 처리 추가', result: '성공', elapsed: '4분 01초' },
  { version: 'v1.7.2', mall: 'domestic', time: '12월 26일 13:55', title: '장바구니 수량 오류 수정', result: '되돌림', elapsed: '3분 52초' },
  { version: 'v1.7.1', mall: 'domestic', time: '12월 24일 20:01', title: '결제 대기 시간 변경', result: '성공', elapsed: '3분 40초' },
]

/** AI팀의 로그 분석 결과. 승인은 Slack에서 받는다. */
export const analyses: {
  id: string
  incident: string
  title: string
  cause: string
  evidence: string[]
  action: string
  state: '승인 대기' | '조치 완료'
  time: string
}[] = [
  {
    id: 'A-07',
    incident: 'INC-12',
    title: '글로벌몰 주문 지연',
    cause: 'v1.8.0 배포 후 인기 상품 조회가 요청마다 반복 실행되어 DB가 느려짐',
    evidence: [
      '11:10 배포 뒤 해당 조회가 분당 40회에서 620회로 늘어남',
      'Aurora CPU가 34%에서 91%로 올라감',
      'order-api 오류 로그가 모두 DB 응답 시간 초과',
    ],
    action: '글로벌몰을 v1.7.3으로 되돌리기',
    state: '승인 대기',
    time: '오늘 11:26',
  },
  {
    id: 'A-06',
    incident: 'INC-11',
    title: '서울과 AWS 연결 끊김',
    cause: '기본 VPN 터널이 재연결되지 않음',
    evidence: ['20:33부터 터널 상태가 끊김으로 바뀜', '같은 시각 상품 DB 복제 지연이 증가함'],
    action: '예비 터널로 전환',
    state: '조치 완료',
    time: '어제 20:37',
  },
]

/** AWS Cost Explorer, kt cloud 청구 내역 (만 원) */
export const costs = [
  { month: '8월', kt: 8, aws: 0 },
  { month: '9월', kt: 12, aws: 0 },
  { month: '10월', kt: 14, aws: 3 },
  { month: '11월', kt: 15, aws: 11 },
  { month: '12월', kt: 9, aws: 16 },
]
export const budget = {
  used: costs.reduce((sum, c) => sum + c.kt + c.aws, 0),
  total: 120,
}

/** 이관 전 저장한 평소 값과 지금 값 */
export const migration = [
  { name: '평균 응답 시간', before: '312ms', after: '228ms', better: true },
  { name: '주문 성공률', before: '99.4%', after: '99.7%', better: true },
  { name: '평균 복구 시간', before: '34분', after: '19분', better: true },
]
