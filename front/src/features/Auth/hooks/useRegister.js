import { ROUTES } from '@app/routes'
import { getDetailedErrorMessage } from '@shared/lib'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { authApi } from '../api'

/**
 * Хук для логики регистрации
 */
export const useRegister = () => {
  const navigate = useNavigate()

  const registerMutation = useMutation({
    mutationFn: async (userData) => {
      return authApi.register(userData)
    },
    onSuccess: () => {
      toast.success('Registration successful! Please log in.')
      navigate(ROUTES.AUTH.LOGIN, { replace: true })
    },
    onError: (error) => {
      console.error('Registration failed:', error)

      // Используем утилиту для получения детального сообщения об ошибке
      const errorMessage = getDetailedErrorMessage(error)
      toast.error(errorMessage)
    },
  })

  return {
    register: registerMutation.mutate,
    registerAsync: registerMutation.mutateAsync,
    isRegistering: registerMutation.isPending,
    registerError: registerMutation.error,
    isSuccess: registerMutation.isSuccess,
  }
}