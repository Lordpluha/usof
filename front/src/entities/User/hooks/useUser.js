import { useQuery } from '@tanstack/react-query'
import { UserApi } from '../api'

/**
 * Хук для получения пользователя по ID
 */
export const useUser = (userId) => {
  return useQuery({
    queryKey: ['users', userId],
    queryFn: () => UserApi.getById(userId),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 минут
  })
}
