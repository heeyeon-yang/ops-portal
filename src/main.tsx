import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import {
  createHashHistory,
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from '@tanstack/react-router'
import { ThemeProvider } from '@/context/theme-provider'
import { AppLayout } from '@/components/layout/app-layout'
import { Analysis } from '@/features/analysis'
import { Costs } from '@/features/costs'
import { Deployments } from '@/features/deployments'
import { Home } from '@/features/home'
import { Incidents } from '@/features/incidents'
import { Infra } from '@/features/infra'
import { Logs } from '@/features/logs'
import { Malls } from '@/features/malls'
import './styles/index.css'

const root = createRootRoute({ component: AppLayout })
const page = <P extends string>(path: P, component: () => React.JSX.Element) =>
  createRoute({ getParentRoute: () => root, path, component })

const router = createRouter({
  routeTree: root.addChildren([
    page('/', Home),
    page('/malls', Malls),
    page('/infra', Infra),
    page('/incidents', Incidents),
    page('/logs', Logs),
    page('/deployments', Deployments),
    page('/analysis', Analysis),
    page('/costs', Costs),
  ]),
  // 주소가 /#/infra 모양이라 정적 파일 서버 어디에 올려도 새로고침이 된다.
  history:
    import.meta.env.MODE === 'preview'
      ? createMemoryHistory({ initialEntries: ['/'] })
      : createHashHistory(),
  notFoundMode: 'root',
})

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ThemeProvider>
      <RouterProvider router={router} />
    </ThemeProvider>
  </StrictMode>
)
