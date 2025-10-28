import {
  ACCESS_TOKEN_LIFETIME,
  NODE_ENV,
  REFRESH_TOKEN_LIFETIME
} from '../config.js'
import { DateTimeUtils } from '../utils/index.js'

export class CookiesConfig {
  static AccessMaxAge = DateTimeUtils.parseDurationToMs(ACCESS_TOKEN_LIFETIME)
  static RefreshMaxAge = DateTimeUtils.parseDurationToMs(REFRESH_TOKEN_LIFETIME)

  static getCookieOpts = (type) => ({
    httpOnly: type === 'access' ? false : true,
    secure: NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: type === 'access' ? this.AccessMaxAge : this.RefreshMaxAge,
  })
}
