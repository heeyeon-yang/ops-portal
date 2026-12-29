# 통합 운영 포털

KT Cloud 실무 프로젝트 2팀의 운영 화면 시안입니다. 국내몰(kt cloud)과 글로벌몰(AWS)의 상태, 장애, 로그, 배포, AI 분석, 비용을 왼쪽 메뉴로 나눠 한곳에서 봅니다.

화면의 숫자와 장애 기록은 모두 예시입니다. 실제 서버, Jira, Slack, Grafana에는 아직 연결되어 있지 않습니다.

## 실행

Node.js 22 이상이 필요합니다.

```bash
npm install
npm run dev
```

배포용 파일은 `npm run build`로 만들고, 결과는 `dist` 폴더에 생깁니다. 정적 파일이라 Nginx에 그대로 올리면 됩니다.

## 메뉴

| 메뉴 | 내용 | 연결할 곳 |
| --- | --- | --- |
| 홈 | 진행 중인 장애, 역할별 숫자 4개, 서비스 현황, 애플리케이션, 핵심 지표 | Prometheus, Loki |
| 쇼핑몰 | 두 쇼핑몰의 주문과 결제 비교, 이관 전후 비교 | Prometheus |
| 인프라 | kt cloud 서버, AWS 자원, 서울과 AWS 연결 | Prometheus, CloudWatch |
| 장애 | 장애 목록과 처리 과정 | Jira INC |
| 로그 | 로그 검색 | Loki |
| 배포 | 배포 기록 | GitLab |
| AI 분석 | 추정 원인, 근거, 추천 조치 | AI팀 분석 결과, Slack |
| 비용 | 월별 비용과 남은 예산 | AWS Cost Explorer, kt cloud 청구 내역 |

오른쪽 위에서 역할(인프라, 개발자, 경영진)을 바꾸면 홈의 숫자 4개와 메뉴 순서가 바뀝니다.

## 고치는 곳

- 메뉴 이름, 순서, 역할별 메뉴: `src/config/nav.ts`
- 예시 데이터: `src/data/mock.ts` (항목마다 어디서 가져올 값인지 주석이 있습니다)
- 화면: `src/features` 아래 메뉴별 파일
- 색과 글꼴: `src/styles/theme.css`

## Grafana 패널 넣기

1. `.env` 파일에 `VITE_GRAFANA_URL=https://<Grafana 주소>`를 적습니다.
2. Grafana 설정에서 `allow_embedding = true`로 바꿉니다.
3. 바꿀 `<Panel>`에 `grafana='d-solo/<uid>/<이름>?orgId=1&panelId=2'`를 넣습니다.

두 값이 모두 있을 때만 예시 차트 대신 Grafana 패널이 나옵니다. 실제 Grafana로는 아직 시험하지 않았습니다.

## 남은 일

- 로그인: 지금은 역할을 화면에서 고릅니다. 실제로 쓸 때는 로그인 정보에서 역할을 받아야 합니다.
- API 서버: Jira, GitLab, AWS 토큰은 브라우저에 둘 수 없으므로 값을 대신 받아 오는 작은 서버가 필요합니다. `VITE_`로 시작하는 환경 변수에는 토큰을 넣지 않습니다.
- 추천 조치 승인은 Slack에서 하고, 이 화면은 상태만 보여 줍니다.

## 출처

레이아웃과 기본 컴포넌트는 [Shadcn Admin](https://github.com/satnaing/shadcn-admin)(MIT)에서 가져와 필요한 부분만 남겼습니다. 라이선스는 `LICENSE-shadcn-admin`에 있습니다.
