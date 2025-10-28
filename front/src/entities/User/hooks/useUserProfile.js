import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { UserApi } from '../api'


/**
 * Хук для обновления профиля
 */
export const useUpdateProfile = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (userData) => UserApi.updateProfile(userData),
    onSuccess: (data) => {
      // Обновляем кэш текущего пользователя
      if (data.id) {
        queryClient.invalidateQueries({ queryKey: ['users', data.id] })
        queryClient.invalidateQueries({ queryKey: ['users', data.id, 'stats'] })
      }
      // Обновляем кэш профиля (если он есть)
      queryClient.invalidateQueries({ queryKey: ['profile', 'users'] })
    },
  })
}

/**
 * Хук для получения данных пользователя по ID
 */
export const useUserProfile = (userId) => {
  return useQuery({
    queryKey: ['users', userId],
    queryFn: async () => await UserApi.getById(userId),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // 5 минут
  })
}
