import { cn } from '@shared/lib'
import { Button, Card, CardContent } from '@shared/ui'
import { formatDistanceToNow } from 'date-fns'
import { ru } from 'date-fns/locale'
import { Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router'
import { useDeleteNotification, useMarkAsRead } from '../hooks'

const getNotificationTitle = (notification) => {
  switch (notification.type) {
    case 'comment':
      return `${notification.sender_name} commented on your post`
    case 'like':
      return `${notification.sender_name} liked your post`
    case 'follow':
      return `${notification.sender_name} subscribed to you`
    case 'mention':
      return `${notification.sender_name} mentioned you`
    default:
      return notification.title || 'New notification'
  }
}

export const NotificationItem = ({ notification, className, ...props }) => {
  const navigate = useNavigate()
  const markAsRead = useMarkAsRead()
  const deleteNotification = useDeleteNotification()

  const handleDelete = (e) => {
    e.stopPropagation()
    deleteNotification.mutate(notification.id)
  }

  const handleClick = () => {
    // Отмечаем уведомление как прочитанное при клике
    if (!notification.is_read) {
      markAsRead.mutate(notification.id)
    }

    // Если есть ссылка на пост, переходим к нему
    if (notification.post_id) {
      navigate(`/posts/${notification.post_id}`)
    }
  }

  return (
    <Card
      onClick={handleClick}
      className={cn(
        "transition-all duration-200 hover:shadow-md cursor-pointer",
        !notification.is_read && "bg-blue-50 border-blue-200",
        markAsRead.isPending && "opacity-50 pointer-events-none",
        className
      )}
      {...props}
    >
      <CardContent>
        <div className="flex items-start gap-3">
          {/* Content уведомления */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="text-sm font-medium text-foreground">
                    {getNotificationTitle(notification)}
                  </h4>
                  {!notification.is_read && (
                    <div className="w-2 h-2 bg-blue-500 rounded-full flex-shrink-0" />
                  )}
                </div>

                {notification.message && (
                  <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                    {notification.message}
                  </p>
                )}

                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span>
                    {formatDistanceToNow(new Date(notification.created_at), {
                      addSuffix: true,
                      locale: ru
                    })}
                  </span>

                  {notification.post_title && (
                    <span className="truncate">
                      in post: {notification.post_title}
                    </span>
                  )}
                </div>
              </div>

              {/* Действия */}
              <div className="flex flex-col items-center gap-1 flex-shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 w-8 p-0 text-muted-foreground hover:text-destructive"
                  onClick={handleDelete}
                  disabled={deleteNotification.isPending}
                  title="Delete notification"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}