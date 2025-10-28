import { Badge, Button, DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@shared/ui'
import { Bell } from 'lucide-react'
import { useUnreadCount } from '../hooks'
import { NotificationList } from './NotificationList'

export const NotificationDropdown = () => {
  const { data: unreadData } = useUnreadCount()
  const unreadCount = unreadData?.count || 0

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="relative">
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge
              variant="destructive"
              className="absolute -top-1 -right-1 h-5 w-5 rounded-full p-0 text-xs flex items-center justify-center"
            >
              {unreadCount > 99 ? '99+' : unreadCount}
            </Badge>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-96 p-0">
        <div className="p-4">
          <NotificationList limit={5} showMarkAllRead={unreadCount > 0} />
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}