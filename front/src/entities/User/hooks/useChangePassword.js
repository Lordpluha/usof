import { NotificationApi } from '@entities/Notification'
import { useAuth } from '@features/Auth'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { UserApi } from '../api'

/**
 * Хук для изменения пароля
 */
export const useChangePassword = () => {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: (passwordData) => UserApi.changePassword(passwordData),
    onSuccess: async () => {
      toast.success('Password successfully changed!', {
        description: 'Your password has been updated. Use the new password to log in.',
        duration: 5000,
      })

      // Создаем уведомление о смене пароля
      if (user?.id) {
        try {
          await NotificationApi.create({
            userId: user.id,
            type: 'success',
            title: 'Password changed',
            message: 'Your password has been successfully changed.',
          })
        } catch (error) {
          console.error('Failed to create password change notification:', error)
        }
      }

      // Инвалидируем кеш пользователя, если нужно
      queryClient.invalidateQueries({ queryKey: ['user'] })
    },
    onError: (error) => {
      console.error('Password change error:', error)

      // Более детальные сообщения об ошибках
      let errorMessage = 'Error changing password'
      let errorDescription = 'Please try again'

      if (error.message.includes('current password')) {
        errorMessage = 'Incorrect current password'
        errorDescription = 'Check that the current password is correct'
      } else if (error.message.includes('weak password')) {
        errorMessage = 'Weak password'
        errorDescription = 'Password must be at least 8 characters long and include uppercase letters and numbers'
      } else if (error.message.includes('same password')) {
        errorMessage = 'New password is the same as current'
        errorDescription = 'Please choose a different password'
      } else if (error.message.includes('rate limit')) {
        errorMessage = 'Too many attempts'
        errorDescription = 'Please wait a few minutes before trying again'
      }

      toast.error(errorMessage, {
        description: errorDescription,
        duration: 5000,
      })

      throw error // Пробрасываем ошибку для обработки в компоненте
    },
  })
}