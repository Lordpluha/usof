import { z } from 'zod'

// Базовые схемы
const categoryIdSchema = z
  .string()
  .regex(/^\d+$/, 'Category ID must be a number')
  .transform(val => parseInt(val, 10))
  .pipe(z.number().positive('Category ID must be a positive number'))

const categoryTitleSchema = z
  .string()
  .min(1, 'Category title is required')
  .max(100, 'Category title must be less than 100 characters')
  .trim()

const categoryDescriptionSchema = z
  .string()
  .max(500, 'Category description must be less than 500 characters')
  .trim()
  .optional()

// Схемы для различных операций
export const createCategorySchema = z.object({
  title: categoryTitleSchema,
  description: categoryDescriptionSchema
})

export const updateCategorySchema = z
  .object({
    title: categoryTitleSchema.optional(),
    description: categoryDescriptionSchema
  })
  .refine(data => data.title !== undefined || data.description !== undefined, {
    message: 'At least one field (title or description) must be provided',
    path: ['title']
  })

export const categoryIdParamSchema = z.object({
  category_id: categoryIdSchema
})

export const deleteCategorySchema = z.object({
  force: z.boolean().optional().default(false)
})

export const getPostsQuerySchema = z.object({
  page: z
    .string()
    .regex(/^\d+$/, 'Page must be a number')
    .transform(val => parseInt(val, 10))
    .pipe(z.number().positive('Page must be a positive number'))
    .optional()
    .default(1),
  limit: z
    .string()
    .regex(/^\d+$/, 'Limit must be a number')
    .transform(val => parseInt(val, 10))
    .pipe(
      z
        .number()
        .min(1, 'Limit must be at least 1')
        .max(100, 'Limit must be at most 100')
    )
    .optional()
    .default(10)
})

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
          message: err.message || 'Query validation error',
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
} // Экспорт всех схем для удобства
export const CategoriesSchemas = {
  create: createCategorySchema,
  update: updateCategorySchema,
  categoryIdParam: categoryIdParamSchema,
  delete: deleteCategorySchema,
  getPostsQuery: getPostsQuerySchema
}
