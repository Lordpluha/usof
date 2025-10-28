import { Router } from 'express'

import { requireAccessToken } from '../../middleware/index.js'

import PostsService from './Posts.service.js'
import {
  createCommentSchema,
  createPostLikeSchema,
  createPostSchema,
  postIdParamSchema,
  postsQuerySchema,
  updatePostSchema,
  validateBody,
  validateParams,
  validateQuery
} from './Posts.validation.js'

const router = Router()

// GET /api/posts - получить все посты (публичный)
router.get('/posts', validateQuery(postsQuerySchema), async (req, res) => {
  try {
    const queryParams = req.validatedQuery || {}
    const { page, limit, sortBy, status, title, dateFrom, dateTo, categories } =
      queryParams
    let options = {}
    if (sortBy) options.sortBy = sortBy
    if (status) options.status = status
    if (title) options.title = title
    if (dateFrom) options.dateFrom = dateFrom
    if (dateTo) options.dateTo = dateTo
    if (categories) {
      // categories can be comma-separated string or array
      if (Array.isArray(categories)) {
        options.categories = categories.map(Number).filter(Boolean)
      } else if (typeof categories === 'string') {
        options.categories = categories.split(',').map(Number).filter(Boolean)
      }
    }
    const result = await PostsService.getAll(page, limit, options)
    return res.json(result)
  } catch (err) {
    return res.status(err.status || 500).json({ message: err.message })
  }
})

// GET /api/posts/:post_id - получить пост по ID (публичный)
router.get(
  '/posts/:post_id',
  validateParams(postIdParamSchema),
  async (req, res) => {
    try {
      const post = await PostsService.getById(req.params.post_id)
      return res.json(post)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// POST /api/posts - создать новый пост
router.post(
  '/posts',
  requireAccessToken,
  validateBody(createPostSchema),
  async (req, res) => {
    try {
      const post = await PostsService.create(req.userId, req.body)
      return res.status(201).json(post)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// PATCH /api/posts/:post_id - обновить пост
router.patch(
  '/posts/:post_id',
  requireAccessToken,
  validateParams(postIdParamSchema),
  validateBody(updatePostSchema),
  async (req, res) => {
    try {
      const post = await PostsService.update(
        req.params.post_id,
        req.userId,
        req.body
      )
      return res.json(post)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// DELETE /api/posts/:post_id - удалить пост
router.delete(
  '/posts/:post_id',
  requireAccessToken,
  validateParams(postIdParamSchema),
  async (req, res) => {
    try {
      const result = await PostsService.delete(req.params.post_id, req.userId)
      return res.json(result)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// GET /api/posts/:post_id/comments - получить комментарии поста (публичный)
router.get(
  '/posts/:post_id/comments',
  validateParams(postIdParamSchema),
  async (req, res) => {
    try {
      const comments = await PostsService.getComments(req.params.post_id)
      return res.json(comments)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// POST /api/posts/:post_id/comments - создать комментарий к посту
router.post(
  '/posts/:post_id/comments',
  requireAccessToken,
  validateParams(postIdParamSchema),
  validateBody(createCommentSchema),
  async (req, res) => {
    try {
      const comment = await PostsService.createComment(
        req.params.post_id,
        req.userId,
        req.body
      )
      return res.status(201).json(comment)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// GET /api/posts/:post_id/categories - получить категории поста (публичный)
router.get(
  '/posts/:post_id/categories',
  validateParams(postIdParamSchema),
  async (req, res) => {
    try {
      const categories = await PostsService.getCategories(req.params.post_id)
      return res.json(categories)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// GET /api/posts/:post_id/like - получить лайки поста (публичный)
router.get(
  '/posts/:post_id/like',
  validateParams(postIdParamSchema),
  async (req, res) => {
    try {
      const likes = await PostsService.getLikes(req.params.post_id)
      return res.json(likes)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// POST /api/posts/:post_id/like - создать лайк поста
router.post(
  '/posts/:post_id/like',
  requireAccessToken,
  validateParams(postIdParamSchema),
  validateBody(createPostLikeSchema),
  async (req, res) => {
    try {
      const result = await PostsService.createReaction(
        req.params.post_id,
        req.userId,
        req.body
      )
      return res.status(201).json(result)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// DELETE /api/posts/:post_id/like - удалить лайк поста
router.delete(
  '/posts/:post_id/like',
  requireAccessToken,
  validateParams(postIdParamSchema),
  async (req, res) => {
    try {
      const result = await PostsService.deleteLike(
        req.params.post_id,
        req.userId
      )
      return res.json(result)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// POST /api/posts/:post_id/favorite - добавить пост в избранное
router.post(
  '/posts/:post_id/favorite',
  requireAccessToken,
  validateParams(postIdParamSchema),
  async (req, res) => {
    try {
      const result = await PostsService.addToFavorites(
        req.params.post_id,
        req.userId
      )
      return res.status(201).json(result)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// DELETE /api/posts/:post_id/favorite - удалить пост из избранного
router.delete(
  '/posts/:post_id/favorite',
  requireAccessToken,
  validateParams(postIdParamSchema),
  async (req, res) => {
    try {
      const result = await PostsService.removeFromFavorites(
        req.params.post_id,
        req.userId
      )
      return res.json(result)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

export default router
