import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CommentApi } from '../api'


/**
 * Хук для получения комментария по ID
 */
export const useComment = (commentId) => {
  return useQuery({
    queryKey: ['comments', commentId],
    queryFn: () => CommentApi.getById(commentId),
    enabled: !!commentId,
    staleTime: 5 * 60 * 1000, // 5 минут
  })
}

/**
 * Хук для обновления комментария
 */
export const useUpdateComment = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ commentId, content }) => CommentApi.update(commentId, { content }),
    onSuccess: async (data, variables) => {
      // Обновляем кэш комментария
      queryClient.setQueryData(['comments', variables.commentId], data)

      // Немедленно перезагружаем кэш комментариев поста
      if (data.post_id) {
        await queryClient.refetchQueries({ queryKey: ['posts', data.post_id, 'comments'] })
        await queryClient.refetchQueries({ queryKey: ['posts', data.post_id] })
      }

      // Если это reply, немедленно перезагружаем кэш replies родительского комментария
      if (data.parent_comment_id) {
        await queryClient.refetchQueries({ queryKey: ['comment-replies', data.parent_comment_id] })
      }

      // Инвалидируем общий список постов (не перезагружаем, чтобы не было лишних запросов)
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    },
  })
}

/**
 * Хук для удаления комментария
 */
export const useDeleteComment = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (commentId) => CommentApi.remove(commentId),
    onSuccess: (data) => {
      // Обновляем кэш комментариев поста
      if (data.deletedComment?.post_id) {
        queryClient.invalidateQueries({ queryKey: ['posts', data.deletedComment.post_id, 'comments'] })
        queryClient.invalidateQueries({ queryKey: ['posts', data.deletedComment.post_id] })
      }

      // Если это reply, обновляем кэш replies родительского комментария
      if (data.deletedComment?.parent_comment_id) {
        queryClient.invalidateQueries({ queryKey: ['comment-replies', data.deletedComment.parent_comment_id] })
      }

      // Обновляем общий список постов
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    },
  })
}