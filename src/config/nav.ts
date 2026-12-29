import {
  Coins,
  FileText,
  House,
  Rocket,
  Server,
  ShoppingBag,
  Sparkles,
  TriangleAlert,
} from 'lucide-react'
import type { Role } from '@/context/view-provider'
import { analyses, incidents } from '@/data/mock'

const open = incidents.filter((i) => i.state !== '해결').length
const waiting = analyses.filter((a) => a.state === '승인 대기').length

export const navItems = [
  { title: '홈', url: '/', icon: House },
  { title: '쇼핑몰', url: '/malls', icon: ShoppingBag },
  { title: '인프라', url: '/infra', icon: Server },
  { title: '장애', url: '/incidents', icon: TriangleAlert, badge: open },
  { title: '로그', url: '/logs', icon: FileText },
  { title: '배포', url: '/deployments', icon: Rocket },
  { title: 'AI 분석', url: '/analysis', icon: Sparkles, badge: waiting },
  { title: '비용', url: '/costs', icon: Coins },
] as const

export type NavUrl = (typeof navItems)[number]['url']

/** 역할별로 위에 먼저 보여줄 메뉴. 나머지는 아래 묶음에 그대로 나온다. */
export const roleMenus: Record<Role, NavUrl[]> = {
  infra: ['/', '/infra', '/incidents', '/analysis'],
  dev: ['/', '/malls', '/deployments', '/logs'],
  exec: ['/', '/costs', '/malls'],
}

export function menusFor(role: Role) {
  const first = roleMenus[role]
  return {
    main: first.map((url) => navItems.find((n) => n.url === url)!),
    rest: navItems.filter((n) => !first.includes(n.url)),
  }
}
