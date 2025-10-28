import { useEffect, useState } from 'react'

/**
 * Hook для debounce значения
 * @param {any} value - Значение для debounce
 * @param {number} delay - Задержка в миллисекундах (по умолчанию 500)
 * @returns {any} - Debounced значение
 */
export const useDebounce = (value, delay = 500) => {
  const [debouncedValue, setDebouncedValue] = useState(value)

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(handler)
    }
  }, [value, delay])

  return debouncedValue
}
