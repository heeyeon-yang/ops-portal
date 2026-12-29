import { useNavigate } from '@tanstack/react-router'
import { navItems } from '@/config/nav'
import { useSearch } from '@/context/search-provider'
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command'

export function CommandMenu() {
  const navigate = useNavigate()
  const { open, setOpen } = useSearch()
  return (
    <CommandDialog
      modal
      open={open}
      onOpenChange={setOpen}
      title='메뉴 검색'
      description='이동할 메뉴를 찾아요'
    >
      <CommandInput placeholder='메뉴 이름을 입력하세요' />
      <CommandList>
        <CommandEmpty>찾는 메뉴가 없어요.</CommandEmpty>
        <CommandGroup heading='메뉴'>
          {navItems.map((item) => (
            <CommandItem
              key={item.url}
              value={item.title}
              onSelect={() => {
                setOpen(false)
                navigate({ to: item.url })
              }}
            >
              <item.icon /> {item.title}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  )
}
