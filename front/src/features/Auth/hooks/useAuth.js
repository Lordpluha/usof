import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback } from 'react'
import { authApi } from '../api'

/**
 * Хук для проверки авторизации и получения данных пользователя
 * Не содержит логику login/logout/register - только проверка состояния
 */
export const useAuth = () => {
  const queryClient = useQueryClient()

  // Получение информации о текущем пользователе
  const {
    data: user,
    isLoading: isLoadingUser,
    error: userError,
    refetch: refetchUser
  } = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: async () => {
      try {
        console.log('Calling authApi.me()...')
        const userData = await authApi.me()
        console.log('authApi.me() returned:', userData)
        // Теперь бэкенд напрямую возвращает объект пользователя
        return userData
      } catch (error) {
        console.log('authApi.me() error:', error.status, error.message)
        // Если ошибка 401, это нормально - пользователь не авторизован
        if (error.status === 401) {
          return null
        }
        throw error
      }
    },
    retry: (failureCount, error) => {
      // Не повторяем запрос при 401 ошибке
      if (error?.status === 401) {
        return false
      }
      // Ограничиваем количество попыток
      return failureCount < 2
    },
    staleTime: 0, // Убираем кэширование для тестирования
    gcTime: 0, // Убираем кэширование для тестирования
    enabled: true,
    refetchOnWindowFocus: true, // Включаем для тестирования
    refetchOnMount: true,
    refetchInterval: 10000, // Запрос каждые 10 секунд для тестирования
  })

  // Функция для ручного обновления токена
  const refreshToken = useCallback(async () => {
    try {
      const success = await authApi.refreshToken()
      if (success) {
        queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })
        refetchUser()
      }
      return success
    } catch (error) {
      console.error('Manual token refresh failed:', error)
      return false
    }
  }, [queryClient, refetchUser])

  // Функция для проверки, авторизован ли пользователь
  const isAuthenticated = Boolean(user && !userError)

  // Временный лог для отладки
  console.log('useAuth state:', {
    user,
    userError,
    isAuthenticated,
    isLoadingUser,
    hasUser: !!user,
    errorStatus: userError?.status
  })

  return {
    // Данные пользователя
    user,
    isLoadingUser,
    isAuthenticated,
    userError,

    // Дополнительные функции
    refreshToken,
    refetchUser,
  }
}

// Экспортируем также базовый хук для совместимости
export const useAuthBase = useAuth