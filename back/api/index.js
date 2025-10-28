import cookieParser from 'cookie-parser'
import cors from 'cors'
import csurf from 'csurf'
import express from 'express'
import helmet from 'helmet'
import { createServer } from 'http'
import crypto from 'node:crypto'

import { CookiesConfig } from './/configs/index.js'
import {
  conditionalLimiter,
  createAuthLimiter,
  createCreateLimiter,
  createGeneralLimiter,
  createPasswordResetLimiter,
  createUploadLimiter,
  rateLimitLogger
} from './configs/RateLimit.config.js'
import router from './modules/index.js'

import {
  FRONT_HOST,
  FRONT_PORT,
  HOST,
  JWT_SECRET,
  NODE_ENV,
  PORT
} from './config.js'

const app = express()
export const server = createServer(app)
app.disable('x-powered-by')

// если используете secure cookies за прокси
if (NODE_ENV === 'production') app.set('trust proxy', 1)

// Rate Limiting - логирование превышений лимитов
app.use(rateLimitLogger)

// Общий лимит для всех запросов
app.use(createGeneralLimiter())

// СТАТИКА ПЕРВОЙ - до CORS и других middleware
app.use(express.static('public'))

// 1) CORS — до всего остального, чтобы preflight не ломался
app.use(
  cors({
    origin: (origin, cb) => {
      if (!origin || origin.startsWith(`http://${FRONT_HOST}:${FRONT_PORT}`) || origin.startsWith(`http://${HOST}:${PORT}`) || origin.startsWith(`http://${HOST}:4173`))
        return cb(null, true)
      return cb(new Error('Not allowed by CORS'))
    },
    credentials: true
  })
)

// 2) Парсер cookies — ВАЖНО: с секретом, если cookie signed
app.use(cookieParser(JWT_SECRET)) // JWT_SECRET обязателен, если CookiesConfig.cookieOpts.signed === true

// 3) Парсеры тела — до csurf
app.use(express.json())
app.use(express.urlencoded({ extended: false }))

// 4) CSP nonce (не критично где, но пусть будет здесь)
app.use((req, res, next) => {
  res.locals.cspNonce = crypto.randomBytes(16).toString('base64')
  next()
})

// 5) Helmet
app.use(
  helmet({
    contentSecurityPolicy: {
      useDefaults: true,
      directives: {
        'default-src': ["'self'"],
        'script-src': [
          "'self'",
          "'unsafe-inline'" // Разрешаем inline скрипты для статических страниц
        ],
        'script-src-attr': ["'unsafe-inline'"], // Разрешаем inline обработчики событий
        'style-src': ["'self'", "'unsafe-inline'"],
        'img-src': ["'self'", 'data:', 'https:'], // Добавляем https для внешних изображений (аватары Google)
        'object-src': ["'none'"],
        'base-uri': ["'self'"],
        'frame-ancestors': ["'self'"]
      }
    },
    crossOriginEmbedderPolicy: false
  })
)

// 6) CSRF — только после cookieParser и парсеров тела
if (NODE_ENV === 'production')
  app.use(
    csurf({
      cookie: {
        ...CookiesConfig.getCookieOpts('refresh')
      }
    })
  )

app.get('/api', (req, res) => {
  res.send('Welcome to usof Api!')
})

// Специальные rate limits для чувствительных маршрутов
app.use('/api/auth/login', createAuthLimiter())
app.use('/api/auth/register', createAuthLimiter())
app.use('/api/auth/password-reset', createPasswordResetLimiter())
app.use('/api/auth/confirm-reset', createPasswordResetLimiter())

// Rate limits для операций создания
app.use(
  '/api/posts',
  conditionalLimiter(createCreateLimiter(), req => req.method === 'POST')
)
app.use(
  '/api/categories',
  conditionalLimiter(createCreateLimiter(), req => req.method === 'POST')
)
app.use(
  '/api/users',
  conditionalLimiter(createCreateLimiter(), req => req.method === 'POST')
)

// Rate limit для загрузки файлов
app.use(
  '/api/users/avatar',
  conditionalLimiter(createUploadLimiter(), req => req.method === 'PATCH')
)

// 8) Роут для получения токена (GET/HEAD не требуют токена)
if (NODE_ENV === 'production')
  app.get('/api/csrf-token', (req, res) => {
    res.json({ csrfToken: req.csrfToken() })
  })

app.use('/api', router)

app.use((req, res) => res.status(404).json({ message: 'Not Found' }))

server.listen(PORT, () => {
  console.log(`Using: ${NODE_ENV} environment`)
  console.log(`Server started: http://${HOST}:${PORT}/api`)
})
