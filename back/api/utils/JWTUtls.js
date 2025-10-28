import jwt from 'jsonwebtoken'

import {
  ACCESS_TOKEN_LIFETIME,
  ACCESS_TOKEN_NAME,
  JWT_SECRET,
  REFRESH_TOKEN_LIFETIME,
  REFRESH_TOKEN_NAME
} from '../config.js'
import { CookiesConfig } from '../configs/index.js'

export class JWTUtils {
  static generateAccessToken = (userId, username) =>
    jwt.sign({ userId, username }, JWT_SECRET, {
      expiresIn: ACCESS_TOKEN_LIFETIME
    })
  static generateRefreshToken = (userId, username) =>
    jwt.sign({ userId, username }, JWT_SECRET, {
      expiresIn: REFRESH_TOKEN_LIFETIME
    })

  static verifyToken = token => {
    let payload
    try {
      payload = jwt.verify(token, JWT_SECRET)
    } catch (err) {
      const e = new Error('Invalid token')
      e.status = 401
      throw e
    }
    return payload
  }

  static generateHttpOnlyCookie = (res, access, refresh) => {
    return res
      .cookie(ACCESS_TOKEN_NAME, access, {
        ...CookiesConfig.getCookieOpts('access')
      })
      .cookie(REFRESH_TOKEN_NAME, refresh, {
        ...CookiesConfig.getCookieOpts('refresh')
      })
  }

  static clearHttpOnlyCookie = res => {
    return res
      .clearCookie(ACCESS_TOKEN_NAME, CookiesConfig.cookieOpts)
      .clearCookie(REFRESH_TOKEN_NAME, CookiesConfig.cookieOpts)
  }
}
