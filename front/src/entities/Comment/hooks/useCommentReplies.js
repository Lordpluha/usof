import { useQuery } from '@tanstack/react-query'

import { CommentApi } from '../api'

/**
 * Хук для получения ответов на комментарий
 * @param {number} commentId - ID комментария
 * @param {boolean} enabled - Флаг для включения/выключения запроса
 */
export const useCommentReplies = (commentId, enabled = true) => {
  return useQuery({
    queryKey: ['comment-replies', commentId],
    queryFn: () => CommentApi.getReplies(commentId),
    enabled: enabled && !!commentId,
    staleTime: 1000 * 60 * 5, // 5 минут
  })
}
