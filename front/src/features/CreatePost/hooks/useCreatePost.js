import { CategoryApi } from '@entities/Category'
import { PostApi } from '@entities/Post'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

/**
 * Хук для создания поста
 */
export const useCreatePost = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (postData) => {
      return PostApi.create(postData)
    },
    onSuccess: (data) => {
      // Инвалидируем кэш posts
      queryClient.invalidateQueries({ queryKey: ['posts'] })
      queryClient.invalidateQueries({ queryKey: ['user-stats'] })

      // Добавляем новый пост в кэш
      queryClient.setQueryData(['posts', data.id], data)
    },
  })
}

/**
 * Хук для получения категорий
 */
export const useCategories = () => {
  return useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const categories = await CategoryApi.getAll()
      return categories.sort((a, b) => a.title.localeCompare(b.title, 'en'))
    },
    staleTime: 10 * 60 * 1000,
  })
}