import { apiClient } from '@shared/api'
import { useQuery } from '@tanstack/react-query'

/**
 * Хук для получения комментариев пользователя
 */
export const useUserComments = (userId, options = {}) => {
  return useQuery({
    queryKey: ['users', userId, 'comments', options],
    queryFn: async () => {
      const queryParams = new URLSearchParams()

      // Добавляем параметры пагинации
      if (options.page) queryParams.append('page', options.page)
      if (options.limit) queryParams.append('limit', options.limit)

      const url = `/users/${userId}/comments?${queryParams.toString()}`
      const response = await apiClient.get(url)

      if (!response.ok) {
        throw new Error('Failed to fetch user comments')
      }

      return response.json()
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000
  })
}

/**
 * Хук для получения понравившихся posts пользователя
 */
export const useUserLikedPosts = (userId, options = {}) => {
  return useQuery({
    queryKey: ['users', userId, 'liked-posts', options],
    queryFn: async () => {
      const queryParams = new URLSearchParams()

      // Добавляем параметры пагинации
      if (options.page) queryParams.append('page', options.page)
      if (options.limit) queryParams.append('limit', options.limit)

      const url = `/users/${userId}/liked-posts?${queryParams.toString()}`
      const response = await apiClient.get(url)

      if (!response.ok) {
        throw new Error('Failed to fetch user liked posts')
      }

      return response.json()
    },
    enabled: !!userId,
    staleTime: 5 * 60 * 1000
  })
}
