import { ChevronDown } from 'lucide-react'
import {
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from '@/components/ui/sidebar'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { NavigationGroup, getNavGroupStorageKey } from './sidebarNavigationData'

interface SidebarNavigationGroupProps {
  group: NavigationGroup
}

const SidebarNavigationGroup = ({ group }: SidebarNavigationGroupProps) => {
  const [isOpen, setIsOpen] = useLocalStorage<boolean>(getNavGroupStorageKey(group.label), true)

  const hasActiveItem = group.items.some(item => item.isActive)
  const isHeaderHighlighted = !isOpen && hasActiveItem

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <SidebarGroup className='space-y-3'>
        <SidebarGroupLabel
          asChild
          className={`text-xs font-semibold uppercase tracking-wider px-3 ${isHeaderHighlighted ? 'text-blue-600' : 'text-gray-400'}`}>
          <CollapsibleTrigger className='flex w-full items-center justify-between cursor-pointer hover:text-gray-600'>
            {group.label}
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${isOpen ? '' : '-rotate-90'}`}
            />
          </CollapsibleTrigger>
        </SidebarGroupLabel>

        <CollapsibleContent>
          <SidebarGroupContent>
            <SidebarMenu className='space-y-1'>
              {group.items.map(item => (
                <SidebarMenuItem key={item.title} className='rounded-md'>
                  <SidebarMenuButton
                    asChild
                    isActive={item.isActive}
                    className={`
                  w-full justify-start px-3 py-2.5 text-sm font-medium rounded-md transition-all duration-200
                  hover:bg-gray-50 hover:text-gray-900
                  ${item.isActive ? 'bg-blue-50 text-blue-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'}
                `}>
                    <a href={item.url} className='flex items-center space-x-3'>
                      <item.icon
                        className={`w-4 h-4 ${item.isActive ? 'text-blue-600' : 'text-gray-400'}`}
                      />
                      <span className='truncate'>{item.title}</span>
                    </a>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </CollapsibleContent>
      </SidebarGroup>
    </Collapsible>
  )
}

export default SidebarNavigationGroup
