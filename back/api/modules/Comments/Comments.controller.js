import { Router } from 'express'

import { requireAccessToken } from '../../middleware/index.js'

import CommentsService from './Comments.service.js'
import {
    commentIdParamSchema,
    createLikeSchema,
    updateCommentSchema,
    validateBody,
    validateParams
} from './Comments.validation.js'

const router = Router()

// GET /api/comments/:comment_id - получить комментарий по ID (публичный)
router.get(
  '/comments/:comment_id',
  async (req, res) => {
    const comment = await CommentsService.getById(req.params.comment_id)
    return res.json(comment)
  }
)

// GET /api/comments/:comment_id/replies - получить ответы на комментарий (публичный)
router.get(
  '/comments/:comment_id/replies',
  validateParams(commentIdParamSchema),
  async (req, res) => {
    try {
      const replies = await CommentsService.getReplies(req.params.comment_id)
      return res.json(replies)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// PATCH /api/comments/:comment_id - обновить комментарий
router.patch(
  '/comments/:comment_id',
  requireAccessToken,
  validateParams(commentIdParamSchema),
  validateBody(updateCommentSchema),
  async (req, res) => {
    try {
      const comment = await CommentsService.update(
        req.params.comment_id,
        req.userId,
        req.body
      )
      return res.json(comment)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// DELETE /api/comments/:comment_id - удалить комментарий
router.delete(
  '/comments/:comment_id',
  requireAccessToken,
  validateParams(commentIdParamSchema),
  async (req, res) => {
    try {
      const result = await CommentsService.delete(
        req.params.comment_id,
        req.userId
      )
      return res.json(result)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// GET /api/comments/:comment_id/like - получить лайки комментария (публичный)
router.get(
  '/comments/:comment_id/like',
  validateParams(commentIdParamSchema),
  async (req, res) => {
    try {
      const likes = await CommentsService.getLikes(req.params.comment_id)
      return res.json(likes)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// POST /api/comments/:comment_id/like - создать лайк комментария
router.post(
  '/comments/:comment_id/like',
  requireAccessToken,
  validateParams(commentIdParamSchema),
  validateBody(createLikeSchema),
  async (req, res) => {
    try {
      const result = await CommentsService.createLike(
        req.params.comment_id,
        req.userId,
        req.body
      )
      return res.status(201).json(result)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// DELETE /api/comments/:comment_id/like - удалить лайк комментария
router.delete(
  '/comments/:comment_id/like',
  requireAccessToken,
  validateParams(commentIdParamSchema),
  async (req, res) => {
    try {
      const result = await CommentsService.deleteLike(
        req.params.comment_id,
        req.userId
      )
      return res.json(result)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

export default router
