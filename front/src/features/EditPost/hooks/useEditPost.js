import { PostApi, normalizePost } from '@entities/Post'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

/**
 * Хук для получения поста для редактирования
 */
export const useEditPost = (postId) => {
  return useQuery({
    queryKey: ['post', postId, 'edit'],
    queryFn: async () => {
      const post = await PostApi.getById(postId)
      return normalizePost(post)
    },
    enabled: !!postId
  })
}

/**
 * Хук для обновления поста
 */
export const useUpdatePost = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ postId, data }) => {
      return await PostApi.update(postId, data)
    },
    onSuccess: (updatedPost) => {
      // Обновляем кеш поста
      queryClient.setQueryData(['post', updatedPost.id], updatedPost)

      // Инвалидируем список posts
      queryClient.invalidateQueries({ queryKey: ['posts'] })

      // Инвалидируем пост в ленте
      queryClient.invalidateQueries({ queryKey: ['feed'] })
    }
  })
}

/**
 * Хук для удаления поста
 */
export const useDeletePost = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (postId) => {
      return await PostApi.deletePost(postId)
    },
    onSuccess: (_, postId) => {
      // Удаляем пост из кеша
      queryClient.removeQueries({ queryKey: ['post', postId] })

      // Инвалидируем список posts
      queryClient.invalidateQueries({ queryKey: ['posts'] })

      // Инвалидируем ленту
      queryClient.invalidateQueries({ queryKey: ['feed'] })
    }
  })
}