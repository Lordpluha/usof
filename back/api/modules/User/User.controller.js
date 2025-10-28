import { Router } from 'express'

import {
  handleUploadError,
  optionalAccessToken,
  requireAccessToken,
  requireAdmin,
  requireModerator,
  uploadAvatar
} from '../../middleware/index.js'

import PostsService from '../Posts/Posts.service.js'
import UserService from './User.service.js'
import {
  createUserSchema,
  loginParamSchema,
  patchSettingsSchema,
  updateUserSchema,
  userIdNumberParamSchema,
  userIdParamSchema,
  usersQuerySchema,
  validateBody,
  validateParams,
  validateQuery
} from './User.validation.js'

const router = Router()

// GET /api/users/favorites - получить избранные посты пользователя
router.get(
  '/users/favorites',
  requireAccessToken,
  async (req, res) => {
    try {
      const { page, limit } = req.query
      const result = await PostsService.getUserFavorites(req.userId, page, limit)
      return res.json(result)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// GET /api/users - получить всех пользователей (публичный)
router.get('/users', validateQuery(usersQuerySchema), async (req, res) => {
  try {
    const queryParams = req.validatedQuery || {}
    const users = await UserService.getAll(queryParams)
    return res.json(users)
  } catch (err) {
    return res.status(err.status || 500).json({ message: err.message })
  }
})

// GET /api/users/:user_id - получить пользователя по ID (публичный)
router.get(
  '/users/:user_id',
  validateParams(userIdParamSchema),
  async (req, res) => {
    try {
      const user = await UserService.getById(req.params.user_id)
      return res.json(user)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// GET /api/users/:user_id/stats - получить статистику пользователя (публичный)
router.get(
  '/users/:user_id/stats',
  validateParams(userIdParamSchema),
  async (req, res) => {
    try {
      const stats = await UserService.getUserStats(req.params.user_id)
      return res.json(stats)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// GET /api/users/:user_id/posts - получить посты пользователя (публичный)
router.get(
  '/users/:user_id/posts',
  optionalAccessToken,
  validateParams(userIdParamSchema),
  async (req, res) => {
    try {
      // Если пользователь авторизован и смотрит свой профиль, показываем все посты
      // Иначе показываем только ACTIVE
      const isOwnProfile = req.userId && req.userId === parseInt(req.params.user_id)

      const posts = await UserService.getUserPosts(
        req.params.user_id,
        req.query,
        isOwnProfile
      )
      return res.json(posts)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// GET /api/users/:user_id/comments - получить комментарии пользователя (публичный)
router.get(
  '/users/:user_id/comments',
  validateParams(userIdParamSchema),
  async (req, res) => {
    try {
      const comments = await UserService.getUserComments(
        req.params.user_id,
        req.query
      )
      return res.json(comments)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// GET /api/users/:user_id/liked-posts - получить понравившиеся посты пользователя (публичный)
router.get(
  '/users/:user_id/liked-posts',
  validateParams(userIdParamSchema),
  async (req, res) => {
    try {
      const likedPosts = await UserService.getUserLikedPosts(
        req.params.user_id,
        req.query
      )
      return res.json(likedPosts)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// POST /api/users - создать нового пользователя (только для админов)
router.post(
  '/users',
  requireAccessToken,
  requireAdmin,
  validateBody(createUserSchema),
  async (req, res) => {
    try {
      const user = await UserService.create(req.body)
      return res.status(201).json(user)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// PATCH /api/users/avatar - обновить аватар пользователя
router.patch(
  '/users/avatar',
  requireAccessToken,
  uploadAvatar,
  handleUploadError,
  async (req, res) => {
    try {
      let avatarPath = null
      if (req.file) {
        avatarPath = `/users/avatars/${req.file.filename}`
      } else if (req.body.avatar) {
        avatarPath = req.body.avatar
      }

      const user = await UserService.updateAvatar(req.userId, {
        avatar: avatarPath
      })
      return res.json(user)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// PATCH /api/users/:user_id/avatar - модератор/админ может изменить аватар любого пользователя
router.patch(
  '/users/:user_id/avatar',
  requireAccessToken,
  requireModerator,
  validateParams(userIdParamSchema),
  uploadAvatar,
  handleUploadError,
  async (req, res) => {
    try {
      let avatarPath = null
      if (req.file) {
        avatarPath = `/users/avatars/${req.file.filename}`
      } else if (req.body.avatar) {
        avatarPath = req.body.avatar
      }

      const user = await UserService.updateAvatar(req.params.user_id, {
        avatar: avatarPath
      })
      return res.json(user)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// PATCH /api/users/:user_id - обновить данные пользователя
router.patch(
  '/users/:user_id',
  requireAccessToken,
  validateParams(userIdParamSchema),
  validateBody(updateUserSchema),
  async (req, res) => {
    try {
      const user = await UserService.updateUser(
        req.params.user_id,
        req.body,
        req.userId
      )
      return res.json(user)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// DELETE /api/users/:user_id - удалить пользователя
router.delete(
  '/users/:user_id',
  requireAccessToken,
  requireAdmin,
  validateParams(userIdParamSchema),
  async (req, res) => {
    try {
      const result = await UserService.deleteUser(req.params.user_id)
      return res.json(result)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// профиль по ID
router.get(
  '/user/:id',
  requireAccessToken,
  validateParams(userIdNumberParamSchema),
  async (req, res) => {
    try {
      const user = await UserService.getById(req.params.id)
      return res.json(user)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// профиль по login
router.get(
  '/user/login/:login',
  requireAccessToken,
  validateParams(loginParamSchema),
  async (req, res) => {
    try {
      const user = await UserService.getByLogin(req.params.login)
      return res.json(user)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

// изменить профиль (login, email, avatar, password)
router.patch(
  '/users/settings',
  requireAccessToken,
  validateBody(patchSettingsSchema),
  async (req, res) => {
    try {
      const updated = await UserService.patchSettings(req.userId, req.body)
      return res.json(updated)
    } catch (err) {
      return res.status(err.status || 500).json({ message: err.message })
    }
  }
)

export default router
