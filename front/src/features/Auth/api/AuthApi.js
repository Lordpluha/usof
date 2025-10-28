import { BaseApi } from '@shared/api'

/**
 * API для работы с авторизацией
 */
export class AuthApi extends BaseApi {
  /**
   * Проверить текущего пользователя
   */
  async me() {
    const response = await this.get('/auth/me')

    if (!response.ok) {
      const error = new Error('Failed to fetch user data')
      error.status = response.status
      throw error
    }

    return response.json()
  }

  /**
   * Вход в систему
   */
  async login(credentials) {
    const response = await this.postPublic('/auth/login', credentials)

    if (!response.ok) {
      const errorData = await response.json()
      const error = new Error(errorData.message || 'Login failed')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Выход из системы
   */
  async logout() {
    const response = await this.post('/auth/logout')

    if (!response.ok) {
      const errorData = await response.json()
      const error = new Error(errorData.message || 'Logout failed')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Sign Up
   */
  async register(userData) {
    const response = await this.postPublic('/auth/registration', userData)

    if (!response.ok) {
      const errorData = await response.json()
      const error = new Error(errorData.message || 'Registration failed')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Сброс пароля - отправка email
   */
  async requestPasswordReset(email) {
    const response = await this.postPublic('/auth/password-reset', { email })

    if (!response.ok) {
      const errorData = await response.json()
      const error = new Error(errorData.message || 'Password reset request failed')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Подтверждение сброса пароля
   */
  async confirmPasswordReset(token, newPassword) {
    const response = await this.postPublic(`/auth/password-reset/${token}`, {
      password: newPassword
    })

    if (!response.ok) {
      const errorData = await response.json()
      const error = new Error(errorData.message || 'Password reset failed')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Настройка 2FA - получение QR кода
   */
  async setup2FA(password) {
    const response = await this.post('/auth/2fa/setup', { password })

    if (!response.ok) {
      const errorData = await response.json()
      const error = new Error(errorData.message || 'Failed to setup 2FA')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Включение 2FA после верификации
   */
  async enable2FA(token, password) {
    const response = await this.post('/auth/2fa/enable', { token, password })

    if (!response.ok) {
      const errorData = await response.json()
      const error = new Error(errorData.message || 'Failed to enable 2FA')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Отключение 2FA
   */
  async disable2FA(password) {
    const response = await this.post('/auth/2fa/disable', { password })

    if (!response.ok) {
      const errorData = await response.json()
      const error = new Error(errorData.message || 'Failed to disable 2FA')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Проверка статуса 2FA
   */
  async get2FAStatus() {
    const response = await this.get('/auth/2fa/status')

    if (!response.ok) {
      const errorData = await response.json()
      const error = new Error(errorData.message || 'Failed to get 2FA status')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Верификация 2FA токена
   */
  async verify2FA(token) {
    const response = await this.post('/auth/2fa/verify', { token })

    if (!response.ok) {
      const errorData = await response.json()
      const error = new Error(errorData.message || '2FA verification failed')
      error.status = response.status
      error.details = errorData
      throw error
    }

    return response.json()
  }

  /**
   * Проверить статус авторизации (без выброса ошибки)
   */
  async checkAuthStatus() {
    try {
      const response = await this.get('/auth/me')

      if (response.ok) {
        const userData = await response.json()
        return {
          isAuthenticated: true,
          user: userData, // Напрямую используем данные пользователя
          error: null
        }
      } else if (response.status === 401) {
        // Пытаемся обновить токен
        const refreshSuccess = await this.refreshToken()

        if (refreshSuccess) {
          // Повторяем проверку после успешного refresh
          const retryResponse = await this.get('/auth/me')

          if (retryResponse.ok) {
            const userData = await retryResponse.json()
            return {
              isAuthenticated: true,
              user: userData, // Напрямую используем данные пользователя
              error: null
            }
          }
        }

        return {
          isAuthenticated: false,
          user: null,
          error: null
        }
      } else {
        return {
          isAuthenticated: false,
          user: null,
          error: new Error(`Auth check failed with status ${response.status}`)
        }
      }
    } catch (error) {
      console.error('Auth status check error:', error)
      return {
        isAuthenticated: false,
        user: null,
        error
      }
    }
  }
}

// Создаем экземпляр API
console.log('Creating AuthApi with URL:', import.meta.env.VITE_API_URL)
export const authApi = new AuthApi(import.meta.env.VITE_API_URL)