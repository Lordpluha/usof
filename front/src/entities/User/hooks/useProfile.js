import { UserApi } from '@entities/User'
import { useQuery } from '@tanstack/react-query'

/**
 * Хук для получения профиля текущего пользователя
 */
export const useCurrentUserProfile = () => {
  return useQuery({
    queryKey: ['profile', 'current'],
    queryFn: async () => await UserApi.getCurrentUser(),
    staleTime: 5 * 60 * 1000, // 5 минут
  })
}
