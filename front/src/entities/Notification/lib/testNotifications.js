import { NotificationApi } from '../api'

/**
 * Utility functions for testing notification system
 */

export const createTestNotification = async (userId, type = 'info') => {
  const testMessages = {
    info: {
      title: 'Welcome!',
      message: 'Your account has been set up successfully.',
    },
    success: {
      title: 'Success',
      message: 'Your password has been changed successfully.',
    },
    error: {
      title: 'Error',
      message: 'Something went wrong. Please try again.',
    },
    warning: {
      title: 'Warning',
      message: 'Please verify your email address.',
    },
  }

  const notification = testMessages[type] || testMessages.info

  try {
    const result = await NotificationApi.create({
      userId,
      type,
      title: notification.title,
      message: notification.message,
    })
    console.log('Test notification created:', result)
    return result
  } catch (error) {
    console.error('Failed to create test notification:', error)
    throw error
  }
}

export const createPasswordChangeNotification = async (userId) => {
  return createTestNotification(userId, 'success')
}

export const create2FANotification = async (userId, enabled = true) => {
  const message = enabled
    ? 'Two-factor authentication has been enabled for your account.'
    : 'Two-factor authentication has been disabled for your account.'

  try {
    const result = await NotificationApi.create({
      userId,
      type: 'info',
      title: '2FA Updated',
      message,
    })
    console.log('2FA notification created:', result)
    return result
  } catch (error) {
    console.error('Failed to create 2FA notification:', error)
    throw error
  }
}