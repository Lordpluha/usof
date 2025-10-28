import { z } from 'zod'

// Базовые схемы для повторного использования
const notificationTypeSchema = z.enum(['post_like', 'comment_like', 'new_comment', 'info', 'success', 'error', 'warning'], {
  errorMap: () => ({ message: 'Notification type must be one of: post_like, comment_like, new_comment, info, success, error, warning' })
})

const idSchema = z
  .string()
  .regex(/^\d+$/, 'ID must be a positive integer')
  .transform(val => parseInt(val, 10))

// Схемы для валидации параметров URL
export const notificationIdParamSchema = z.object({
  notification_id: idSchema
})

// Схемы для валидации query параметров
export const notificationsQuerySchema = z.object({
  page: z
    .string()
    .regex(/^\d+$/, 'Page must be a positive integer')
    .transform(val => parseInt(val, 10))
    .refine(val => val > 0, 'Page must be greater than 0')
    .optional(),
  limit: z
    .string()
    .regex(/^\d+$/, 'Limit must be a positive integer')
    .transform(val => parseInt(val, 10))
    .refine(val => val > 0 && val <= 100, 'Limit must be between 1 and 100')
    .optional(),
  type: notificationTypeSchema.optional(),
  is_read: z
    .string()
    .transform(val => val === 'true')
    .optional(),
  since: z
    .string()
    .regex(/^\d+$/, 'Since must be a timestamp')
    .transform(val => parseInt(val, 10))
    .optional()
}).optional()

// Схемы для long polling
export const longPollingQuerySchema = z.object({
  since: z
    .string()
    .regex(/^\d+$/, 'Since must be a timestamp')
    .transform(val => parseInt(val, 10))
    .optional(),
  timeout: z
    .string()
    .regex(/^\d+$/, 'Timeout must be a positive integer')
    .transform(val => parseInt(val, 10))
    .refine(val => val > 0 && val <= 60, 'Timeout must be between 1 and 60 seconds')
    .optional()
}).optional()

// Схемы для валидации тела запроса
export const createNotificationSchema = z.object({
  userId: z.number().int().positive('User ID must be a positive integer').optional(),
  type: notificationTypeSchema.optional(),
  title: z.string().min(1, 'Title is required').max(255, 'Title must be less than 255 characters'),
  message: z.string().min(1, 'Message is required').max(1000, 'Message must be less than 1000 characters'),
  related_post_id: z.number().int().positive('Post ID must be a positive integer').optional(),
  related_comment_id: z.number().int().positive('Comment ID must be a positive integer').optional(),
  from_user_id: z.number().int().positive('From user ID must be a positive integer').optional()
}).strict()

export const markAsReadSchema = z.object({
  notification_ids: z
    .array(z.number().int().positive('Notification ID must be a positive integer'))
    .min(1, 'At least one notification ID is required')
    .max(100, 'Maximum 100 notification IDs allowed')
}).strict()

// Middleware для валидации
export const validateBody = schema => {
  return (req, res, next) => {
    try {
      const validatedData = schema.parse(req.body)
      req.body = validatedData
      next()
    } catch (error) {
      if (error instanceof z.ZodError) {
        const issues = error.issues || []
        const errors = issues.map(err => ({
          field: err.path?.join('.') || 'unknown',
          message: err.message || 'Validation error',
          code: err.code || 'invalid'
        }))

        return res.status(400).json({
          message: 'Validation failed',
          errors: errors,
          details: issues[0]?.message || 'Invalid input data'
        })
      }

      return res.status(500).json({
        message: 'Internal validation error',
        error: error.message
      })
    }
  }
}

export const validateParams = schema => {
  return (req, res, next) => {
    try {
      const validatedData = schema.parse(req.params)
      req.params = validatedData
      next()
    } catch (error) {
      if (error instanceof z.ZodError) {
        const issues = error.issues || []
        const errors = issues.map(err => ({
          field: err.path?.join('.') || 'unknown',
          message: err.message || 'Parameter validation error',
          code: err.code || 'invalid'
        }))

        return res.status(400).json({
          message: 'Invalid URL parameters',
          errors: errors,
          details: issues[0]?.message || 'Invalid parameters'
        })
      }

      return res.status(500).json({
        message: 'Internal validation error',
        error: error.message
      })
    }
  }
}

export const validateQuery = schema => {
  return (req, res, next) => {
    try {
      const validatedData = schema.parse(req.query)
      req.validatedQuery = validatedData
      next()
    } catch (error) {
      if (error instanceof z.ZodError) {
        const issues = error.issues || []
        const errors = issues.map(err => ({
          field: err.path?.join('.') || 'unknown',
          message: err.message || 'Query parameter validation error',
          code: err.code || 'invalid'
        }))

        return res.status(400).json({
          message: 'Invalid query parameters',
          errors: errors,
          details: issues[0]?.message || 'Invalid query parameters'
        })
      }

      return res.status(500).json({
        message: 'Internal validation error',
        error: error.message
      })
    }
  }
}

// Экспорт всех схем для удобства
export const NotificationsSchemas = {
  notificationIdParam: notificationIdParamSchema,
  notificationsQuery: notificationsQuerySchema,
  longPollingQuery: longPollingQuerySchema,
  createNotification: createNotificationSchema,
  markAsRead: markAsReadSchema
}
