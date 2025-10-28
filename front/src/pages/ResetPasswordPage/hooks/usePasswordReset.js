import { authApi } from '@features/Auth'
import { useMutation } from '@tanstack/react-query'

/**
 * Хук для отправки кода восстановления пароля на email
 */
export const useRequestPasswordReset = () => {
  return useMutation({
    mutationFn: async (email) => {
      return await authApi.requestPasswordReset(email)
    }
  })
}

/**
 * Хук для подтверждения сброса пароля с помощью кода
 */
export const useConfirmPasswordReset = () => {
  return useMutation({
    mutationFn: async ({ code, password }) => {
      return await authApi.confirmPasswordReset(code, password)
    }
  })
}