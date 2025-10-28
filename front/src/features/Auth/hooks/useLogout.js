import { ROUTES } from '@app/routes'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { authApi } from '../api'
import { MiddlewareGuards } from '../lib'

/**
 * Хук для логики выхода из системы
 */
export const useLogout = () => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const logoutMutation = useMutation({
    mutationFn: async () => {
      return authApi.logout()
    },
    onSuccess: () => {
      // Очищаем кэш middleware guards
      MiddlewareGuards.clearCache()

      // Очищаем все кэшированные данные
      queryClient.clear()

      toast.success('Successfully logged out!')
      navigate(ROUTES.AUTH.LOGIN, { replace: true })
    },
    onError: (error) => {
      console.error('Logout failed:', error)

      // Даже при ошибке очищаем локальные данные
      MiddlewareGuards.clearCache()
      queryClient.clear()

      toast.success('Logged out!')
      navigate(ROUTES.AUTH.LOGIN, { replace: true })
    },
  })

  return {
    logout: logoutMutation.mutate,
    isLoggingOut: logoutMutation.isPending,
    logoutError: logoutMutation.error,
    isSuccess: logoutMutation.isSuccess,
  }
}