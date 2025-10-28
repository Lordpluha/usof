import { pool } from '../../db/connect.js'
import { PasswordUtils } from '../../utils/index.js'

class UserService {
  async getAll(queryParams = {}) {
    let sql = 'SELECT id, login, email, full_name, avatar, description, rating, role, created_at, posts_count, comments_count FROM users'
    const params = []
    const conditions = []

    // Фильтрация по роли
    if (queryParams.role) {
      conditions.push('role = ?')
      params.push(queryParams.role)
    }

    // Поиск по логину, email или полному имени
    if (queryParams.search) {
      conditions.push('(login LIKE ? OR email LIKE ? OR full_name LIKE ?)')
      const searchTerm = `%${queryParams.search}%`
      params.push(searchTerm, searchTerm, searchTerm)
    }

    // Добавляем условия WHERE если есть фильтры
    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ')
    }

    sql += ' ORDER BY created_at DESC'

    // Получаем общее количество записей для пагинации (используем те же параметры для фильтрации)
    let countSql = 'SELECT COUNT(*) as total FROM users'
    const countParams = [...params] // Копируем параметры фильтрации

    if (conditions.length > 0) {
      countSql += ' WHERE ' + conditions.join(' AND ')
    }

    const [countResult] = await pool.execute(countSql, countParams)
    const total = countResult[0].total

    // Пагинация
    const page = parseInt(queryParams.page) || 1
    const limit = parseInt(queryParams.limit) || 20
    const offset = (page - 1) * limit

    // Поскольку LIMIT и OFFSET плохо работают с prepared statements в MySQL 8.0,
    // добавляем их прямо в SQL строку вместо использования параметров
    sql += ` LIMIT ${limit} OFFSET ${offset}`

    const [rows] = params.length > 0
      ? await pool.execute(sql, params)
      : await pool.query(sql)

    return {
      users: rows,
      pagination: {
        page: page,
        limit: limit,
        total: total,
        totalPages: Math.ceil(total / limit)
      }
    }
  }

  // обновить рейтинг пользователя
  async updateRating(userId, ratingChange) {
    console.log(`[updateRating] Updating rating for user ${userId}, change: ${ratingChange}`)

    const [result] = await pool.execute(
      'UPDATE users SET rating = GREATEST(0, rating + ?) WHERE id = ?',
      [ratingChange, userId]
    )

    console.log(`[updateRating] Affected rows: ${result.affectedRows}`)

    return await this.getById(userId)
  }

  // обновить счетчик постов
  async updatePostsCount(userId, increment = true) {
    const change = increment ? 1 : -1
    await pool.execute(
      'UPDATE users SET posts_count = posts_count + ? WHERE id = ?',
      [change, userId]
    )
  }

  // обновить счетчик комментариев
  async updateCommentsCount(userId, increment = true) {
    const change = increment ? 1 : -1
    await pool.execute(
      'UPDATE users SET comments_count = comments_count + ? WHERE id = ?',
      [change, userId]
    )
  }

  // получить профиль по ID
  async getById(userId) {
    const [row] = await pool.execute(
      'SELECT id, login, email, full_name, avatar, description, rating, role, created_at, posts_count, comments_count FROM users WHERE id = ?',
      [userId]
    )
    const user = row[0]
    if (!user) throw { status: 404, message: 'User not found' }
    return user
  }

  // создать нового пользователя (только для админов)
  async create(userData) {
    if (userData.password !== userData.passwordConfirmation) {
      throw { status: 400, message: 'Password confirmation does not match' }
    }

    if (!['user', 'admin'].includes(userData.role)) {
      throw { status: 400, message: "Invalid role. Must be 'user' or 'admin'" }
    }

    // Проверяем уникальность логина и email
    const [existingUsers] = await pool.execute(
      'SELECT id FROM users WHERE login = ? OR email = ?',
      [userData.login, userData.email]
    )

    if (existingUsers.length > 0) {
      throw {
        status: 400,
        message: 'User with this login or email already exists'
      }
    }

    const hashedPassword = await PasswordUtils.hashPassword(userData.password)

    const [result] = await pool.execute(
      'INSERT INTO users (login, email, password, full_name, role) VALUES (?, ?, ?, ?, ?)',
      [
        userData.login,
        userData.email,
        hashedPassword,
        userData.full_name || userData.login,
        userData.role
      ]
    )

    return await this.getById(result.insertId)
  }

  // обновить аватар пользователя
  async updateAvatar(userId, avatarData) {
    if (!avatarData || !avatarData.avatar) {
      throw { status: 400, message: 'Avatar data is required' }
    }

    await pool.execute('UPDATE users SET avatar = ? WHERE id = ?', [
      avatarData.avatar,
      userId
    ])

    return await this.getById(userId)
  }

  // обновить данные пользователя
  async updateUser(userId, userData, requestUserId) {
    // Получаем роль пользователя, который делает запрос
    const [requestUserRows] = await pool.execute(
      'SELECT role FROM users WHERE id = ?',
      [requestUserId]
    )

    const requestUserRole = requestUserRows[0]?.role

    // Проверяем права: пользователь может редактировать только свой профиль
    if (parseInt(userId) !== parseInt(requestUserId)) {
      // Проверяем, является ли пользователь админом или модератором
      if (!requestUserRole || (requestUserRole !== 'admin' && requestUserRole !== 'moderator')) {
        throw { status: 403, message: 'You can only update your own profile' }
      }

      // Если модератор пытается изменить login, проверяем роль целевого пользователя
      if (requestUserRole === 'moderator' && userData.login) {
        const [targetUserRows] = await pool.execute(
          'SELECT role FROM users WHERE id = ?',
          [userId]
        )

        if (!targetUserRows.length) {
          throw { status: 404, message: 'User not found' }
        }

        // Модератор может изменять login только у пользователей с ролью 'user'
        if (targetUserRows[0].role !== 'user') {
          throw { status: 403, message: 'Moderators can only change login for users with role "user"' }
        }
      }
    }

    const fields = []
    const values = []

    if (userData.login) {
      // Проверяем уникальность логина
      const [existing] = await pool.execute(
        'SELECT id FROM users WHERE login = ? AND id != ?',
        [userData.login, userId]
      )
      if (existing.length > 0) {
        throw { status: 400, message: 'Login already exists' }
      }
      fields.push('login = ?')
      values.push(userData.login)
    }

    if (userData.email) {
      // Проверяем уникальность email
      const [existing] = await pool.execute(
        'SELECT id FROM users WHERE email = ? AND id != ?',
        [userData.email, userId]
      )
      if (existing.length > 0) {
        throw { status: 400, message: 'Email already exists' }
      }
      fields.push('email = ?')
      values.push(userData.email)
    }

    if (userData.full_name) {
      fields.push('full_name = ?')
      values.push(userData.full_name)
    }

    if (userData.description !== undefined) {
      fields.push('description = ?')
      values.push(userData.description)
    }

    if (userData.password && userData.currentPassword) {
      // Получаем текущий хеш пароля пользователя
      const [userRows] = await pool.execute(
        'SELECT password FROM users WHERE id = ?',
        [userId]
      )

      if (!userRows.length) {
        throw { status: 404, message: 'User not found' }
      }

      // Проверяем текущий пароль
      try {
        await PasswordUtils.comparePasswords(
          userData.currentPassword,
          userRows[0].password
        )
      } catch (error) {
        throw { status: 400, message: 'Invalid current password' }
      }

      // Хешируем новый пароль
      const hash = await PasswordUtils.hashPassword(userData.password)
      fields.push('password = ?')
      values.push(hash)
    }

    if (!fields.length) {
      throw { status: 400, message: 'No valid fields provided for update' }
    }

    values.push(userId)
    const sql = `UPDATE users SET ${fields.join(', ')} WHERE id = ?`
    await pool.execute(sql, values)

    return await this.getById(userId)
  }

  // удалить пользователя
  async deleteUser(userId) {
    // Проверяем, существует ли пользователь
    const user = await this.getById(userId)

    await pool.execute('DELETE FROM users WHERE id = ?', [userId])

    return { message: 'User deleted successfully', deletedUser: user }
  }

  // получить профиль по login
  async getByLogin(login) {
    const [rows] = await pool.execute(
      'SELECT id, login, email, full_name, avatar, description, rating, role, created_at FROM users WHERE login = ?',
      [login]
    )
    if (!rows.length) throw { status: 404, message: 'User not found' }
    const user = rows[0]
    return user
  }

  // изменение настроек профиля (legacy method, kept for compatibility)
  async patchSettings(userId, settings) {
    return await this.updateUser(userId, settings, userId)
  }

  // получить статистику пользователя
  async getUserStats(userId) {
    // Проверяем, существует ли пользователь
    const user = await this.getById(userId)

    const [stats] = await pool.execute(`
      SELECT
        -- Количество постов
        (SELECT COUNT(*) FROM posts WHERE author_id = ?) as posts_count,
        -- Количество комментариев
        (SELECT COUNT(*) FROM comments WHERE author_id = ?) as comments_count,
        -- Количество полученных лайков на посты
        (SELECT COUNT(*) FROM likes l
         JOIN posts p ON l.post_id = p.id
         WHERE p.author_id = ? AND l.type = 'LIKE' AND l.post_id IS NOT NULL) as posts_likes_received,
        -- Количество полученных дизлайков на посты
        (SELECT COUNT(*) FROM likes l
         JOIN posts p ON l.post_id = p.id
         WHERE p.author_id = ? AND l.type = 'DISLIKE' AND l.post_id IS NOT NULL) as posts_dislikes_received,
        -- Количество поставленных лайков на посты
        (SELECT COUNT(*) FROM likes
         WHERE author_id = ? AND type = 'LIKE' AND post_id IS NOT NULL) as posts_likes_given,
        -- Количество поставленных дизлайков на посты
        (SELECT COUNT(*) FROM likes
         WHERE author_id = ? AND type = 'DISLIKE' AND post_id IS NOT NULL) as posts_dislikes_given,
        -- Количество полученных лайков на комментарии
        (SELECT COUNT(*) FROM likes l
         JOIN comments c ON l.comment_id = c.id
         WHERE c.author_id = ? AND l.type = 'LIKE' AND l.comment_id IS NOT NULL) as comments_likes_received,
        -- Количество полученных дизлайков на комментарии
        (SELECT COUNT(*) FROM likes l
         JOIN comments c ON l.comment_id = c.id
         WHERE c.author_id = ? AND l.type = 'DISLIKE' AND l.comment_id IS NOT NULL) as comments_dislikes_received
    `, [userId, userId, userId, userId, userId, userId, userId, userId])

    const userStats = stats[0]

    return {
      posts_count: userStats.posts_count || 0,
      comments_count: userStats.comments_count || 0,
      likes_received: (userStats.posts_likes_received || 0) + (userStats.comments_likes_received || 0),
      dislikes_received: (userStats.posts_dislikes_received || 0) + (userStats.comments_dislikes_received || 0),
      likes_given: userStats.posts_likes_given || 0,
      dislikes_given: userStats.posts_dislikes_given || 0,
      rating: user.rating || 0
    }
  }

  // получить посты пользователя
  async getUserPosts(userId, queryParams = {}, isOwnProfile = false) {
    // Проверяем, существует ли пользователь
    await this.getById(userId)

    const page = Math.max(1, parseInt(queryParams.page) || 1)
    const limit = Math.min(100, Math.max(1, parseInt(queryParams.limit) || 10))
    const offset = (page - 1) * limit

    // Если смотрим свой профиль, показываем все посты
    // Если чужой профиль, показываем только ACTIVE
    const statusFilter = isOwnProfile ? '' : "AND p.status = 'ACTIVE'"

    // Получаем посты пользователя
    const [posts] = await pool.execute(`
      SELECT
        p.id,
        p.title,
        p.content,
        p.status,
        p.publish_date,
        p.category_ids,
        p.author_id,
        u.login as author_login,
        u.full_name as author_name,
        u.avatar as author_avatar
      FROM posts p
      LEFT JOIN users u ON p.author_id = u.id
      WHERE p.author_id = ? ${statusFilter}
      ORDER BY p.publish_date DESC
      LIMIT ${limit} OFFSET ${offset}
    `, [userId])

    // Добавляем статистику к каждому посту
    for (const post of posts) {
      // Получаем количество лайков
      const [likesResult] = await pool.execute(
        `SELECT COUNT(*) as count FROM likes WHERE post_id = ? AND type = 'LIKE'`,
        [post.id]
      )
      // Получаем количество дизлайков
      const [dislikesResult] = await pool.execute(
        `SELECT COUNT(*) as count FROM likes WHERE post_id = ? AND type = 'DISLIKE'`,
        [post.id]
      )
      // Получаем количество комментариев
      const [commentsResult] = await pool.execute(
        `SELECT COUNT(*) as count FROM comments WHERE post_id = ?`,
        [post.id]
      )

      post.likes_count = likesResult[0].count
      post.dislikes_count = dislikesResult[0].count
      post.comments_count = commentsResult[0].count
    }

    // Получаем общее количество постов
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM posts WHERE author_id = ? AND status = 'ACTIVE'`,
      [userId]
    )

    return {
      posts,
      pagination: {
        page,
        limit,
        total: countResult[0].total,
        totalPages: Math.ceil(countResult[0].total / limit)
      }
    }
  }

  // получить комментарии пользователя
  async getUserComments(userId, queryParams = {}) {
    // Проверяем, существует ли пользователь
    await this.getById(userId)

    const page = parseInt(queryParams.page) || 1
    const limit = parseInt(queryParams.limit) || 10
    const offset = (page - 1) * limit

    // Получаем комментарии с информацией о постах
    const [comments] = await pool.execute(`
      SELECT
        c.id,
        c.content,
        c.publish_date as created_at,
        c.post_id,
        p.title as post_title,
        u.login as post_author_login,
        u.avatar as post_author_avatar,
        -- Считаем лайки и дизлайки комментария
        (SELECT COUNT(*) FROM likes WHERE comment_id = c.id AND type = 'LIKE') as likes_count,
        (SELECT COUNT(*) FROM likes WHERE comment_id = c.id AND type = 'DISLIKE') as dislikes_count
      FROM comments c
      JOIN posts p ON c.post_id = p.id
      JOIN users u ON p.author_id = u.id
      WHERE c.author_id = ?
      ORDER BY c.publish_date DESC
      LIMIT ${limit} OFFSET ${offset}
    `, [userId])

    // Получаем общее количество комментариев
    const [countResult] = await pool.execute(
      'SELECT COUNT(*) as total FROM comments WHERE author_id = ?',
      [userId]
    )

    return {
      comments,
      pagination: {
        page,
        limit,
        total: countResult[0].total,
        totalPages: Math.ceil(countResult[0].total / limit)
      }
    }
  }

  // получить понравившиеся посты пользователя
  async getUserLikedPosts(userId, queryParams = {}) {
    // Проверяем, существует ли пользователь
    await this.getById(userId)

    const page = parseInt(queryParams.page) || 1
    const limit = parseInt(queryParams.limit) || 10
    const offset = (page - 1) * limit

    // Получаем понравившиеся посты
    const [posts] = await pool.execute(`
      SELECT
        p.id,
        p.title,
        p.content,
        p.publish_date as created_at,
        u.login as author_login,
        u.full_name as author_name,
        u.avatar as author_avatar,
        pl.publish_date as liked_at,
        -- Считаем лайки и дизлайки поста
        (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND type = 'LIKE') as likes_count,
        (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND type = 'DISLIKE') as dislikes_count,
        -- Считаем комментарии
        (SELECT COUNT(*) FROM comments WHERE post_id = p.id AND parent_comment_id IS NULL) as comments_count
      FROM likes pl
      JOIN posts p ON pl.post_id = p.id
      JOIN users u ON p.author_id = u.id
      WHERE pl.author_id = ? AND pl.type = 'LIKE'
      ORDER BY pl.publish_date DESC
      LIMIT ${limit} OFFSET ${offset}
    `, [userId])

    // Получаем общее количество понравившихся постов
    const [countResult] = await pool.execute(
      `SELECT COUNT(*) as total FROM likes WHERE author_id = ? AND type = 'LIKE' AND post_id IS NOT NULL`,
      [userId]
    )

    return {
      posts,
      pagination: {
        page,
        limit,
        total: countResult[0].total,
        totalPages: Math.ceil(countResult[0].total / limit)
      }
    }
  }
}

export default new UserService()
