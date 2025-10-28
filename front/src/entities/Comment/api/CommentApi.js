import { BaseApi } from '@shared/api'

/**
 * API для работы с комментариями
 */
class CommentApiClass extends BaseApi {
  /**
   * Получить комментарий по ID
   */
  async getById(commentId) {
    try {
      const response = await this.getPublic(`/comments/${commentId}`)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Comment not found')
      }

      return response.json()
    } catch (error) {
      console.error('Error fetching comment:', error)
      throw error
    }
  }

  /**
   * Refresh комментарий
   */
  async update(commentId, commentData) {
    try {
      const response = await this.patch(`/comments/${commentId}`, commentData)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to update comment')
      }

      return response.json()
    } catch (error) {
      console.error('Error updating comment:', error)
      throw error
    }
  }

  /**
   * Delete комментарий
   */
  async remove(commentId) {
    try {
      const response = await this.delete(`/comments/${commentId}`)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to delete comment')
      }

      return response.json()
    } catch (error) {
      console.error('Error deleting comment:', error)
      throw error
    }
  }

  /**
   * Поставить лайк/дизлайк комментарию
   */
  async setVote(commentId, type) {
    try {
      const response = await this.post(`/comments/${commentId}/like`, { type })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to vote on comment')
      }

      return response.json()
    } catch (error) {
      console.error('Error voting on comment:', error)
      throw error
    }
  }

  /**
   * Delete лайк/дизлайк комментария
   */
  async removeVote(commentId) {
    try {
      const response = await this.delete(`/comments/${commentId}/like`)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to remove vote')
      }

      return response.json()
    } catch (error) {
      console.error('Error removing vote from comment:', error)
      throw error
    }
  }

  /**
   * Получить лайки комментария
   */
  async getLikes(commentId) {
    try {
      const response = await this.getPublic(`/comments/${commentId}/like`)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to fetch comment likes')
      }

      return response.json()
    } catch (error) {
      console.error('Error fetching comment likes:', error)
      throw error
    }
  }

  /**
   * Получить ответы на комментарий (replies)
   */
  async getReplies(commentId) {
    try {
      const response = await this.getPublic(`/comments/${commentId}/replies`)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        throw new Error(errorData.message || 'Failed to fetch comment replies')
      }

      return response.json()
    } catch (error) {
      console.error('Error fetching comment replies:', error)
      throw error
    }
  }
}

export const CommentApi = new CommentApiClass(import.meta.env.VITE_API_URL)