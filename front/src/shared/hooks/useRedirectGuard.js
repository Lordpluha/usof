import { useEffect, useRef } from 'react'
import { useLocation } from 'react-router'

/**
 * Хук для предотвращения циклических редиректов
 */
export const useRedirectGuard = () => {
  const location = useLocation()
  const lastPathRef = useRef(null)
  const redirectCountRef = useRef(0)
  const resetTimeoutRef = useRef(null)

  useEffect(() => {
    const currentPath = location.pathname + location.search

    // Если путь изменился, сбрасываем счетчик
    if (lastPathRef.current !== currentPath) {
      lastPathRef.current = currentPath
      redirectCountRef.current = 0

      // Очищаем предыдущий таймер
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current)
      }

      // Устанавливаем новый таймер для сброса счетчика
      resetTimeoutRef.current = setTimeout(() => {
        redirectCountRef.current = 0
      }, 5000) // Сбрасываем счетчик через 5 секунд
    }

    return () => {
      if (resetTimeoutRef.current) {
        clearTimeout(resetTimeoutRef.current)
      }
    }
  }, [location])

  const checkRedirectLimit = (limit = 3) => {
    redirectCountRef.current += 1

    if (redirectCountRef.current > limit) {
      console.warn('Too many redirects detected, stopping navigation')
      return false
    }

    return true
  }

  return {
    checkRedirectLimit,
    redirectCount: redirectCountRef.current
  }
}