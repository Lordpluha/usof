import { z } from 'zod'

import { sanitize } from '../../utils/Sanitizer.js'

// Базовые схемы для повторного использования
const commentContentSchema = z
  .string()
  .min(1, 'Comment content is required')
  .max(5000, 'Comment content must be less than 5000 characters')
  .trim()
  .transform(sanitize)

const idSchema = z
  .string()
  .regex(/^\d+$/, 'ID must be a positive integer')
  .transform(val => parseInt(val, 10))

const likeTypeSchema = z.enum(['LIKE', 'DISLIKE'], {
  errorMap: () => ({ message: 'Like type must be either "LIKE" or "DISLIKE"' })
})

// Схемы для валидации параметров URL
export const commentIdParamSchema = z.object({
  comment_id: idSchema
})

// Схемы для валидации тела запроса
export const updateCommentSchema = z
  .object({
    content: commentContentSchema.optional()
  })
  .strict()

export const createLikeSchema = z
  .object({
    type: likeTypeSchema
  })
  .strict()

// Схемы для валидации query параметров
export const commentQuerySchema = z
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
export const CommentsSchemas = {
  commentIdParam: commentIdParamSchema,
  updateComment: updateCommentSchema,
  createLike: createLikeSchema,
  commentQuery: commentQuerySchema
}
