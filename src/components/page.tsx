import {
  roleName,
  useView,
  type MallFilter,
  type Role,
} from '@/context/view-provider'
import { NOW } from '@/data/mock'
import { Header } from '@/components/layout/header'
import { Main } from '@/components/layout/main'
import { Search } from '@/components/search'
import { ThemeSwitch } from '@/components/theme-switch'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs'

export function Page({
  title,
  mallFilter = false,
  children,
}: {
  title: string
  mallFilter?: boolean
  children: React.ReactNode
}) {
  const { role, setRole, mall, setMall } = useView()
  return (
    <>
      <Header>
        <Badge variant='outline' className='text-muted-foreground max-sm:hidden'>
          예시 데이터
        </Badge>
        <div className='ms-auto flex items-center gap-2'>
          <Search className='max-sm:hidden' />
          <Select value={role} onValueChange={(v) => setRole(v as Role)}>
            <SelectTrigger size='sm' aria-label='역할' className='w-28'>
              <SelectValue />
            </SelectTrigger>
            <SelectContent align='end'>
              {Object.entries(roleName).map(([key, name]) => (
                <SelectItem key={key} value={key}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <ThemeSwitch />
        </div>
      </Header>
      <Main fluid className='space-y-4 pt-2'>
        <div className='flex flex-wrap items-center justify-between gap-3'>
          <div className='flex items-baseline gap-3'>
            <h1 className='text-2xl font-bold tracking-tight'>{title}</h1>
            <span className='text-sm text-muted-foreground'>
              오늘 {NOW} 기준
            </span>
          </div>
          {mallFilter && (
            <Tabs value={mall} onValueChange={(v) => setMall(v as MallFilter)}>
              <TabsList>
                <TabsTrigger value='all'>전체</TabsTrigger>
                <TabsTrigger value='domestic'>국내몰</TabsTrigger>
                <TabsTrigger value='global'>글로벌몰</TabsTrigger>
              </TabsList>
            </Tabs>
          )}
        </div>
        {children}
      </Main>
    </>
  )
}
