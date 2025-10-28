import { BaseApi } from '@shared/api'

/**
 * API для работы с уведомлениями
 */
class NotificationApiClass extends BaseApi {
  /**
   * Create новое уведомление
   */
  async create(notificationData) {
    try {
      const response = await this.post('/notifications', notificationData)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to create notification')
      }

      return response.json()
    } catch (error) {
      console.error('Error creating notification:', error)
      throw error
    }
  }

  /**
   * Получить все уведомления пользователя
   */
  async getNotifications(params = {}) {
    try {
      const queryString = new URLSearchParams(params).toString()
      const url = queryString ? `/notifications?${queryString}` : '/notifications'

      const response = await this.get(url)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to fetch notifications')
      }

      return response.json()
    } catch (error) {
      console.error('Error fetching notifications:', error)
      throw error
    }
  }

  /**
   * Получить количество непрочитанных уведомлений
   */
  async getUnreadCount() {
    try {
      const response = await this.get('/notifications/stats')

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to fetch unread count')
      }

      const stats = await response.json()
      return { count: stats.unread || 0 }
    } catch (error) {
      console.error('Error fetching unread count:', error)
      throw error
    }
  }

  /**
   * Отметить уведомление как прочитанное
   */
  async markAsRead(notificationId) {
    try {
      const response = await this.patch('/notifications/read', {
        notification_ids: [notificationId]
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to mark notification as read')
      }

      return response.json()
    } catch (error) {
      console.error('Error marking notification as read:', error)
      throw error
    }
  }

  /**
   * Отметить все уведомления как прочитанные
   */
  async markAllAsRead() {
    try {
      const response = await this.patch('/notifications/read-all')

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to mark all notifications as read')
      }

      return response.json()
    } catch (error) {
      console.error('Error marking all notifications as read:', error)
      throw error
    }
  }

  /**
   * Delete уведомление
   */
  async deleteNotification(notificationId) {
    try {
      const response = await this.delete(`/notifications/${notificationId}`)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to delete notification')
      }

      return response.json()
    } catch (error) {
      console.error('Error deleting notification:', error)
      throw error
    }
  }
}

export const NotificationApi = new NotificationApiClass(import.meta.env.VITE_API_URL)