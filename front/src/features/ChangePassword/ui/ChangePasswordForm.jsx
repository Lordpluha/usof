import { useChangePassword } from '@entities/User'
import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Input, Label } from '@shared/ui'
import { AlertCircle, Check, Eye, EyeOff, Key } from 'lucide-react'
import { useState } from 'react'

/**
 * Компонент для изменения пароля
 */
export const ChangePasswordForm = () => {
  const [formData, setFormData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false
  })
  const [validationErrors, setValidationErrors] = useState({})

  const changePasswordMutation = useChangePassword()

  const validateForm = () => {
    const errors = {}

    // Проверка текущего пароля
    if (!formData.currentPassword) {
      errors.currentPassword = 'Введите текущий пароль'
    }

    // Проверка нового пароля
    if (!formData.newPassword) {
      errors.newPassword = 'Введите новый пароль'
    } else if (formData.newPassword.length < 6) {
      errors.newPassword = 'Password должен содержать минимум 6 символов'
    } else if (formData.newPassword === formData.currentPassword) {
      errors.newPassword = 'New Password должен отличаться от текущего'
    }

    // Проверка подтверждения пароля
    if (!formData.confirmPassword) {
      errors.confirmPassword = 'Подтвердите новый пароль'
    } else if (formData.confirmPassword !== formData.newPassword) {
      errors.confirmPassword = 'Пароли не совпадают'
    }

    setValidationErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }))

    // Очищаем ошибку для этого поля
    if (validationErrors[field]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  const togglePasswordVisibility = (field) => {
    setShowPasswords(prev => ({ ...prev, [field]: !prev[field] }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    try {
      await changePasswordMutation.mutateAsync({
        currentPassword: formData.currentPassword,
        newPassword: formData.newPassword
      })

      // Очищаем форму после успешного изменения
      setFormData({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
      })
      setValidationErrors({})
    } catch (error) {
      // Ошибка уже обработана в хуке useChangePassword
      console.error('Form submission error:', error)
    }
  }

  const getPasswordStrength = (password) => {
    if (!password) return { level: 0, text: '', color: '' }

    let score = 0
    if (password.length >= 6) score++
    if (password.length >= 8) score++
    if (/[A-Z]/.test(password)) score++
    if (/[a-z]/.test(password)) score++
    if (/[0-9]/.test(password)) score++
    if (/[^A-Za-z0-9]/.test(password)) score++

    if (score <= 2) return { level: 1, text: 'Слабый', color: 'text-red-600' }
    if (score <= 4) return { level: 2, text: 'Средний', color: 'text-yellow-600' }
    return { level: 3, text: 'Сильный', color: 'text-green-600' }
  }

  const passwordStrength = getPasswordStrength(formData.newPassword)

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Key className="h-5 w-5" />
          Password Change
        </CardTitle>
        <CardDescription>
          Update your password to ensure account security
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Current Password */}
          <div className="space-y-2">
            <Label htmlFor="currentPassword">Current Password</Label>
            <div className="relative">
              <Input
                id="currentPassword"
                type={showPasswords.current ? 'text' : 'password'}
                value={formData.currentPassword}
                onChange={(e) => handleInputChange('currentPassword', e.target.value)}
                disabled={changePasswordMutation.isPending}
                className={validationErrors.currentPassword ? 'border-red-500' : ''}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-2 top-1/2 -translate-y-1/2 h-auto p-1"
                onClick={() => togglePasswordVisibility('current')}
              >
                {showPasswords.current ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>
            {validationErrors.currentPassword && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {validationErrors.currentPassword}
              </p>
            )}
          </div>

          {/* New Password */}
          <div className="space-y-2">
            <Label htmlFor="newPassword">New Password</Label>
            <div className="relative">
              <Input
                id="newPassword"
                type={showPasswords.new ? 'text' : 'password'}
                value={formData.newPassword}
                onChange={(e) => handleInputChange('newPassword', e.target.value)}
                disabled={changePasswordMutation.isPending}
                className={validationErrors.newPassword ? 'border-red-500' : ''}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-2 top-1/2 -translate-y-1/2 h-auto p-1"
                onClick={() => togglePasswordVisibility('new')}
              >
                {showPasswords.new ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>

            {/* Индикатор силы пароля */}
            {formData.newPassword && !validationErrors.newPassword && (
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-300 ${
                        passwordStrength.level === 1 ? 'bg-red-500 w-1/3' :
                        passwordStrength.level === 2 ? 'bg-yellow-500 w-2/3' :
                        'bg-green-500 w-full'
                      }`}
                    />
                  </div>
                  <span className={`text-sm font-medium ${passwordStrength.color}`}>
                    {passwordStrength.text}
                  </span>
                </div>
              </div>
            )}

            {validationErrors.newPassword && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {validationErrors.newPassword}
              </p>
            )}
          </div>

          {/* Подтверждение пароля */}
          <div className="space-y-2">
            <Label htmlFor="confirmPassword">Submit New Password</Label>
            <div className="relative">
              <Input
                id="confirmPassword"
                type={showPasswords.confirm ? 'text' : 'password'}
                value={formData.confirmPassword}
                onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
                disabled={changePasswordMutation.isPending}
                className={validationErrors.confirmPassword ? 'border-red-500' : ''}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-2 top-1/2 -translate-y-1/2 h-auto p-1"
                onClick={() => togglePasswordVisibility('confirm')}
              >
                {showPasswords.confirm ? (
                  <EyeOff className="h-4 w-4" />
                ) : (
                  <Eye className="h-4 w-4" />
                )}
              </Button>
            </div>

            {/* Индикатор совпадения паролей */}
            {formData.confirmPassword && formData.newPassword && (
              <div className="flex items-center gap-1 text-sm">
                {formData.confirmPassword === formData.newPassword ? (
                  <>
                    <Check className="h-3 w-3 text-green-600" />
                    <span className="text-green-600">Passwords match</span>
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-3 w-3 text-red-600" />
                    <span className="text-red-600">Passwords do not match</span>
                  </>
                )}
              </div>
            )}

            {validationErrors.confirmPassword && (
              <p className="text-sm text-red-600 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" />
                {validationErrors.confirmPassword}
              </p>
            )}
          </div>

          {/* Кнопка отправки */}
          <Button
            type="submit"
            disabled={changePasswordMutation.isPending}
            className="w-full"
          >
            {changePasswordMutation.isPending ? 'Changing...' : 'Change Password'}
          </Button>
        </form>
      </CardContent>
    </Card>
  )
}