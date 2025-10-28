import { ROUTES } from '@app/routes'
import { getDetailedErrorMessage } from '@shared/lib'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { authApi } from '../api'
import { MiddlewareGuards } from '../lib'

/**
 * Хук для логики входа в систему
 */
export const useLogin = () => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()

  const loginMutation = useMutation({
    mutationFn: async (credentials) => {
      const data = await authApi.login(credentials)
      return data
    },
    onSuccess: () => {
      toast.success('Successfully logged in!')

      // Очищаем кэш middleware guards для немедленного обновления
      MiddlewareGuards.clearCache()

      // Принудительно обновляем данные пользователя
      queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })

      // Используем navigate для клиентского перенаправления
      const redirectTo = location?.state?.from?.pathname || ROUTES.POSTS.INDEX
      navigate(redirectTo, { replace: true })
    },
    onError: (error) => {
      // Проверяем, требуется ли 2FA
      if (error.status === 422 && error.details?.requires2FA) {
        // Не показываем toast ошибки для 2FA
        return
      }

      console.error('Login failed:', error)

      // Используем утилиту для получения детального сообщения об ошибке
      const errorMessage = getDetailedErrorMessage(error)
      toast.error(errorMessage)
    },
  })

  return {
    login: loginMutation.mutate,
    loginAsync: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    loginError: loginMutation.error,
    isSuccess: loginMutation.isSuccess,
    requires2FA: loginMutation.error?.status === 422 && loginMutation.error?.details?.requires2FA,
  }
}