import { useQuery } from '@tanstack/react-query'
import { UserApi } from '../api'

/**
 * Хук для получения статистики пользователя
 */
export const useUserStats = (userId) => {
  return useQuery({
    queryKey: ['users', userId, 'stats'],
    queryFn: () => UserApi.getStats(userId),
    enabled: !!userId,
    staleTime: 2 * 60 * 1000, // 2 минуты
  })
}