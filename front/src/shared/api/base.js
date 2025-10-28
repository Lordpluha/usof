/**
 * Базовый API клиент с автоматическим обновлением токенов
 */
export class BaseApi {
  constructor(baseURL) {
    this.baseURL = baseURL
    this.isRefreshing = false
    this.refreshPromise = null
  }

  /**
   * Выполнить базовый запрос
   */
  async request(url, options = {}) {
    const fullUrl = `${this.baseURL}${url}`

    // Определяем заголовки по умолчанию
    const defaultHeaders = {}

    // Не устанавливаем Content-Type для FormData
    if (!(options.body instanceof FormData)) {
      defaultHeaders['Content-Type'] = 'application/json'
    }

    const response = await fetch(fullUrl, {
      credentials: 'include',
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    })

    return response
  }

  /**
   * Выполнить запрос с автоматическим refresh токена при необходимости
   */
  async requestWithAuth(url, options = {}) {
    let response = await this.request(url, options)

    // Если получили 401 и еще не обновляем токен
    if (response.status === 401 && !this.isRefreshing) {
      this.isRefreshing = true

      try {
        // Если уже есть процесс обновления, ждем его
        if (this.refreshPromise) {
          await this.refreshPromise
        } else {
          this.refreshPromise = this.refreshToken()
          const refreshSuccess = await this.refreshPromise

          if (!refreshSuccess) {
            throw new Error('Token refresh failed')
          }
        }

        // Повторяем запрос с новым токеном
        response = await this.request(url, options)
      } finally {
        this.isRefreshing = false
        this.refreshPromise = null
      }
    }

    return response
  }

  /**
   * Refresh refresh токен
   */
  async refreshToken() {
    try {
      const response = await fetch(`${this.baseURL}/auth/refresh`, {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json',
        },
      })

      if (response.ok) {
        return true
      } else {
        console.error('Token refresh failed:', response.status)
        return false
      }
    } catch (error) {
      console.error('Token refresh error:', error)
      return false
    }
  }

  /**
   * HTTP методы
   */
  async get(url, options = {}) {
    return this.requestWithAuth(url, {
      method: 'GET',
      ...options,
    })
  }

  async post(url, data, options = {}) {
    return this.requestWithAuth(url, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    })
  }

  async put(url, data, options = {}) {
    return this.requestWithAuth(url, {
      method: 'PUT',
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    })
  }

  async patch(url, data, options = {}) {
    return this.requestWithAuth(url, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    })
  }

  async delete(url, options = {}) {
    return this.requestWithAuth(url, {
      method: 'DELETE',
      ...options,
    })
  }

  /**
   * HTTP методы без авто-аутентификации (для публичных эндпоинтов)
   */
  async getPublic(url, options = {}) {
    return this.request(url, {
      method: 'GET',
      ...options,
    })
  }

  async postPublic(url, data, options = {}) {
    return this.request(url, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
      ...options,
    })
  }
}