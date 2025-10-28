import { z } from 'zod'

import { sanitize } from '../../utils/Sanitizer.js'

// Базовые схемы для повторного использования (импортируем из Auth валидации)
const emailSchema = z
  .email('Invalid email format')
  .max(255, 'Email must be less than 255 characters')
  .toLowerCase()
  .trim()

const loginSchema = z
  .string()
  .min(3, 'Login must be at least 3 characters long')
  .max(50, 'Login must be less than 50 characters')
  .regex(
    /^[a-zA-Z0-9_-]+$/,
    'Login can only contain letters, numbers, underscore and dash'
  )
  .trim()

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters long')
  .max(128, 'Password must be less than 128 characters')
  .regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/,
    'Password must contain at least one lowercase letter, one uppercase letter, and one number'
  )

const fullNameSchema = z
  .string()
  .min(1, 'Full name is required')
  .max(100, 'Full name must be less than 100 characters')
  .trim()
  .transform(sanitize)

const roleSchema = z.enum(['user', 'admin'], {
  errorMap: () => ({ message: 'Role must be either "user" or "admin"' })
})

const avatarSchema = z
  .string()
  .max(255, 'Avatar path must be less than 255 characters')
  .trim()
  .optional()

const idSchema = z
  .string()
  .regex(/^\d+$/, 'ID must be a positive integer')
  .transform(val => parseInt(val, 10))

// Схемы для валидации параметров URL
export const userIdParamSchema = z.object({
  user_id: idSchema
})

export const userIdNumberParamSchema = z.object({
  id: idSchema
})

export const loginParamSchema = z.object({
  login: loginSchema
})

// Схемы для валидации тела запроса
export const createUserSchema = z
  .object({
    login: loginSchema,
    email: emailSchema,
    password: passwordSchema,
    full_name: fullNameSchema,
    role: roleSchema.optional().default('user')
  })
  .strict()

export const updateUserSchema = z
  .object({
    login: loginSchema.optional(),
    email: emailSchema.optional(),
    full_name: fullNameSchema.optional(),
    role: roleSchema.optional()
  })
  .strict()
  .refine(data => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update'
  })

export const updateAvatarSchema = z
  .object({
    avatar: avatarSchema
  })
  .strict()

export const patchSettingsSchema = z
  .object({
    login: loginSchema.optional(),
    email: emailSchema.optional(),
    full_name: fullNameSchema.optional(),
    password: passwordSchema.optional(),
    avatar: avatarSchema
  })
  .strict()
  .refine(data => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update'
  })

// Схемы для валидации query параметров
export const usersQuerySchema = z
  .object({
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
    role: roleSchema.optional(),
    search: z
      .string()
      .min(1, 'Search query must not be empty')
      .max(100, 'Search query must be less than 100 characters')
      .trim()
      .optional()
  })
  .optional()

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
export const UserSchemas = {
  userIdParam: userIdParamSchema,
  userIdNumberParam: userIdNumberParamSchema,
  loginParam: loginParamSchema,
  createUser: createUserSchema,
  updateUser: updateUserSchema,
  updateAvatar: updateAvatarSchema,
  patchSettings: patchSettingsSchema,
  usersQuery: usersQuerySchema
}
