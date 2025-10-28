import { useCallback, useState } from 'react'

/**
 * useToggleState
 * Хук, который хранит булево значение и предоставляет функцию для переключения state.
 *
 * @param initialState Начальное значение state (по умолчанию false).
 * @returns Массив из трёх элементов:
 *  - [0]: текущее булево значение
 *  - [1]: функция toggle(), которая переключает булево состояние
 *  - [2]: стандартный setter (аналогичный useState) для гибкого управления
 */
export function useToggleState(
  initialState = false
) {
  const [state, setState] = useState(initialState)

  /**
   * toggle: переключает state с true на false и обратно.
   * Используем useCallback для оптимизации.
   */
  const toggleState = useCallback(() => {
    setState(prev => !prev)
  }, [])

  return [state, toggleState, setState]
}
