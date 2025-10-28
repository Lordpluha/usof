import { useQuery } from '@tanstack/react-query'
import { PostApi } from '../api'
import { normalizePost } from '../lib'

/**
 * Хук для получения поста по ID
 */
export const usePost = (postId) => {
  return useQuery({
    queryKey: ['posts', postId],
    queryFn: async () => {
      const post = await PostApi.getById(postId)
      return normalizePost(post)
    },
    enabled: !!postId,
    staleTime: 5 * 60 * 1000, // 5 минут
  })
}