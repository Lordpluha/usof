import { z } from 'zod'

export const createPostSchema = z.object({
  title: z
    .string()
    .min(1, 'Title required')
    .max(200, 'Title must be less than 200 characters')
    .trim(),
  content: z
    .string()
    .min(1, 'Content of posts are required')
    .max(50000, 'Content of posts must be less than 50000 characters')
    .trim(),
  status: z.enum(['active', 'inactive']).default('active'),
  categories: z
    .array(z.number().int().positive())
    .min(1, 'Select at least 1 category')
    .max(10, 'Maximum 10 categories')
})

