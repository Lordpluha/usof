import { NotificationApi } from '@entities/Notification'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { authApi } from '../api'
import { useAuth } from './useAuth'

/**
 * Хук для получения статуса 2FA
 */
export const use2FAStatus = () => {
  return useQuery({
    queryKey: ['2fa-status'],
    queryFn: () => authApi.get2FAStatus(),
    staleTime: 5 * 60 * 1000, // 5 минут
  })
}

/**
 * Хук для настройки 2FA
 */
export const useSetup2FA = () => {
  return useMutation({
    mutationFn: (password) => authApi.setup2FA(password),
  })
}

/**
 * Хук для включения 2FA
 */
export const useEnable2FA = () => {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: ({ token, password }) => authApi.enable2FA(token, password),
    onSuccess: async () => {
      // Обновляем статус 2FA после включения
      queryClient.invalidateQueries({ queryKey: ['2fa-status'] })
      queryClient.invalidateQueries({ queryKey: ['user'] })

      // Создаем уведомление о включении 2FA
      if (user?.id) {
        try {
          await NotificationApi.create({
            userId: user.id,
            type: 'success',
            title: '2FA включена',
            message: 'Двухфакторная аутентификация была успешно включена для вашего аккаунта.',
          })
        } catch (error) {
          console.error('Failed to create 2FA enable notification:', error)
        }
      }
    },
  })
}

/**
 * Хук для отключения 2FA
 */
export const useDisable2FA = () => {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return useMutation({
    mutationFn: (password) => authApi.disable2FA(password),
    onSuccess: async () => {
      // Обновляем статус 2FA после отключения
      queryClient.invalidateQueries({ queryKey: ['2fa-status'] })
      queryClient.invalidateQueries({ queryKey: ['user'] })

      // Создаем уведомление о отключении 2FA
      if (user?.id) {
        try {
          await NotificationApi.create({
            userId: user.id,
            type: 'info',
            title: '2FA отключена',
            message: 'Двухфакторная аутентификация была отключена для вашего аккаунта.',
          })
        } catch (error) {
          console.error('Failed to create 2FA disable notification:', error)
        }
      }
    },
  })
}

/**
 * Хук для верификации 2FA токена
 */
export const useVerify2FA = () => {
  return useMutation({
    mutationFn: (token) => authApi.verify2FA(token),
  })
}