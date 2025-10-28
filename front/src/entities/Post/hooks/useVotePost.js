import { useMutation, useQueryClient } from "@tanstack/react-query"
import { PostApi } from "../api"

/**
 * Хук для голосования за пост
 */
export const useVotePost = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ postId, type, isRemoving = false }) => {
      if (isRemoving) {
        return PostApi.removeVote(postId)
      } else {
        return PostApi.vote(postId, type)
      }
    },
    onSuccess: (data, variables) => {
      // Обновляем кэш поста
      queryClient.invalidateQueries({ queryKey: ['posts', variables.postId] })
      // Обновляем общий кэш posts для обновления счетчиков
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    },
  })
}