import { ROUTES } from '@app/routes'
import { redirect } from 'react-router'
import { authApi } from '../api'

/**
 * Guards для роутинга с проверкой авторизации
 */
export class MiddlewareGuards {
  /**
   * Кэш для состояния авторизации
   */
  static authCache = {
    user: null,
    isAuthenticated: false,
    lastCheck: null,
    ttl: 5 * 60 * 1000 // 5 минут
  }

  /**
   * Проверить кэш авторизации
   */
  static isCacheValid() {
    return (
      this.authCache.lastCheck &&
      Date.now() - this.authCache.lastCheck < this.authCache.ttl
    )
  }

  /**
   * Refresh кэш авторизации
   */
  static updateCache(isAuthenticated, user = null) {
    this.authCache = {
      user,
      isAuthenticated,
      lastCheck: Date.now(),
      ttl: this.authCache.ttl
    }
  }

  /**
   * Clear кэш авторизации
   */
  static clearCache() {
    this.authCache = {
      user: null,
      isAuthenticated: false,
      lastCheck: null,
      ttl: this.authCache.ttl
    }
  }

  /**
   * Проверить авторизацию с кэшированием
   */
  static async checkAuth() {
    // Если кэш валиден, используем его
    if (this.isCacheValid()) {
      return {
        isAuthenticated: this.authCache.isAuthenticated,
        user: this.authCache.user
      }
    }

    try {
      const result = await authApi.checkAuthStatus()

      // Обновляем кэш
      this.updateCache(result.isAuthenticated, result.user)

      return result
    } catch (error) {
      console.error('Auth check failed:', error)
      this.clearCache()
      return {
        isAuthenticated: false,
        user: null,
        error
      }
    }
  }

  /**
   * Guard для защищенных маршрутов (требует авторизации)
   */
  static async requireAuth({ request }) {
    const url = new URL(request.url)

    // Проверяем авторизацию
    const { isAuthenticated, user } = await MiddlewareGuards.checkAuth()

    if (!isAuthenticated) {
      // Сохраняем текущий URL для редиректа после логина
      const redirectTo = url.pathname + url.search
      const loginUrl = new URL(ROUTES.AUTH.LOGIN, url.origin)

      // Добавляем параметр redirect только если это не страница логина
      if (url.pathname !== ROUTES.AUTH.LOGIN) {
        loginUrl.searchParams.set('redirect', redirectTo)
      }

      throw redirect(loginUrl.toString())
    }

    return { user }
  }

  /**
   * Guard для гостевых маршрутов (запрещает авторизованным пользователям)
   */
  static async requireGuest({ request }) {
    const url = new URL(request.url)

    // Проверяем авторизацию
    const { isAuthenticated } = await MiddlewareGuards.checkAuth()

    if (isAuthenticated) {
      // Проверяем, есть ли параметр redirect
      const redirectTo = url.searchParams.get('redirect')

      if (redirectTo && redirectTo !== ROUTES.AUTH.LOGIN) {
        // Перенаправляем на сохраненный URL
        throw redirect(redirectTo)
      } else {
        // Перенаправляем на главную страницу
        throw redirect(ROUTES.POSTS.INDEX)
      }
    }

    return null
  }

  /**
   * Опциональная проверка авторизации (не перенаправляет)
   */
  static async optionalAuth() {
    try {
      const { isAuthenticated, user } = await MiddlewareGuards.checkAuth()
      return { isAuthenticated, user }
    } catch (error) {
      console.error('Optional auth check failed:', error)
      return { isAuthenticated: false, user: null }
    }
  }

  /**
   * Action для логина с редиректом
   */
  static async loginAction({ request }) {
    const formData = await request.formData()
    const url = new URL(request.url)

    const credentials = {
      login: formData.get('login'),
      password: formData.get('password'),
    }

    try {
      await authApi.login(credentials)

      // Очищаем кэш для принудительной перепроверки
      MiddlewareGuards.clearCache()

      // Получаем redirect URL из параметров или используем по умолчанию
      const redirectTo = url.searchParams.get('redirect') || ROUTES.POSTS.INDEX

      throw redirect(redirectTo)
    } catch (error) {
      console.error('Login action failed:', error)

      return {
        error: error.message || 'Login failed',
        success: false,
        status: error.status || 500
      }
    }
  }

  /**
   * Action для логаута
   */
  static async logoutAction() {
    try {
      await authApi.logout()
    } catch (error) {
      console.error('Logout action failed:', error)
      // Продолжаем выполнение даже если запрос не удался
    }

    // В любом случае очищаем локальное состояние
    MiddlewareGuards.clearCache()
    throw redirect(ROUTES.AUTH.LOGIN)
  }

  /**
   * Action для регистрации
   */
  static async registerAction({ request }) {
    const formData = await request.formData()

    const userData = {
      login: formData.get('login'),
      email: formData.get('email'),
      password: formData.get('password'),
      full_name: formData.get('full_name'),
    }

    try {
      await authApi.register(userData)

      // После успешной регистрации перенаправляем на логин
      throw redirect(ROUTES.AUTH.LOGIN + '?message=registration-success')
    } catch (error) {
      console.error('Register action failed:', error)

      return {
        error: error.message || 'Registration failed',
        success: false,
        status: error.status || 500
      }
    }
  }

  /**
   * Получить данные пользователя из кэша
   */
  static getUser() {
    return this.authCache.user
  }

  /**
   * Проверить, авторизован ли пользователь (из кэша)
   */
  static getIsAuthenticated() {
    return this.authCache.isAuthenticated
  }

  /**
   * Принудительно обновить состояние авторизации
   */
  static async refreshAuthState() {
    this.clearCache()
    return this.checkAuth()
  }
}