import { Link, useLocation } from '@tanstack/react-router'
import { Activity } from 'lucide-react'
import { menusFor, type navItems } from '@/config/nav'
import { useLayout } from '@/context/layout-provider'
import { roleName, useView } from '@/context/view-provider'
import { Badge } from '@/components/ui/badge'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/components/ui/sidebar'

function NavGroup({
  title,
  items,
}: {
  title: string
  items: readonly (typeof navItems)[number][]
}) {
  const path = useLocation({ select: (l) => l.pathname })
  const { setOpenMobile } = useSidebar()
  return (
    <SidebarGroup>
      <SidebarGroupLabel>{title}</SidebarGroupLabel>
      <SidebarMenu>
        {items.map((item) => (
          <SidebarMenuItem key={item.url}>
            <SidebarMenuButton
              asChild
              isActive={path === item.url}
              tooltip={item.title}
            >
              <Link to={item.url} onClick={() => setOpenMobile(false)}>
                <item.icon />
                <span>{item.title}</span>
                {'badge' in item && item.badge > 0 && (
                  <Badge className='ms-auto h-5 min-w-5 rounded-full px-1.5 tabular-nums'>
                    {item.badge}
                  </Badge>
                )}
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        ))}
      </SidebarMenu>
    </SidebarGroup>
  )
}

export function AppSidebar() {
  const { collapsible, variant } = useLayout()
  const { role } = useView()
  const { main, rest } = menusFor(role)
  return (
    <Sidebar collapsible={collapsible} variant={variant}>
      <SidebarHeader>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton size='lg' asChild>
              <Link to='/'>
                <div className='flex aspect-square size-8 items-center justify-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground'>
                  <Activity className='size-4' />
                </div>
                <div className='grid flex-1 text-start text-sm leading-tight'>
                  <span className='truncate font-semibold'>통합 운영 포털</span>
                  <span className='truncate text-xs text-muted-foreground'>
                    kt cloud, AWS
                  </span>
                </div>
              </Link>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>
      <SidebarContent>
        <NavGroup title={`${roleName[role]} 메뉴`} items={main} />
        <NavGroup title='다른 메뉴' items={rest} />
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
