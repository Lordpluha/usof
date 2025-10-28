import { Router } from 'express'

import { requireAccessToken, requireAdmin } from '../../middleware/index.js'

import CategoriesService from './Categories.service.js'
import {
    categoryIdParamSchema,
    createCategorySchema,
    getPostsQuerySchema,
    updateCategorySchema,
    validateBody,
    validateParams,
    validateQuery
} from './Categories.validation.js'

const router = Router()

// GET /api/categories - получить все категории (публичный)
router.get('/categories', async (req, res) => {
  try {
    const categories = await CategoriesService.getAll()
    return res.json(categories)
  } catch (err) {
    return res.status(err.status || 500).json({ message: err.message })
  }
})

// GET /api/categories/:category_id - получить категорию по ID (публичный)
router.get(
  '/categories/:category_id',
  validateParams(categoryIdParamSchema),
  async (req, res) => {
    try {
      const category = await CategoriesService.getById(req.params.category_id)
      return res.json(category)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// POST /api/categories - создать новую категорию (требует авторизации)
router.post(
  '/categories',
  requireAccessToken,
  validateBody(createCategorySchema),
  async (req, res) => {
    try {
      const category = await CategoriesService.create(req.body)
      return res.status(201).json(category)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// PATCH /api/categories/:category_id - обновить категорию (требует авторизации)
router.patch(
  '/categories/:category_id',
  requireAccessToken,
  validateParams(categoryIdParamSchema),
  validateBody(updateCategorySchema),
  async (req, res) => {
    try {
      const category = await CategoriesService.update(
        req.params.category_id,
        req.body
      )
      return res.json(category)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// DELETE /api/categories/:category_id - удалить категорию (только для админов)
router.delete(
  '/categories/:category_id',
  requireAccessToken,
  requireAdmin,
  validateParams(categoryIdParamSchema),
  async (req, res) => {
    try {
      const force =
        req.query.force === 'true' || (req.body && req.body.force === true)
      const result = await CategoriesService.delete(
        req.params.category_id,
        force
      )
      return res.json(result)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// GET /api/categories/:category_id/posts - получить посты категории (публичный)
router.get(
  '/categories/:category_id/posts',
  validateParams(categoryIdParamSchema),
  validateQuery(getPostsQuerySchema),
  async (req, res) => {
    try {
      const queryParams = req.validatedQuery || {}
      const { page, limit } = queryParams
      const result = await CategoriesService.getPosts(
        req.params.category_id,
        page,
        limit
      )
      return res.json(result)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

export default router
