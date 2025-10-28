import { useMutation, useQueryClient } from "@tanstack/react-query"
import { PostApi } from "../api"

/**
 * Хук для удаления поста
 */
export const useDeletePost = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (postId) => PostApi.remove(postId),
    onSuccess: (data, postId) => {
      // Удаляем пост из кэша
      queryClient.removeQueries({ queryKey: ['posts', postId] })
      // Обновляем общий кэш posts
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    },
  })
}