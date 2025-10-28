import { AuthContext } from '@shared/contexts'
import { useContext } from 'react'

/**
 * Хук для использования контекста авторизации
 */
export const useAuthContext = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuthContext must be used within an AuthProvider')
  }
  return context
}