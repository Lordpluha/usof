import { Button, ScrollArea, Separator } from '@shared/ui'
import { Bell, Check, Loader2 } from 'lucide-react'
import { useMarkAllAsRead, useNotifications } from '../hooks'
import { NotificationItem } from './NotificationItem'

export const NotificationList = ({ limit = 10, showMarkAllRead = true }) => {
  const { data: notifications, isLoading, error } = useNotifications({ limit })
  const markAllAsRead = useMarkAllAsRead()

  const handleMarkAllAsRead = () => {
    markAllAsRead.mutate()
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-6 w-6 animate-spin" />
        <span className="ml-2 text-sm text-muted-foreground">Loading...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center p-8">
        <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">Loading Error</h3>
        <p className="text-sm text-muted-foreground">
          Failed to load notifications
        </p>
      </div>
    )
  }

  const notificationList = notifications?.notifications || notifications || []
  const unreadCount = notificationList.filter(n => !n.is_read).length

  if (notificationList.length === 0) {
    return (
      <div className="text-center p-8">
        <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-lg font-semibold mb-2">No notifications</h3>
        <p className="text-sm text-muted-foreground">
          There are no notifications yet.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Title с кнопкой "Отметить все как прочитанные" */}
      {showMarkAllRead && unreadCount > 0 && (
        <>
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">
              Notifications ({unreadCount})
            </h3>
            <Button
              variant="outline"
              size="sm"
              onClick={handleMarkAllAsRead}
              disabled={markAllAsRead.isPending}
            >
              <Check className="h-4 w-4 mr-2" />
              Mark all as read
            </Button>
          </div>
          <Separator />
        </>
      )}

      {/* Список уведомлений */}
      <ScrollArea className="h-96">
        <div className="space-y-2">
          {notificationList.map((notification) => (
            <NotificationItem
              key={notification.id}
              notification={notification}
            />
          ))}
        </div>
      </ScrollArea>
    </div>
  )
}