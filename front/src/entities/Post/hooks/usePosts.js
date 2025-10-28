import { useQuery } from '@tanstack/react-query'
import { PostApi } from '../api'
import { normalizePost } from '../lib'

/**
 * Хук для получения списка posts
 */
export const usePosts = (page = 1, limit = 10, options = {}) => {
  return useQuery({
    queryKey: ['posts', page, limit, options],
    queryFn: async () => {
      const response = await PostApi.getAll(page, limit, options)
      return {
        ...response,
        data: response.data?.map(post => normalizePost(post)) || []
      }
    },
    staleTime: 2 * 60 * 1000, // 2 минуты
  })
}
