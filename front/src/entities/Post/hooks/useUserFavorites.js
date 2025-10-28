import { useQuery } from '@tanstack/react-query'
import { PostApi } from '../api'

/**
 * Хук для получения избранных постов пользователя
 */
export const useUserFavorites = (page = 1, limit = 10) => {
  return useQuery({
    queryKey: ['favorites', page, limit],
    queryFn: () => PostApi.getUserFavorites(page, limit),
    staleTime: 5 * 60 * 1000 // 5 минут
  })
}
