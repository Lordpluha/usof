import { useMutation, useQueryClient } from '@tanstack/react-query'

import { UserApi } from '../api'

export const useUserAvatar = () => {
  const queryClient = useQueryClient()

  const {
    error: uploadAvatarError,
    isPending: isAvatarUploading,
    mutateAsync: uploadAvatar
  } = useMutation({
    mutationFn: async file => {
      const result = await UserApi.uploadAvatar(file)
      return result
    },
    onSuccess: async (data) => {
      console.log('Avatar uploaded successfully, data:', data)

      // Данные возвращаются как объект пользователя напрямую
      const userId = data?.id

      if (userId) {
        // Инвалидируем кеш конкретного пользователя
        await queryClient.invalidateQueries({ queryKey: ['users', userId] })
        await queryClient.invalidateQueries({ queryKey: ['users', userId, 'stats'] })
      }

      // Инвалидируем кеш текущего авторизованного пользователя
      await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })
      await queryClient.invalidateQueries({ queryKey: ['profile'] })

      // Принудительно перезагружаем данные auth
      await queryClient.refetchQueries({ queryKey: ['auth', 'me'], type: 'active' })
    },
    onError: error => {
      console.error('useUploadAvatar: Upload failed:', error)
    }
  })

  const { error: removeAvatarError, isPending: isAvatarRemoving, mutateAsync: removeAvatar } = useMutation({
    mutationFn: () => UserApi.removeAvatar(),
    onSuccess: async (data) => {
      console.log('Avatar removed successfully, data:', data)

      // Данные возвращаются как объект пользователя напрямую
      const userId = data?.id

      if (userId) {
        // Инвалидируем кеш конкретного пользователя
        await queryClient.invalidateQueries({ queryKey: ['users', userId] })
        await queryClient.invalidateQueries({ queryKey: ['users', userId, 'stats'] })
      }

      // Инвалидируем кеш текущего авторизованного пользователя
      await queryClient.invalidateQueries({ queryKey: ['auth', 'me'] })
      await queryClient.invalidateQueries({ queryKey: ['profile'] })

      // Принудительно перезагружаем данные auth
      await queryClient.refetchQueries({ queryKey: ['auth', 'me'], type: 'active' })
    }
  })

  return {
    avatarError: uploadAvatarError || removeAvatarError,
    isPending: isAvatarUploading || isAvatarRemoving,
    uploadAvatar,
    removeAvatar
  }
}
