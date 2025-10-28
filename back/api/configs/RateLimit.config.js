import rateLimit from 'express-rate-limit'

// Конфигурация rate limiting для разных типов запросов
export const rateLimitConfig = {
  // Общий лимит для всех запросов
  general: {
    windowMs: 15 * 60 * 1000, // 15 минут
    max: 10000, // максимум 100 запросов с одного IP за окно
    message: {
      error: 'Too many requests from this IP',
      message: 'Please try again later',
      retryAfter: '15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false
  },

  // Лимит для аутентификации
  auth: {
    windowMs: 15 * 60 * 1000, // 15 минут
    max: 10, // максимум 10 попыток аутентификации с одного IP за окно
    message: {
      error: 'Too many authentication attempts',
      message: 'Please try again later',
      retryAfter: '15 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true // Не засчитывать успешные запросы
  },

  // Лимит для операций создания
  create: {
    windowMs: 60 * 60 * 1000, // 1 час
    max: 20, // максимум 20 операций создания с одного IP за час
    message: {
      error: 'Too many create operations',
      message: 'Please try again later',
      retryAfter: '1 hour'
    },
    standardHeaders: true,
    legacyHeaders: false
  },

  // Лимит для сброса пароля
  passwordReset: {
    windowMs: 60 * 60 * 1000, // 1 час
    max: 3, // максимум 3 запроса на сброс пароля с одного IP за час
    message: {
      error: 'Too many password reset attempts',
      message: 'Please try again later',
      retryAfter: '1 hour'
    },
    standardHeaders: true,
    legacyHeaders: false
  },

  // Лимит для загрузки файлов
  upload: {
    windowMs: 60 * 60 * 1000, // 1 час
    max: 10, // максимум 10 загрузок с одного IP за час
    message: {
      error: 'Too many file uploads',
      message: 'Please try again later',
      retryAfter: '1 hour'
    },
    standardHeaders: true,
    legacyHeaders: false
  },

  // Лимит для поиска
  search: {
    windowMs: 5 * 60 * 1000, // 5 минут
    max: 30, // максимум 30 поисковых запросов с одного IP за 5 минут
    message: {
      error: 'Too many search requests',
      message: 'Please try again later',
      retryAfter: '5 minutes'
    },
    standardHeaders: true,
    legacyHeaders: false
  },

  // Строгий лимит для критичных операций
  strict: {
    windowMs: 24 * 60 * 60 * 1000, // 24 часа
    max: 5, // максимум 5 запросов с одного IP за день
    message: {
      error: 'Daily limit exceeded for this operation',
      message: 'Please try again tomorrow',
      retryAfter: '24 hours'
    },
    standardHeaders: true,
    legacyHeaders: false
  }
}

// Функции для создания лимитеров
export const createGeneralLimiter = () => rateLimit(rateLimitConfig.general)
export const createAuthLimiter = () => rateLimit(rateLimitConfig.auth)
export const createCreateLimiter = () => rateLimit(rateLimitConfig.create)
export const createPasswordResetLimiter = () =>
  rateLimit(rateLimitConfig.passwordReset)
export const createUploadLimiter = () => rateLimit(rateLimitConfig.upload)
export const createSearchLimiter = () => rateLimit(rateLimitConfig.search)
export const createStrictLimiter = () => rateLimit(rateLimitConfig.strict)

// Middleware для условного применения лимитов
export const conditionalLimiter = (limiter, condition) => {
  return (req, res, next) => {
    if (condition(req)) {
      return limiter(req, res, next)
    }
    next()
  }
}

// Кастомный обработчик для логирования превышений лимитов
export const rateLimitLogger = (req, res, next) => {
  const originalSend = res.send

  res.send = function (data) {
    // Проверяем, является ли ответ rate limit ошибкой
    if (res.statusCode === 429) {
      console.warn(
        `[RATE_LIMIT] ${new Date().toISOString()} - IP: ${req.ip} - ${req.method} ${req.path} - User-Agent: ${req.get('User-Agent')}`
      )
    }

    return originalSend.call(this, data)
  }

  next()
}

export default {
  rateLimitConfig,
  createGeneralLimiter,
  createAuthLimiter,
  createCreateLimiter,
  createPasswordResetLimiter,
  createUploadLimiter,
  createSearchLimiter,
  createStrictLimiter,
  conditionalLimiter,
  rateLimitLogger
}
