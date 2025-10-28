import { useMutation, useQueryClient } from '@tanstack/react-query'
import { PostApi } from '../api'

/**
 * Хук для действий с постами (лайки, комментарии)
 */
export const useCreatePostComment = () => {
  const queryClient = useQueryClient()

  // Создание комментария
  const createCommentMutation = useMutation({
    mutationFn: async ({ postId, content, parent_comment_id }) =>
      await PostApi.createComment(postId, { content, parent_comment_id }),
    onSuccess: async (_, { postId, parent_comment_id }) => {
      // Немедленно перезагружаем список комментариев поста (чтобы обновился replies_count)
      await queryClient.refetchQueries({ queryKey: ['posts', postId, 'comments'] })
      await queryClient.refetchQueries({ queryKey: ['posts', postId] })

      // Инвалидируем replies если это ответ на комментарий
      if (parent_comment_id) {
        await queryClient.refetchQueries({ queryKey: ['comment-replies', parent_comment_id] })
      }

      // Инвалидируем общий список постов
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    },
  })

  return {
    createComment: createCommentMutation.mutate,
    createCommentAsync: createCommentMutation.mutateAsync,
    isCreatingComment: createCommentMutation.isPending,
    createCommentError: createCommentMutation.error,
  }
}