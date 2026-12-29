import { createContext, useContext, useState } from 'react'
import { getCookie, setCookie } from '@/lib/cookies'
import type { Mall } from '@/data/mock'

export type Role = 'infra' | 'dev' | 'exec'
export type MallFilter = 'all' | Mall

export const roleName: Record<Role, string> = {
  infra: '인프라',
  dev: '개발자',
  exec: '경영진',
}

type View = {
  role: Role
  setRole: (role: Role) => void
  mall: MallFilter
  setMall: (mall: MallFilter) => void
}

const ViewContext = createContext<View | null>(null)

/**
 * 역할과 쇼핑몰 선택. 지금은 화면에서 고르지만,
 * 로그인을 붙이면 role은 로그인 정보에서 받아야 한다.
 */
export function ViewProvider({ children }: { children: React.ReactNode }) {
  const [role, _setRole] = useState<Role>(() => {
    const saved = getCookie('ops_role')
    return saved && saved in roleName ? (saved as Role) : 'infra'
  })
  const [mall, setMall] = useState<MallFilter>('all')
  const setRole = (next: Role) => {
    setCookie('ops_role', next)
    _setRole(next)
  }
  return (
    <ViewContext value={{ role, setRole, mall, setMall }}>
      {children}
    </ViewContext>
  )
}

export function useView() {
  const view = useContext(ViewContext)
  if (!view) throw new Error('useView must be used within a ViewProvider')
  return view
}
