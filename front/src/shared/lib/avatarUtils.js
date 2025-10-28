import { useAuth } from '@features/Auth'

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001'

/**
 * Получить полный URL для аватара пользователя
 */
export const getAvatarUrl = (avatarPath) => {
  if (!avatarPath) return undefined

  // Если путь уже полный URL, возвращаем как есть
  if (avatarPath.startsWith('http')) {
    return avatarPath
  }

  // Добавляем базовый URL к относительному пути
  const fullUrl = `${API_BASE_URL}${avatarPath}`
  return fullUrl
}

/**
 * Хук для получения URL аватара текущего пользователя
 */
export const useUserAvatarUrl = () => {
  const { user } = useAuth()
  return getAvatarUrl(user?.avatar)
}

/**
 * Получить URL аватара пользователя по ID
 * Fallback на статический путь если аватар не указан
 */
export const getUserAvatarUrl = (user) => {
  if (user?.avatar) {
    return getAvatarUrl(user.avatar)
  }
  return undefined
}