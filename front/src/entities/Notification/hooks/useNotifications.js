import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { NotificationApi } from '../api'

/**
 * Хук для получения всех уведомлений
 */
export const useNotifications = (params = {}) => {
  return useQuery({
    queryKey: ['notifications', params],
    queryFn: () => NotificationApi.getNotifications(params),
    staleTime: 30000, // 30 seconds
  })
}

/**
 * Хук для получения количества непрочитанных уведомлений
 */
export const useUnreadCount = () => {
  return useQuery({
    queryKey: ['notifications', 'unread-count'],
    queryFn: () => NotificationApi.getUnreadCount(),
    staleTime: 10000, // 10 seconds
    refetchInterval: 30000, // Refetch every 30 seconds
  })
}

/**
 * Хук для отметки уведомления как прочитанного
 */
export const useMarkAsRead = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (notificationId) => NotificationApi.markAsRead(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] })
    },
    onError: (error) => {
      toast.error('Error marking notification as read', {
        description: error.message
      })
    }
  })
}

/**
 * Хук для отметки всех уведомлений как прочитанных
 */
export const useMarkAllAsRead = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: () => NotificationApi.markAllAsRead(),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] })
      toast.success('All notifications отмечены как прочитанные')
    },
    onError: (error) => {
      toast.error('Error marking all notifications as read', {
        description: error.message
      })
    }
  })
}

/**
 * Хук для удаления уведомления
 */
export const useDeleteNotification = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (notificationId) => NotificationApi.deleteNotification(notificationId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['notifications'] })
      queryClient.invalidateQueries({ queryKey: ['notifications', 'unread-count'] })
      toast.success('Message deleted successfully')
    },
    onError: (error) => {
      toast.error('Error deleting message', {
        description: error.message
      })
    }
  })
}