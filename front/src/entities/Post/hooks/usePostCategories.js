import { useQuery } from '@tanstack/react-query'
import { PostApi } from '../api'

/**
 * Хук для получения категорий поста
 */
export const usePostCategories = (postId) => {
  const {
    data: categories,
    isLoading: isLoadingCategories,
    error: categoriesError
  } = useQuery({
    queryKey: ['posts', postId, 'categories'],
    queryFn: () => PostApi.getCategories(postId),
    enabled: !!postId,
    staleTime: 10 * 60 * 1000, // 10 минут
  })

  return {
    categories: categories || [],
    isLoadingCategories,
    categoriesError,
  }
}