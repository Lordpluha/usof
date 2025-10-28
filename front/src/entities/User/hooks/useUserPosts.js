import { useQuery } from '@tanstack/react-query'
import { UserApi } from '../api'

/**
 * Хук для получения posts пользователя
 */
export const useUserPosts = (userId, params = {}) => {
  return useQuery({
    queryKey: ['users', userId, 'posts', params],
    queryFn: () => UserApi.getPosts(userId, params),
    enabled: !!userId,
    staleTime: 2 * 60 * 1000, // 2 минуты
  })
}
