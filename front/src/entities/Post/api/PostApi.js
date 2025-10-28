import { BaseApi } from '@shared/api'

/**
 * API для работы с постами
 */
class PostApiClass extends BaseApi {
  /**
   * Получить все посты
   */
  async getAll(page = 1, limit = 10, options = {}) {
    const params = new URLSearchParams({
      page: String(page),
      limit: String(limit)
    })

    // Добавляем только определенные параметры
    Object.entries(options).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== '') {
        // Убеждаемся, что значение не является объектом
        if (typeof value === 'object') {
          console.warn(`Skipping object value for param ${key}:`, value)
          return
        }
        params.append(key, String(value))
      }
    })

    const response = await this.getPublic(`/posts?${params}`)

    if (!response.ok) {
      const errorData = await response
        .json()
        .catch(() => ({ message: 'Network error' }))
      console.error('Posts API error:', response.status, errorData)
      const error = new Error(errorData.message || 'Failed to fetch posts')
      error.status = response.status
      error.details = errorData
      throw error
    }

    const data = await response.json()
    return data
  }

  /**
   * Получить пост по ID
   */
  async getById(postId) {
    try {
      const response = await this.getPublic(`/posts/${postId}`)

      if (!response.ok) {
        const errorData = await response
          .json()
          .catch(() => ({ message: 'Network error' }))
        console.error('PostsApi.getById - error response:', errorData)
        const error = new Error(errorData.message || 'Post not found')
        error.status = response.status
        error.details = errorData
        throw error
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error('PostsApi.getById - caught error:', error)
      throw error
    }
  }

  /**
   * Create новый пост
   */
  async create(postData) {
    const response = await this.post('/posts', postData)

    if (!response.ok) {
      const errorData = await response.json()
      const error = new Error(errorData.message || 'Failed to create post')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Refresh пост
   */
  async update(postId, postData) {
    try {
      const response = await this.patch(`/posts/${postId}`, postData)

      return response
    } catch (error) {
      console.error('Error updating post:', error)
      throw error
    }
  }

  /**
   * Delete пост
   */
  async deletePost(postId) {
    try {
      const response = await this.delete(`/posts/${postId}`)

      return response
    } catch (error) {
      console.error('Error deleting post:', error)
      throw error
    }
  }

  /**
   * Получить комментарии поста
   */
  async getComments(postId) {
    const response = await this.getPublic(`/posts/${postId}/comments`)

    if (!response.ok) {
      const errorData = await response.json()
      const error = new Error(errorData.message || 'Failed to fetch comments')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Create комментарий
   */
  async createComment(postId, commentData) {
    const response = await this.post(`/posts/${postId}/comments`, commentData)

    if (!response.ok) {
      const errorData = await response.json()
      const error = new Error(errorData.message || 'Failed to create comment')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Получить категории поста
   */
  async getCategories(postId) {
    const response = await this.getPublic(`/posts/${postId}/categories`)

    if (!response.ok) {
      const errorData = await response.json()
      const error = new Error(errorData.message || 'Failed to fetch categories')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Получить лайки поста
   */
  async getLikes(postId) {
    const response = await this.get(`/posts/${postId}/like`)

    if (!response.ok) {
      const errorData = await response.json()
      const error = new Error(errorData.message || 'Failed to fetch likes')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Поставить лайк/дизлайк
   */
  async vote(postId, type) {
    const response = await this.post(`/posts/${postId}/like`, { type })

    if (!response.ok) {
      const errorData = await response.json()
      const error = new Error(errorData.message || 'Failed to vote')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Delete лайк/дизлайк
   */
  async deleteLike(postId) {
    try {
      const response = await this.delete(`/posts/${postId}/like`)

      return response
    } catch (error) {
      console.error('Error deleting like:', error)
      throw error
    }
  }

  /**
   * Добавить пост в избранное
   */
  async addToFavorites(postId) {
    try {
      const response = await this.post(`/posts/${postId}/favorite`)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to add to favorites')
      }

      return response.json()
    } catch (error) {
      console.error('Error adding to favorites:', error)
      throw error
    }
  }

  /**
   * Удалить пост из избранного
   */
  async removeFromFavorites(postId) {
    try {
      const response = await this.delete(`/posts/${postId}/favorite`)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to remove from favorites')
      }

      return response.json()
    } catch (error) {
      console.error('Error removing from favorites:', error)
      throw error
    }
  }

  /**
   * Получить избранные посты пользователя
   */
  async getUserFavorites(page = 1, limit = 10) {
    try {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit)
      })

      const response = await this.get(`/users/favorites?${params}`)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to fetch favorites')
      }

      return response.json()
    } catch (error) {
      console.error('Error fetching favorites:', error)
      throw error
    }
  }
}

export const PostApi = new PostApiClass(import.meta.env.VITE_API_URL)
