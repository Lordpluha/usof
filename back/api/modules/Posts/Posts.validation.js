import { z } from 'zod'

import { sanitize } from '../../utils/Sanitizer.js'

// Базовые схемы для повторного использования
const postTitleSchema = z
  .string()
  .min(1, 'Post title is required')
  .max(200, 'Post title must be less than 200 characters')
  .trim()
  .transform(sanitize)

const postContentSchema = z
  .string()
  .min(1, 'Post content is required')
  .max(50000, 'Post content must be less than 50000 characters')
  .trim()
  .transform(sanitize)

const postStatusSchema = z
  .string()
  .transform(val => val.toLowerCase())
  .pipe(z.enum(['active', 'inactive'], {
    errorMap: () => ({
      message: 'Post status must be either "active" or "inactive"'
    })
  }))
  .transform(val => val.toUpperCase())

const idSchema = z
  .string()
  .regex(/^\d+$/, 'ID must be a positive integer')
  .transform(val => parseInt(val, 10))

const categoryIdSchema = z
  .array(z.number().int().positive('Category ID must be a positive integer'))
  .min(1, 'At least one category is required')
  .max(10, 'Maximum 10 categories allowed')

const likeTypeSchema = z.enum(['LIKE', 'DISLIKE'], {
  errorMap: () => ({ message: 'Like type must be either "LIKE" or "DISLIKE"' })
})

const commentContentSchema = z
  .string()
  .min(1, 'Comment content is required')
  .max(5000, 'Comment content must be less than 5000 characters')
  .trim()
  .transform(sanitize)

const sortBySchema = z.enum(['date', 'rating', 'title'], {
  errorMap: () => ({ message: 'Sort by must be one of: date, rating, title' })
})

// Схемы для валидации параметров URL
export const postIdParamSchema = z.object({
  post_id: idSchema
})

// Схемы для валидации тела запроса
export const createPostSchema = z
  .object({
    title: postTitleSchema,
    content: postContentSchema,
    status: postStatusSchema.optional().default('active'),
    categories: categoryIdSchema.optional()
  })
  .strict()

export const updatePostSchema = z
  .object({
    title: postTitleSchema.optional(),
    content: postContentSchema.optional(),
    status: postStatusSchema.optional(),
    categories: categoryIdSchema.optional()
  })
  .strict()

export const createCommentSchema = z
  .object({
    content: commentContentSchema,
    parent_comment_id: z
      .number()
      .int()
      .positive('Parent comment ID must be a positive integer')
      .optional()
  })
  .strict()

export const createPostLikeSchema = z
  .object({
    type: likeTypeSchema
  })
  .strict()

// Схемы для валидации query параметров
export const postsQuerySchema = z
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
    sortBy: sortBySchema.optional(),
    status: postStatusSchema.optional(),
    title: z
      .string()
      .max(200, 'Search title must be less than 200 characters')
      .trim()
      .optional(),
    dateFrom: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
      .optional(),
    dateTo: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
      .optional(),
    categories: z
      .union([
        z.string().transform(val => val.split(',').map(Number).filter(Boolean)),
        z.array(z.string()).transform(val => val.map(Number).filter(Boolean))
      ])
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
export const PostsSchemas = {
  postIdParam: postIdParamSchema,
  createPost: createPostSchema,
  updatePost: updatePostSchema,
  createComment: createCommentSchema,
  createPostLike: createPostLikeSchema,
  postsQuery: postsQuerySchema
}
