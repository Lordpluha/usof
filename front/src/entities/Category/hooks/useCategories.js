import { CategoryApi } from '@entities/Category'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'

/**
 * Хук для получения всех категорий с сортировкой по алфавиту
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

/**
 * Хук для создания новой категории
 */
export const useCreateCategory = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (categoryData) => {
      return CategoryApi.create(categoryData)
    },
    onSuccess: () => {
      // Обновляем кэш категорий
      queryClient.invalidateQueries({ queryKey: ['categories'] })
    },
  })
}

/**
 * Хук для получения posts категории
 */
export const useCategoryPosts = (categoryId) => {
  return useQuery({
    queryKey: ['categories', categoryId, 'posts'],
    queryFn: async () => {
      const response = await CategoryApi.getPosts(categoryId)
      return response
    },
    enabled: !!categoryId,
    staleTime: 5 * 60 * 1000, // 5 минут
  })
}