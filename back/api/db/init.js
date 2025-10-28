import fs from 'fs/promises'
import mysql from 'mysql2/promise'
import { dirname, join } from 'path'
import { fileURLToPath } from 'url'

import { DB_HOST, DB_NAME, DB_PASSWORD, DB_PORT, DB_USER } from '../config.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

async function init() {
  const conn = await mysql.createConnection({
    host: DB_HOST,
    port: DB_PORT,
    user: DB_USER,
    password: DB_PASSWORD,
    multipleStatements: true
  })

  try {
    await conn.beginTransaction()

    // 2) создаём БД, юзера, права
    const initSql = await fs.readFile(
      join(__dirname, 'queries/init.sql'),
      'utf-8'
    )
    await conn.query(initSql)

    // 3) переключаемся на созданную БД
    await conn.query(`USE \`${DB_NAME}\``)

    // 4) создаём таблицы
    const usersSql = await fs.readFile(
      join(__dirname, 'queries/tables/create/create-users-table.sql'),
      'utf-8'
    )
    const sessionsSql = await fs.readFile(
      join(__dirname, 'queries/tables/create/create-sessions-table.sql'),
      'utf-8'
    )
    const postsSql = await fs.readFile(
      join(__dirname, 'queries/tables/create/create-posts-table.sql'),
      'utf-8'
    )
    const commentsSql = await fs.readFile(
      join(__dirname, 'queries/tables/create/create-comments-table.sql'),
      'utf-8'
    )
    const likesSql = await fs.readFile(
      join(__dirname, 'queries/tables/create/create-likes-table.sql'),
      'utf-8'
    )
    const categoriesSql = await fs.readFile(
      join(__dirname, 'queries/tables/create/create-categories-table.sql'),
      'utf-8'
    )
    const passwordResetCodesSql = await fs.readFile(
      join(
        __dirname,
        'queries/tables/create/create-password-reset-codes-table.sql'
      ),
      'utf-8'
    )
    const notificationsSql = await fs.readFile(
      join(__dirname, 'queries/tables/create/create-notifications-table.sql'),
      'utf-8'
    )
    const userTotpSql = await fs.readFile(
      join(__dirname, 'queries/tables/create/create-user-totp-table.sql'),
      'utf-8'
    )
    const favoritesSql = await fs.readFile(
      join(__dirname, 'queries/tables/create/create-favorites-table.sql'),
      'utf-8'
    )

    await conn.query(usersSql)
    await conn.query(postsSql)
    await conn.query(sessionsSql)
    await conn.query(commentsSql)
    await conn.query(likesSql)
    await conn.query(categoriesSql)
    await conn.query(passwordResetCodesSql)
    await conn.query(notificationsSql)
    await conn.query(userTotpSql)
    await conn.query(favoritesSql)

    await conn.commit()
    console.info('✅  Database schema is up to date')
  } catch (err) {
    await conn.rollback()
    console.error('❌  DB init failed:', err)
    process.exitCode = 1
  } finally {
    await conn.end()
  }
}

init()
