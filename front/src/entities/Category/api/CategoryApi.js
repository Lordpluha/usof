import { BaseApi } from '@shared/api'

/**
 * API для работы с категориями
 */
class CategoryApiClass extends BaseApi {
  /**
   * Получить все категории
   */
  async getAll() {
    const response = await this.get('/categories')

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Network error' }))
      console.error('Categories API error:', response.status, errorData)
      const error = new Error(errorData.message || 'Failed to fetch categories')
      error.status = response.status
      error.details = errorData
      throw error
    }

    const data = await response.json()
    return data
  }

  /**
   * Получить категорию по ID
   */
  async getById(categoryId) {
    const response = await this.get(`/categories/${categoryId}`)

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Network error' }))
      const error = new Error(errorData.message || 'Category not found')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Create новую категорию (только для админов)
   */
  async create(categoryData) {
    const response = await this.post('/categories', categoryData)

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Network error' }))
      const error = new Error(errorData.message || 'Failed to create category')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Refresh категорию (только для админов)
   */
  async update(categoryId, categoryData) {
    const response = await this.patch(`/categories/${categoryId}`, categoryData)

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Network error' }))
      const error = new Error(errorData.message || 'Failed to update category')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Delete категорию (только для админов)
   */
  async deleteCategory(categoryId) {
    const response = await this.delete(`/categories/${categoryId}`)

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ message: 'Network error' }))
      const error = new Error(errorData.message || 'Failed to delete category')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Получить посты категории
   */
  async getPosts(categoryId) {
    try {

      const response = await this.getPublic(`/categories/${categoryId}/posts`)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ message: 'Network error' }))
        console.error('Get category posts error:', errorData)
        const error = new Error(errorData.message || 'Failed to get category posts')
        error.status = response.status
        error.details = errorData
        throw error
      }

      const data = await response.json()
      return data
    } catch (error) {
      console.error('Get category posts error:', error)
      throw error
    }
  }
}

export const CategoryApi = new CategoryApiClass(import.meta.env.VITE_API_URL)