import QRCode from 'qrcode'
import speakeasy from 'speakeasy'
import { CODE_LIFETIME } from '../../config.js'
import { pool } from '../../db/connect.js'
import {
  INVALID_OR_EXPIRED_CODE,
  INVALID_USERNAME_OR_PASSWORD,
  REFRESH_TOKEN_MISSING,
  USER_REGISTERED
} from '../../messages/index.js'
import {
  DateTimeUtils,
  EmailUtils,
  JWTUtils,
  PasswordUtils,
  generateCode
} from '../../utils/index.js'
import GoogleAuthService from './Auth.google.service.js'

class AuthService {
  async register({ login, password, email }) {
    const [exists] = await pool.execute(
      'SELECT id FROM users WHERE login = ? OR email = ?',
      [login, email]
    )
    if (exists.length) {
      const err = new Error(USER_REGISTERED)
      err.status = 409
      throw err
    }
    const hash = await PasswordUtils.hashPassword(password)

    // create user record
    const [userRes] = await pool.execute(
      'INSERT INTO users (login, email, password, full_name) VALUES (?, ?, ?, ?)',
      [login, email, hash, login]
    )
    if (!userRes.affectedRows) {
      const err = new Error('User registration failed')
      err.status = 500
      throw err
    }
    return
  }

  async login({ login, password, token }) {
    const [rows] = await pool.execute(
      'SELECT id, login, password, is_2fa_enabled FROM users WHERE login = ? OR email = ?',
      [login, login]
    )
    if (!rows.length) {
      const err = new Error(INVALID_USERNAME_OR_PASSWORD)
      err.status = 401
      throw err
    }
    const user = rows[0]
    try {
      await PasswordUtils.comparePasswords(password, user.password)
    } catch {
      const err = new Error(INVALID_USERNAME_OR_PASSWORD)
      err.status = 401
      throw err
    }

    // Проверяем 2FA если включен
    if (user.is_2fa_enabled) {
      if (!token) {
        const err = new Error('2FA token required')
        err.status = 422
        err.requires2FA = true
        throw err
      }

      const isValidToken = await this.verify2FAToken(user.id, token)
      if (!isValidToken) {
        const err = new Error('Invalid 2FA token')
        err.status = 401
        throw err
      }
    }

    const access_token = JWTUtils.generateAccessToken(user.id, user.login)
    const refresh_token = JWTUtils.generateRefreshToken(user.id, user.login)

    // persist tokens
    const [sessionRes] = await pool.execute(
      'INSERT INTO sessions (access_token, refresh_token, user_id) VALUES (?, ?, ?)',
      [access_token, refresh_token, user.id]
    )
    if (!sessionRes.affectedRows) {
      const err = new Error('Creating session failed')
      err.status = 500
      throw err
    }

    return { access_token, refresh_token }
  }

  async logout(access_token) {
    // decode userId and delete all tokens for него
    const { userId } = JWTUtils.verifyToken(access_token)
    await pool.execute('DELETE FROM sessions WHERE user_id = ?', [userId])
  }

  async refresh(old_refresh_token) {
    if (!old_refresh_token) {
      const err = new Error(REFRESH_TOKEN_MISSING)
      err.status = 401
      throw err
    }
    // check stored
    const [found] = await pool.execute(
      'SELECT refresh_token FROM sessions WHERE refresh_token = ?',
      [old_refresh_token]
    )
    if (!found.length) {
      const err = new Error()
      err.status = 401
      throw err
    }
    // remove old
    const [removeRes] = await pool.execute(
      'DELETE FROM sessions WHERE refresh_token = ?',
      [old_refresh_token]
    )

    if (!removeRes.affectedRows) {
      const err = new Error('Removing old session failed')
      err.status = 500
      throw err
    }

    const { userId, login } = JWTUtils.verifyToken(old_refresh_token)
    const access_token = JWTUtils.generateAccessToken(userId, login)
    const refresh_token = JWTUtils.generateRefreshToken(userId, login)

    // persist new
    const [sessionRes] = await pool.execute(
      'INSERT INTO sessions (access_token, refresh_token, user_id) VALUES (?, ?, ?)',
      [access_token, refresh_token, userId]
    )

    if (!sessionRes.affectedRows) {
      const err = new Error('Updating session failed')
      err.status = 500
      throw err
    }

    return {
      access: access_token,
      refresh: refresh_token
    }
  }

  /**
   * Отправить код сброса пароля
   * @param {string} access_token
   * @param {Object} body - Уже валидированные данные
   * @param {string} body.email
   */
  async sendCode(access_token, body) {
    const code = generateCode()
    console.log(code)
    try {
      await EmailUtils.sendEmail({
        to: body.email,
        subject: 'USOF Password Reset Code',
        text: `Your password reset code is: ${code}`,
        html: EmailUtils.generateEmail(code)
      })
    } catch (err) {
      err.status = 400
      throw err
    }
    const expiresAt = new Date(
      Date.now() + DateTimeUtils.parseDurationToMs(CODE_LIFETIME)
    )
    await pool.execute(
      'INSERT INTO password_reset_codes (email, code, expires_at) VALUES (?, ?, ?)',
      [body.email, code, expiresAt]
    )
  }

  /**
   * Сброс пароля по коду
   * @param {string} code - Уже валидированный код (6 цифр)
   * @param {Object} body - Уже валидированные данные
   * @param {string} body.password - Новый пароль
   */
  async resetPassword(code, { password }) {
    // Данные уже валидированы в контроллере через Zod
    // verify code
    const [rows] = await pool.execute(
      'SELECT email, expires_at FROM password_reset_codes WHERE code = ?',
      [code]
    )
    const record = rows[0]
    if (!rows.length || new Date(record.expires_at) < new Date()) {
      const err = new Error(INVALID_OR_EXPIRED_CODE)
      err.status = 400
      throw err
    }
    const hash = await PasswordUtils.hashPassword(password)
    // update password
    await pool.execute('UPDATE users SET password = ? WHERE email = ?', [
      hash,
      record.email
    ])
    // delete used code
    await pool.execute('DELETE FROM password_reset_codes WHERE code = ?', [
      code
    ])
  }

  /**
   * Поиск или создание пользователя через Google OAuth
   * @param {Object} googleUser - Данные пользователя от Google
   * @returns {Promise<Object>} Токены доступа
   */
  async loginOrCreateGoogleUser(googleUser) {
    const { googleId, email, name, given_name, family_name, picture } = googleUser

    // Сначала ищем пользователя по Google ID
    let [rows] = await pool.execute(
      'SELECT id, login, email FROM users WHERE google_id = ?',
      [googleId]
    )

    let user = rows[0]

    if (!user) {
      // Если пользователя с Google ID нет, ищем по email
      const [emailRows] = await pool.execute(
        'SELECT id, login, email FROM users WHERE email = ?',
        [email]
      )

      if (emailRows.length > 0) {
        // Пользователь с таким email уже существует, привязываем Google ID
        user = emailRows[0]
        await pool.execute(
          'UPDATE users SET google_id = ?, avatar = ? WHERE id = ?',
          [googleId, picture, user.id]
        )
      } else {
        // Создаем нового пользователя
        const username = email.split('@')[0] // Используем часть email как логин
        let uniqueUsername = username
        let counter = 1

        // Проверяем уникальность логина
        while (true) {
          const [loginCheck] = await pool.execute(
            'SELECT id FROM users WHERE login = ?',
            [uniqueUsername]
          )
          if (loginCheck.length === 0) break
          uniqueUsername = `${username}${counter}`
          counter++
        }

        const fullName = name || `${given_name || ''} ${family_name || ''}`.trim()

        const [userRes] = await pool.execute(
          'INSERT INTO users (login, email, google_id, full_name, avatar, email_verified) VALUES (?, ?, ?, ?, ?, ?)',
          [uniqueUsername, email, googleId, fullName || uniqueUsername, picture, true]
        )

        if (!userRes.affectedRows) {
          const err = new Error('User creation failed')
          err.status = 500
          throw err
        }

        user = {
          id: userRes.insertId,
          login: uniqueUsername,
          email: email
        }
      }
    }

    // Генерируем токены
    const access_token = JWTUtils.generateAccessToken(user.id, user.login)
    const refresh_token = JWTUtils.generateRefreshToken(user.id, user.login)

    // Сохраняем сессию
    const [sessionRes] = await pool.execute(
      'INSERT INTO sessions (access_token, refresh_token, user_id) VALUES (?, ?, ?)',
      [access_token, refresh_token, user.id]
    )

    if (!sessionRes.affectedRows) {
      const err = new Error('Creating session failed')
      err.status = 500
      throw err
    }

    return { access_token, refresh_token }
  }

  /**
   * Получает URL для авторизации через Google
   * @param {string} state - CSRF state параметр
   * @returns {string} URL для авторизации
   */
  getGoogleAuthUrl(state = null) {
    return GoogleAuthService.getAuthUrl(state)
  }

  /**
   * Обрабатывает callback от Google OAuth
   * @param {string} code - Код авторизации
   * @param {string} state - State параметр для проверки CSRF
   * @returns {Promise<Object>} Токены доступа
   */
  async handleGoogleCallback(code, state = null) {
    try {
      // Получаем токены от Google
      const tokens = await GoogleAuthService.getTokens(code)

      // Получаем информацию о пользователе
      const googleUser = await GoogleAuthService.getUserInfo(tokens.access_token)

      // Проверяем, что email подтвержден
      if (!googleUser.verified_email) {
        const err = new Error('Email not verified by Google')
        err.status = 400
        throw err
      }

      // Создаем или находим пользователя
      return await this.loginOrCreateGoogleUser(googleUser)

    } catch (error) {
      console.error('Google OAuth error:', error)
      const err = new Error('Google authentication failed')
      err.status = 400
      throw err
    }
  }

  async getUserById(userId) {
    try {
      const [rows] = await pool.execute(
        'SELECT id, login, email, full_name, avatar, description, rating, role, created_at, google_id, email_verified, is_2fa_enabled FROM users WHERE id = ?',
        [userId]
      )

      return rows.length > 0 ? rows[0] : null
    } catch (err) {
      console.error('Error getting user by ID:', err)
      throw err
    }
  }

  /**
   * Настройка 2FA - генерация секретного ключа
   * @param {number} userId - ID пользователя
   * @param {string} password - Текущий пароль для подтверждения
   * @returns {Promise<Object>} Объект с секретным ключом и QR кодом
   */
  async setup2FA(userId, password) {
    // Проверяем текущий пароль
    const [userRows] = await pool.execute(
      'SELECT password FROM users WHERE id = ?',
      [userId]
    )

    if (!userRows.length) {
      const err = new Error('User not found')
      err.status = 404
      throw err
    }

    try {
      await PasswordUtils.comparePasswords(password, userRows[0].password)
    } catch {
      const err = new Error('Invalid password')
      err.status = 401
      throw err
    }

    // Генерируем секретный ключ
    const secret = speakeasy.generateSecret({
      name: 'USOF API',
      account: `user_${userId}`,
      issuer: 'USOF'
    })

    // Сохраняем или обновляем секретный ключ в БД (но пока не активируем)
    await pool.execute(
      'INSERT INTO user_totp (user_id, secret_key, is_enabled) VALUES (?, ?, ?) ON DUPLICATE KEY UPDATE secret_key = ?, is_enabled = FALSE',
      [userId, secret.base32, false, secret.base32]
    )

    // Генерируем QR код
    const qrCodeUrl = await QRCode.toDataURL(secret.otpauth_url)

    return {
      secret: secret.base32,
      qrCode: qrCodeUrl,
      manualEntryKey: secret.base32
    }
  }

  /**
   * Включение 2FA после верификации токена
   * @param {number} userId - ID пользователя
   * @param {string} token - TOTP токен для верификации
   * @param {string} password - Текущий пароль для подтверждения
   * @returns {Promise<Array>} Массив backup кодов
   */
  async enable2FA(userId, token, password) {
    // Проверяем текущий пароль
    const [userRows] = await pool.execute(
      'SELECT password FROM users WHERE id = ?',
      [userId]
    )

    if (!userRows.length) {
      const err = new Error('User not found')
      err.status = 404
      throw err
    }

    try {
      await PasswordUtils.comparePasswords(password, userRows[0].password)
    } catch {
      const err = new Error('Invalid password')
      err.status = 401
      throw err
    }

    // Получаем секретный ключ
    const [totpRows] = await pool.execute(
      'SELECT secret_key FROM user_totp WHERE user_id = ?',
      [userId]
    )

    if (!totpRows.length) {
      const err = new Error('2FA not set up. Please run setup first.')
      err.status = 400
      throw err
    }

    const secret = totpRows[0].secret_key

    // Верифицируем токен
    const verified = speakeasy.totp.verify({
      secret: secret,
      encoding: 'base32',
      token: token,
      window: 1
    })

    if (!verified) {
      const err = new Error('Invalid 2FA token')
      err.status = 401
      throw err
    }

    // Генерируем backup коды
    const backupCodes = this.generateBackupCodes()

    // Активируем 2FA в базе данных
    const connection = await pool.getConnection()

    try {
      await connection.beginTransaction()

      // Обновляем таблицу user_totp
      await connection.execute(
        'UPDATE user_totp SET is_enabled = TRUE, backup_codes = ? WHERE user_id = ?',
        [JSON.stringify(backupCodes), userId]
      )

      // Обновляем таблицу users
      await connection.execute(
        'UPDATE users SET is_2fa_enabled = TRUE WHERE id = ?',
        [userId]
      )

      await connection.commit()
    } catch (error) {
      await connection.rollback()
      throw error
    } finally {
      connection.release()
    }

    return backupCodes
  }

  /**
   * Отключение 2FA
   * @param {number} userId - ID пользователя
   * @param {string} password - Текущий пароль для подтверждения
   */
  async disable2FA(userId, password) {
    // Проверяем текущий пароль
    const [userRows] = await pool.execute(
      'SELECT password FROM users WHERE id = ?',
      [userId]
    )

    if (!userRows.length) {
      const err = new Error('User not found')
      err.status = 404
      throw err
    }

    try {
      await PasswordUtils.comparePasswords(password, userRows[0].password)
    } catch {
      const err = new Error('Invalid password')
      err.status = 401
      throw err
    }

    // Отключаем 2FA в базе данных
    const connection = await pool.getConnection()

    try {
      await connection.beginTransaction()

      // Обновляем таблицу users
      await connection.execute(
        'UPDATE users SET is_2fa_enabled = FALSE WHERE id = ?',
        [userId]
      )

      // Удаляем данные 2FA
      await connection.execute(
        'DELETE FROM user_totp WHERE user_id = ?',
        [userId]
      )

      await connection.commit()
    } catch (error) {
      await connection.rollback()
      throw error
    } finally {
      connection.release()
    }
  }

  /**
   * Проверка 2FA токена
   * @param {number} userId - ID пользователя
   * @param {string} token - TOTP токен
   * @returns {Promise<boolean>} Результат проверки
   */
  async verify2FAToken(userId, token) {
    const [rows] = await pool.execute(
      'SELECT secret_key, backup_codes FROM user_totp WHERE user_id = ? AND is_enabled = TRUE',
      [userId]
    )

    if (!rows.length) {
      return false
    }

    const { secret_key, backup_codes } = rows[0]

    // Сначала проверяем TOTP токен
    const verified = speakeasy.totp.verify({
      secret: secret_key,
      encoding: 'base32',
      token: token,
      window: 1
    })

    if (verified) {
      return true
    }

    // Если TOTP не подошел, проверяем backup коды
    if (backup_codes) {
      try {
        const codes = typeof backup_codes === 'string'
          ? JSON.parse(backup_codes)
          : backup_codes

        if (Array.isArray(codes)) {
          const codeIndex = codes.indexOf(token)

          if (codeIndex !== -1) {
            // Удаляем использованный backup код
            codes.splice(codeIndex, 1)
            await pool.execute(
              'UPDATE user_totp SET backup_codes = ? WHERE user_id = ?',
              [JSON.stringify(codes), userId]
            )
            return true
          }
        }
      } catch (error) {
        console.error('Error parsing backup codes in verify2FAToken:', error)
      }
    }

    return false
  }

  /**
   * Генерация backup кодов
   * @returns {Array<string>} Массив backup кодов
   */
  generateBackupCodes() {
    const codes = []
    for (let i = 0; i < 10; i++) {
      // Генерируем 8-значный код
      const code = Math.random().toString(36).substring(2, 10).toUpperCase()
      codes.push(code)
    }
    return codes
  }

  /**
   * Получить статус 2FA для пользователя
   * @param {number} userId - ID пользователя
   * @returns {Promise<Object>} Статус 2FA
   */
  async get2FAStatus(userId) {
    const [userRows] = await pool.execute(
      'SELECT is_2fa_enabled FROM users WHERE id = ?',
      [userId]
    )

    if (!userRows.length) {
      const err = new Error('User not found')
      err.status = 404
      throw err
    }

    const [totpRows] = await pool.execute(
      'SELECT is_enabled, backup_codes FROM user_totp WHERE user_id = ?',
      [userId]
    )

    let backupCodesCount = 0
    if (totpRows.length > 0 && totpRows[0].backup_codes) {
      try {
        const backupCodes = typeof totpRows[0].backup_codes === 'string'
          ? JSON.parse(totpRows[0].backup_codes)
          : totpRows[0].backup_codes
        backupCodesCount = Array.isArray(backupCodes) ? backupCodes.length : 0
      } catch (error) {
        console.error('Error parsing backup codes:', error)
        backupCodesCount = 0
      }
    }

    return {
      is2FAEnabled: userRows[0].is_2fa_enabled,
      isSetup: totpRows.length > 0,
      backupCodesCount: backupCodesCount
    }
  }
}

export default new AuthService()
