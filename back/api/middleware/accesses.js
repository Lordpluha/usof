import { ACCESS_TOKEN_NAME, REFRESH_TOKEN_NAME } from '../config.js'
import { pool } from '../db/connect.js'
import { JWTUtils } from '../utils/index.js'

export const requireAccessToken = async (req, res, next) => {
  const access = req.cookies?.[ACCESS_TOKEN_NAME]
  try {
    const { userId, username } = JWTUtils.verifyToken(access)
    // DB-check
    const [rows] = await pool.query(
      'SELECT access_token FROM sessions WHERE access_token = ?',
      [access]
    )
    if (!rows.length) throw { status: 401, message: 'Access token revoked' }

    req.userId = userId
    req.username = username
    req.accessCookie = access
    next()
  } catch (err) {
    return res.status(err.status || 401).json({ message: err.message || 'Invalid token' })
  }
}

export const requireRefreshToken = async (req, res, next) => {
  const refresh = req.cookies?.[REFRESH_TOKEN_NAME]
  try {
    const { userId, username } = JWTUtils.verifyToken(refresh)
    // DB-check
    const [rows] = await pool.query(
      'SELECT refresh_token FROM sessions WHERE refresh_token = ?',
      [refresh]
    )
    if (!rows.length) throw { status: 401, message: 'Refresh token revoked' }

    req.userId = userId
    req.username = username
    req.refreshCookie = refresh
    next()
  } catch (err) {
    return res.status(err.status || 401).json({ message: err.message })
  }
}

export const requireAdmin = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT role FROM users WHERE id = ?', [
      req.userId
    ])

    if (!rows.length || rows[0].role !== 'admin') {
      throw { status: 403, message: 'Admin privileges required' }
    }

    next()
  } catch (err) {
    return res.status(err.status || 403).json({ message: err.message })
  }
}

// Проверка роли модератора или администратора
export const requireModerator = async (req, res, next) => {
  try {
    const [rows] = await pool.query('SELECT role FROM users WHERE id = ?', [
      req.userId
    ])

    if (!rows.length || (rows[0].role !== 'moderator' && rows[0].role !== 'admin')) {
      throw { status: 403, message: 'Moderator or admin privileges required' }
    }

    req.userRole = rows[0].role
    next()
  } catch (err) {
    return res.status(err.status || 403).json({ message: err.message })
  }
}

// Опциональная проверка токена - не требует авторизации, но если токен есть, устанавливает req.userId
export const optionalAccessToken = async (req, res, next) => {
  const access = req.cookies?.[ACCESS_TOKEN_NAME]

  // Если токена нет, просто продолжаем без userId
  if (!access) {
    return next()
  }

  try {
    const { userId, username } = JWTUtils.verifyToken(access)
    // DB-check
    const [rows] = await pool.query(
      'SELECT access_token FROM sessions WHERE access_token = ?',
      [access]
    )

    // Если токен валидный, устанавливаем userId
    if (rows.length) {
      req.userId = userId
      req.username = username
      req.accessCookie = access
    }
  } catch (err) {
    // Игнорируем ошибки валидации токена для опционального middleware
    console.log('Optional token validation failed:', err.message)
  }

  next()
}
