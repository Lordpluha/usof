import { useMutation, useQueryClient } from "@tanstack/react-query"
import { PostApi } from "../api"

/**
 * Хук для обновления поста
 */
export const useUpdatePost = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ postId, postData }) => PostApi.update(postId, postData),
    onSuccess: (data, variables) => {
      // Обновляем кэш конкретного поста
      queryClient.invalidateQueries({ queryKey: ['posts', variables.postId] })
      // Обновляем общий кэш posts
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    },
  })
}