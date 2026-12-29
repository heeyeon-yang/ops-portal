import { Outlet } from '@tanstack/react-router'
import { getCookie } from '@/lib/cookies'
import { LayoutProvider } from '@/context/layout-provider'
import { SearchProvider } from '@/context/search-provider'
import { ViewProvider } from '@/context/view-provider'
import { SidebarInset, SidebarProvider } from '@/components/ui/sidebar'
import { AppSidebar } from './app-sidebar'

export function AppLayout() {
  return (
    <SearchProvider>
      <LayoutProvider>
        <ViewProvider>
          <SidebarProvider defaultOpen={getCookie('sidebar_state') !== 'false'}>
            <AppSidebar />
            <SidebarInset className='@container/content min-w-0'>
              <Outlet />
            </SidebarInset>
          </SidebarProvider>
        </ViewProvider>
      </LayoutProvider>
    </SearchProvider>
  )
}
