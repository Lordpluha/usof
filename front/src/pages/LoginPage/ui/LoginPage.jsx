import { useState } from 'react'
import { LoginForm } from './LoginForm'
import { TwoFactorForm } from './TwoFactorForm'

export const LoginPage = () => {
  const [showTwoFactor, setShowTwoFactor] = useState(false)
  const [loginData, setLoginData] = useState(null)

  const handleRequires2FA = (data) => {
    setLoginData(data)
    setShowTwoFactor(true)
  }

  const handleTwoFactorSuccess = () => {
    setShowTwoFactor(false)
    setLoginData(null)
  }

  const handleBackToLogin = () => {
    setShowTwoFactor(false)
    setLoginData(null)
  }

  if (showTwoFactor) {
    return (
      <TwoFactorForm
        loginData={loginData}
        onSuccess={handleTwoFactorSuccess}
        onBack={handleBackToLogin}
      />
    )
  }

  return (
    <LoginForm onRequires2FA={handleRequires2FA} />
  )
}
