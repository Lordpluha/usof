import { useMutation, useQueryClient } from '@tanstack/react-query'
import { PostApi } from '../api'

/**
 * Хук для добавления/удаления поста в избранное
 */
export const useFavoritePost = () => {
  const queryClient = useQueryClient()

  const addMutation = useMutation({
    mutationFn: (postId) => PostApi.addToFavorites(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] })
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    }
  })

  const removeMutation = useMutation({
    mutationFn: (postId) => PostApi.removeFromFavorites(postId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['favorites'] })
      queryClient.invalidateQueries({ queryKey: ['posts'] })
    }
  })

  return {
    addToFavorites: addMutation.mutateAsync,
    removeFromFavorites: removeMutation.mutateAsync,
    isAdding: addMutation.isPending,
    isRemoving: removeMutation.isPending,
    isPending: addMutation.isPending || removeMutation.isPending
  }
}
