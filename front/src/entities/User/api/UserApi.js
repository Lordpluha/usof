import { BaseApi } from '@shared/api'

/**
 * API для работы с пользователями
 */
class UserApiClass extends BaseApi {
  /**
   * Получить пользователя по ID
   */
  async getById(userId) {
    try {
      const response = await this.getPublic(`/users/${userId}`)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'User not found')
      }

      return response.json()
    } catch (error) {
      console.error('Error fetching user:', error)
      throw error
    }
  }

  /**
   * Получить текущего пользователя
   */
  async getCurrentUser() {
    try {
      const response = await this.getPublic('/auth/me')

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to fetch current user')
      }

      return response.json()
    } catch (error) {
      console.error('Error fetching current user:', error)
      throw error
    }
  }

  /**
   * Получить посты пользователя
   */
  async getPosts(userId, params = {}) {
    try {
      const cleanParams = Object.entries(params)
        .filter(([, value]) => value !== undefined && value !== null && value !== '')
        .reduce((acc, [key, value]) => ({ ...acc, [key]: value }), {})

      const queryString = new URLSearchParams(cleanParams).toString()
      const url = queryString ? `/users/${userId}/posts?${queryString}` : `/users/${userId}/posts`

      // Используем авторизованный запрос, чтобы бэкенд мог определить, свой ли это профиль
      const response = await this.get(url)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to fetch user posts')
      }

      return response.json()
    } catch (error) {
      console.error('Error fetching user posts:', error)
      throw error
    }
  }

  /**
   * Refresh профиль пользователя
   */
  async updateProfile(userData) {
    try {
      const response = await this.patch('/users/profile', userData)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to update profile')
      }

      return response.json()
    } catch (error) {
      console.error('Error updating profile:', error)
      throw error
    }
  }

  /**
   * Change Password
   */
  async changePassword(passwordData) {
    try {
      const response = await this.patch('/users/password', passwordData)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to change password')
      }

      return response.json()
    } catch (error) {
      console.error('Error changing password:', error)
      throw error
    }
  }

  /**
   * Upload Avatar
   */
  async uploadAvatar(file) {
    try {
      const formData = new FormData()
      formData.append('avatar', file)

      const response = await this.requestWithAuth('/users/avatar', {
        method: 'PATCH',
        body: formData,
      })


      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        console.error('UsersApi.uploadAvatar: Error response:', errorData)
        throw new Error(errorData.message || 'Failed to upload avatar')
      }

      const result = await response.json()
      return result
    } catch (error) {
      console.error('UsersApi.uploadAvatar: Exception:', error)
      throw error
    }
  }

  /**
   * Delete аватар
   */
  async removeAvatar() {
    try {
      const response = await this.delete('/users/avatar')

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to remove avatar')
      }

      return response.json()
    } catch (error) {
      console.error('Error removing avatar:', error)
      throw error
    }
  }

  /**
   * Получить статистику пользователя
   */
  async getStats(userId) {
    try {
      const response = await this.getPublic(`/users/${userId}/stats`)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to fetch user stats')
      }

      return response.json()
    } catch (error) {
      console.error('Error fetching user stats:', error)
      throw error
    }
  }
}

export const UserApi = new UserApiClass(import.meta.env.VITE_API_URL)