import { useQuery } from '@tanstack/react-query'
import { PostApi } from '../api'

/**
 * Хук для получения комментариев поста
 */
export const usePostComments = (postId) => {
  return useQuery({
    queryKey: ['posts', postId, 'comments'],
    queryFn: () => PostApi.getComments(postId),
    enabled: !!postId,
    staleTime: 2 * 60 * 1000, // 2 минуты
  })
}