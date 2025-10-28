'use client'

import { useCallback, useEffect, useState } from 'react'

/**
 * usePersistedState
 * Хук, который синхронизирует состояние с localStorage.
 *
 * @param {string} key Ключ, под которым значение будет храниться в localStorage.
 * @param {T} initialValue Начальное значение, если в localStorage ничего нет.
 * @returns Массив, аналогичный useState: [значение, функция для изменения значения].
 */
export function usePersistedState(
  key,
  initialValue
) {
  const [state, setState] = useState(() => {
    if (typeof window === 'undefined') {
      return initialValue
    }

    try {
      const storedValue = localStorage.getItem(key)
      return storedValue ? (JSON.parse(storedValue)) : initialValue
    } catch (error) {
      console.warn('Error while reading from localStorage:', error)
      return initialValue
    }
  })

  const clear = useCallback(() => {
    localStorage.removeItem(key)
  }, [key])

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state))
    } catch (error) {
      console.warn('Error while write into localStorage:', error)
    }
  }, [key, state])

  return [state, setState, clear]
}
