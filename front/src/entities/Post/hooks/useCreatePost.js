import { useMutation, useQueryClient } from "@tanstack/react-query"
import { PostApi } from "../api"

/**
 * Хук для создания поста
 */
export const useCreatePost = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (postData) => PostApi.create(postData),
    onSuccess: () => {
      // Обновляем кэш posts
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    },
  })
}