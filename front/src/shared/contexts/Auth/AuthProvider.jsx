import { AuthContext } from '@shared/contexts'
import { useState } from 'react'

/**
 * Простой провайдер авторизации
 * Теперь useAuth работает напрямую с React Query, без циклической зависимости
 */
export const AuthProvider = ({ children }) => {
  // Простое пустое значение контекста для совместимости
  const [authState] = useState({})

  return (
    <AuthContext.Provider value={authState}>
      {children}
    </AuthContext.Provider>
  )
}