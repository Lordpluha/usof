import { useLogin } from '@features/Auth'
import { useState } from 'react'

export const useTwoFactorForm = ({ loginData, onSuccess, onBack }) => {
  const [isLoading, setIsLoading] = useState(false)
  const { login } = useLogin()

  const handleSubmit = async (token) => {
    if (!loginData) {
      onBack?.()
      return
    }

    setIsLoading(true)
    try {
      // Повторяем логин с токеном 2FA
      await login({
        ...loginData,
        token
      })
      onSuccess?.()
    } catch (error) {
      console.error('2FA verification failed:', error)
      // Ошибка будет обработана в useLogin
    } finally {
      setIsLoading(false)
    }
  }

  return {
    handleSubmit,
    isLoading
  }
}