import { ChevronDown } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible'
import { useLocalStorage } from '@/hooks/useLocalStorage'
import { cn } from '@/lib/utils'
import { NavigationGroup, getNavGroupStorageKey } from '@/components/sidebar/sidebarNavigationData'

interface MobileNavGroupProps {
  group: NavigationGroup
  onNavigate: () => void
}

const MobileNavGroup = ({ group, onNavigate }: MobileNavGroupProps) => {
  const [isOpen, setIsOpen] = useLocalStorage<boolean>(getNavGroupStorageKey(group.label), true)

  const hasActiveItem = group.items.some(item => item.isActive)
  const isHeaderHighlighted = !isOpen && hasActiveItem

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen} className='space-y-3'>
      <h3>
        <CollapsibleTrigger
          className={cn(
            'flex w-full items-center justify-between px-2 min-h-[44px] text-xs font-semibold tracking-wider uppercase',
            isHeaderHighlighted ? 'text-blue-600' : 'text-gray-400'
          )}>
          {group.label}
          <ChevronDown
            className={cn('w-4 h-4 transition-transform duration-200', isOpen ? '' : '-rotate-90')}
          />
        </CollapsibleTrigger>
      </h3>

      <CollapsibleContent className='space-y-1'>
        {group.items.map(item => (
          <Link
            key={item.title}
            to={item.url}
            onClick={onNavigate}
            className={cn(
              'flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 min-h-[44px]',
              item.isActive
                ? 'bg-blue-50 text-blue-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
            )}>
            <item.icon
              className={cn('w-5 h-5', item.isActive ? 'text-blue-600' : 'text-gray-400')}
            />
            <span>{item.title}</span>
          </Link>
        ))}
      </CollapsibleContent>
    </Collapsible>
  )
}

export default MobileNavGroup
