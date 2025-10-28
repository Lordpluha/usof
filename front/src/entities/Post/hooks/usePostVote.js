import { useMutation, useQueryClient } from '@tanstack/react-query'
import { PostApi } from '../api'

export const usePostVote = () => {
  const queryClient = useQueryClient()

  // Лайк/дизлайк поста
  const voteMutation = useMutation({
    mutationFn: async ({ postId, type }) => await PostApi.vote(postId, type),
    onSuccess: async (data, { postId }) => {
      // Немедленно перезагружаем все активные запросы с постами
      await queryClient.refetchQueries({
        queryKey: ['posts'],
        type: 'active'
      })

      // Перезагружаем посты пользователей (профили)
      await queryClient.refetchQueries({
        predicate: (query) => {
          const key = query.queryKey
          // Обновляем запросы вида ['users', userId, 'posts', ...]
          return key[0] === 'users' && key[2] === 'posts'
        }
      })

      // Инвалидируем кеш пользователя (автора поста), если есть postAuthorId
      if (data?.postAuthorId) {
        queryClient.invalidateQueries({ queryKey: ['users', data.postAuthorId] })
        queryClient.invalidateQueries({ queryKey: ['users', data.postAuthorId, 'stats'] })
      }
    },
  })

  // Удаление лайка/дизлайка
  const removeVoteMutation = useMutation({
    mutationFn: async (postId) => await PostApi.delete(postId),
    onSuccess: async (data) => {
      // Немедленно перезагружаем все активные запросы с постами
      await queryClient.refetchQueries({
        queryKey: ['posts'],
        type: 'active'
      })

      // Перезагружаем посты пользователей (профили)
      await queryClient.refetchQueries({
        predicate: (query) => {
          const key = query.queryKey
          // Обновляем запросы вида ['users', userId, 'posts', ...]
          return key[0] === 'users' && key[2] === 'posts'
        }
      })

      // Инвалидируем кеш пользователя (автора поста), если есть postAuthorId
      if (data?.postAuthorId) {
        queryClient.invalidateQueries({ queryKey: ['users', data.postAuthorId] })
        queryClient.invalidateQueries({ queryKey: ['users', data.postAuthorId, 'stats'] })
      }
    }})

  const handleVote = (postId, voteType, currentVote) => {
    // Если уже проголосовал таким же типом - убираем голос
    if (currentVote === voteType) {
      removeVoteMutation.mutate(postId)
    } else {
      // Иначе ставим новый голос - отправляем в верхнем регистре для posts
      const type = voteType === 'LIKE' ? 'LIKE' : 'DISLIKE'
      voteMutation.mutate({ postId, type })
    }
  }

  return {
    handleVote,
    isVoting: voteMutation.isPending || removeVoteMutation.isPending,
    voteError: voteMutation.error || removeVoteMutation.error,
  }
}