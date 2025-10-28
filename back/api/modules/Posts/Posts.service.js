import { pool } from "../../db/connect.js";
import { SQLShielding } from "../../utils/index.js";
import NotificationsService from "../Notifications/Notifications.service.js";
import UserService from "../User/User.service.js";

class PostsService {
  // получить все посты с пагинацией
  async getAll(page = 1, limit = 10, options = {}) {
    // Используем SQLShielding для безопасной пагинации
    const pageNum = Math.max(Number(page) || 1, 1)
    const limitNum = SQLShielding.limit(limit)
    const offset = SQLShielding.offset((pageNum - 1) * limitNum)
    const safeLimit = Number(limitNum)
    const safeOffset = Number(offset)

    // Filtering
    let whereClauses = []
    let params = []
    // status
    if (options.status) {
      whereClauses.push('p.status = ?')
      params.push(options.status)
    } else {
      whereClauses.push("p.status = 'ACTIVE'")
    }
    // categories
    if (
      options.categories &&
      Array.isArray(options.categories) &&
      options.categories.length > 0
    ) {
      // category_ids is stored as JSON array, so we use JSON_CONTAINS
      const catConds = options.categories
        .map(() => 'JSON_CONTAINS(p.category_ids, ?)')
        .join(' OR ')
      whereClauses.push(`(${catConds})`)
      options.categories.forEach(catId => params.push(JSON.stringify(catId)))
    }
    // date interval
    if (options.dateFrom) {
      whereClauses.push('p.publish_date >= ?')
      params.push(options.dateFrom)
    }
    if (options.dateTo) {
      whereClauses.push('p.publish_date <= ?')
      params.push(options.dateTo)
    }
    // search by title
    if (options.title && options.title.trim()) {
      whereClauses.push('p.title LIKE ?')
      params.push(`%${options.title.trim()}%`)
    }
    const whereSQL = whereClauses.length
      ? 'WHERE ' + whereClauses.join(' AND ')
      : ''

    // Sorting
    let orderSQL = ''
    if (options.sortBy === 'date') {
      orderSQL = 'ORDER BY p.publish_date DESC'
    } else if (options.sortBy === 'rating') {
      orderSQL = 'ORDER BY likes_count DESC'
    } else if (options.sortBy === 'title') {
      orderSQL = 'ORDER BY p.title ASC'
    } else {
      orderSQL = 'ORDER BY p.publish_date DESC' // default
    }

    const query = `SELECT p.id, p.title, p.content, p.author_id, p.publish_date, p.status, p.category_ids,
              u.login as author_login, u.full_name as author_name, u.avatar as author_avatar,
              (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND type = 'LIKE') as likes_count,
              (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND type = 'DISLIKE') as dislikes_count,
              (SELECT COUNT(*) FROM comments WHERE post_id = p.id AND parent_comment_id IS NULL) as comments_count
       FROM posts p
       LEFT JOIN users u ON p.author_id = u.id
       ${whereSQL}
       ${orderSQL}
       LIMIT ${safeLimit} OFFSET ${safeOffset}`
    const [rows] = await pool.execute(query, params)

    // Count total with same filters
    const countQuery = `SELECT COUNT(*) as total FROM posts p ${whereSQL}`
    const [totalRows] = await pool.execute(countQuery, params)

    return {
      posts: rows,
      pagination: {
        page: pageNum,
        limit: safeLimit,
        total: totalRows[0].total,
        totalPages: Math.ceil(totalRows[0].total / safeLimit)
      }
    }
  }

  // получить пост по ID
  async getById(postId) {
    const [rows] = await pool.execute(
      `SELECT p.id, p.title, p.content, p.author_id, p.publish_date, p.status, p.category_ids,
              u.login as author_login, u.full_name as author_name, u.avatar as author_avatar,
              (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND type = 'LIKE') as likes_count,
              (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND type = 'DISLIKE') as dislikes_count,
              (SELECT COUNT(*) FROM comments WHERE post_id = p.id AND parent_comment_id IS NULL) as comments_count
       FROM posts p
       LEFT JOIN users u ON p.author_id = u.id
       WHERE p.id = ?`,
      [postId]
    )

    if (!rows.length) {
      throw { status: 404, message: 'Post not found' }
    }

    return rows[0]
  }

  // создать новый пост
  async create(userId, postData) {
    if (
      !Array.isArray(postData.categories) ||
      postData.categories.length === 0
    ) {
      throw { status: 400, message: 'Categories must be a non-empty array' }
    }

    // Проверяем, что все категории существуют
    const placeholders = postData.categories.map(() => '?').join(',')
    const [categoryRows] = await pool.execute(
      `SELECT id FROM categories WHERE id IN (${placeholders})`,
      postData.categories
    )

    if (categoryRows.length !== postData.categories.length) {
      throw { status: 400, message: 'One or more categories do not exist' }
    }

    const [result] = await pool.execute(
      'INSERT INTO posts (title, content, author_id, category_ids) VALUES (?, ?, ?, ?)',
      [
        postData.title,
        JSON.stringify(postData.content),
        userId,
        JSON.stringify(postData.categories)
      ]
    )

    // Обновляем счетчик постов пользователя
    await UserService.updatePostsCount(userId, true)

    return await this.getById(result.insertId)
  }

  // обновить пост
  async update(postId, userId, postData) {
    // Проверяем, что пост существует
    const post = await this.getById(postId)

    // Проверяем права: автор поста или модератор/админ
    if (post.author_id !== userId) {
      const [userRows] = await pool.execute(
        'SELECT role FROM users WHERE id = ?',
        [userId]
      )

      if (!userRows.length || (userRows[0].role !== 'admin' && userRows[0].role !== 'moderator')) {
        throw { status: 403, message: 'You can only update your own posts' }
      }
    }

    const fields = []
    const values = []

    if (postData.title) {
      fields.push('title = ?')
      values.push(postData.title)
    }

    if (postData.content) {
      fields.push('content = ?')
      values.push(JSON.stringify(postData.content))
    }

    if (postData.status) {
      const validStatuses = ['ACTIVE', 'INACTIVE']
      const status = postData.status.toUpperCase()

      if (!validStatuses.includes(status)) {
        throw { status: 400, message: 'Status must be either ACTIVE or INACTIVE' }
      }

      fields.push('status = ?')
      values.push(status)
    }

    if (postData.categories) {
      if (
        !Array.isArray(postData.categories) ||
        postData.categories.length === 0
      ) {
        throw { status: 400, message: 'Categories must be a non-empty array' }
      }

      // Проверяем, что все категории существуют
      const placeholders = postData.categories.map(() => '?').join(',')
      const [categoryRows] = await pool.execute(
        `SELECT id FROM categories WHERE id IN (${placeholders})`,
        postData.categories
      )

      if (categoryRows.length !== postData.categories.length) {
        throw { status: 400, message: 'One or more categories do not exist' }
      }

      fields.push('category_ids = ?')
      values.push(JSON.stringify(postData.categories))
    }

    if (!fields.length) {
      throw { status: 400, message: 'No valid fields provided for update' }
    }

    values.push(postId)
    const sql = `UPDATE posts SET ${fields.join(', ')} WHERE id = ?`
    await pool.execute(sql, values)

    return await this.getById(postId)
  }

  // удалить пост
  async delete(postId, userId) {
    // Проверяем, что пост существует и принадлежит пользователю (или пользователь админ)
    const post = await this.getById(postId)

    // Проверяем права
    const [userRows] = await pool.execute(
      'SELECT role FROM users WHERE id = ?',
      [userId]
    )

    if (
      post.author_id !== userId &&
      (!userRows.length || userRows[0].role !== 'admin')
    ) {
      throw {
        status: 403,
        message:
          'You can only delete your own posts or you need admin privileges'
      }
    }

    await pool.execute('DELETE FROM posts WHERE id = ?', [postId])

    // Обновляем счетчик постов пользователя
    await UserService.updatePostsCount(post.author_id, false)

    return { message: 'Post deleted successfully', deletedPost: post }
  }

  // получить комментарии поста
  async getComments(postId) {
    // Проверяем, что пост существует
    await this.getById(postId)

    const [rows] = await pool.execute(
      `SELECT c.id, c.content, c.author_id, c.publish_date, c.parent_comment_id,
              u.login as author_login, u.full_name as author_name, u.avatar as author_avatar,
              (SELECT COUNT(*) FROM likes WHERE comment_id = c.id AND type = 'LIKE') as likes_count,
              (SELECT COUNT(*) FROM likes WHERE comment_id = c.id AND type = 'DISLIKE') as dislikes_count,
              (SELECT COUNT(*) FROM comments WHERE parent_comment_id = c.id) as replies_count
       FROM comments c
       LEFT JOIN users u ON c.author_id = u.id
       WHERE c.post_id = ? AND c.parent_comment_id IS NULL
       ORDER BY c.publish_date ASC`,
      [postId]
    )

    return rows
  }

  // создать комментарий к посту
  async createComment(postId, userId, commentData) {
    // Проверяем, что пост существует и получаем информацию о нем
    const post = await this.getById(postId)

    // Если указан parent_comment_id, проверяем что родительский комментарий существует
    if (commentData.parent_comment_id) {
      const [parentRows] = await pool.execute(
        'SELECT id, post_id FROM comments WHERE id = ?',
        [commentData.parent_comment_id]
      )

      if (!parentRows.length) {
        throw { status: 404, message: 'Parent comment not found' }
      }

      if (parentRows[0].post_id !== postId) {
        throw { status: 400, message: 'Parent comment belongs to different post' }
      }
    }

    // Преобразуем content в JSON, если это строка
    const contentToStore = typeof commentData.content === 'string'
      ? JSON.stringify(commentData.content)
      : JSON.stringify(commentData.content)

    const [result] = await pool.execute(
      'INSERT INTO comments (post_id, author_id, content, parent_comment_id) VALUES (?, ?, ?, ?)',
      [postId, userId, contentToStore, commentData.parent_comment_id || null]
    )

    // Обновляем счетчик комментариев пользователя
    await UserService.updateCommentsCount(userId, true)

    // Создаем уведомление о новом комментарии
    if (post.author_id !== userId) {
      // Получаем информацию о пользователе, который оставляет комментарий
      const [userRows] = await pool.execute(
        'SELECT full_name FROM users WHERE id = ?',
        [userId]
      )

      if (userRows.length > 0) {
        await NotificationsService.createNewCommentNotification(
          postId,
          post.author_id,
          userId,
          userRows[0].full_name,
          post.title
        )
      }
    }

    // Возвращаем созданный комментарий
    const [rows] = await pool.execute(
      `SELECT c.id, c.content, c.author_id, c.publish_date, c.parent_comment_id,
              u.login as author_login, u.full_name as author_name, u.avatar as author_avatar,
              (SELECT COUNT(*) FROM likes WHERE comment_id = c.id AND type = 'LIKE') as likes_count,
              (SELECT COUNT(*) FROM likes WHERE comment_id = c.id AND type = 'DISLIKE') as dislikes_count
       FROM comments c
       LEFT JOIN users u ON c.author_id = u.id
       WHERE c.id = ?`,
      [result.insertId]
    )

    return rows[0]
  }

  // получить категории поста
  async getCategories(postId) {
    const post = await this.getById(postId)

    let categoryIds
    try {
      // Проверяем, что category_ids существует и является строкой
      if (!post.category_ids) {
        return []
      }

      // Если это уже массив (MySQL может возвращать JSON как объект)
      if (Array.isArray(post.category_ids)) {
        categoryIds = post.category_ids
      } else if (typeof post.category_ids === 'string') {
        categoryIds = JSON.parse(post.category_ids)
      } else {
        categoryIds = post.category_ids
      }
    } catch (error) {
      throw { status: 500, message: 'Invalid category data format' }
    }

    if (
      !categoryIds ||
      !Array.isArray(categoryIds) ||
      categoryIds.length === 0
    ) {
      return []
    }

    const placeholders = categoryIds.map(() => '?').join(',')
    const [rows] = await pool.execute(
      `SELECT id, title, description FROM categories WHERE id IN (${placeholders})`,
      categoryIds
    )

    return rows
  }

  // получить лайки поста
  async getLikes(postId) {
    // Проверяем, что пост существует
    await this.getById(postId)

    const [rows] = await pool.execute(
      `SELECT l.id, l.type, l.author_id, l.publish_date,
              u.login as author_login, u.full_name as author_name
       FROM likes l
       LEFT JOIN users u ON l.author_id = u.id
       WHERE l.post_id = ?
       ORDER BY l.publish_date DESC`,
      [postId]
    )

    return rows
  }

  // создать лайк поста
  async createReaction(postId, userId, likeData) {
    const type = likeData.type || 'LIKE'
    if (!['LIKE', 'DISLIKE'].includes(type)) {
      throw { status: 400, message: "Type must be 'LIKE' or 'DISLIKE'" }
    }

    // Проверяем, что пост существует и получаем информацию о нем
    const post = await this.getById(postId)

    // Проверяем, есть ли уже лайк от этого пользователя
    const [existing] = await pool.execute(
      'SELECT id, type FROM likes WHERE post_id = ? AND author_id = ?',
      [postId, userId]
    )

    let ratingChange = 0

    if (existing.length > 0) {
      // Если тип лайка тот же, удаляем лайк
      if (existing[0].type === type) {
        await pool.execute('DELETE FROM likes WHERE id = ?', [existing[0].id])

        // Возвращаем рейтинг: убираем влияние старого лайка (только если не автор)
        if (post.author_id !== userId) {
          ratingChange = type === 'LIKE' ? -1 : 1
          await UserService.updateRating(post.author_id, ratingChange)
        }

        return { message: 'Like removed' }
      } else {
        // Обновляем тип лайка
        await pool.execute('UPDATE likes SET type = ? WHERE id = ?', [
          type,
          existing[0].id
        ])

        // Обновляем рейтинг: убираем старый и добавляем новый (только если не автор)
        if (post.author_id !== userId) {
          const oldType = existing[0].type
          ratingChange = (type === 'LIKE' ? 1 : -1) - (oldType === 'LIKE' ? 1 : -1)
          await UserService.updateRating(post.author_id, ratingChange)
        }

        // Создаем уведомление об изменении лайка
        if (post.author_id !== userId) {
          try {
            // Получаем информацию о пользователе, который ставит лайк
            const [userRows] = await pool.execute(
              'SELECT full_name FROM users WHERE id = ?',
              [userId]
            )

            if (userRows.length > 0) {
              await NotificationsService.createPostLikeNotification(
                postId,
                post.author_id,
                userId,
                userRows[0].full_name,
                post.title,
                type.toLowerCase()
              )
            }
          } catch (notificationError) {
            // Логируем ошибку, но не прерываем обновление лайка
            console.error('[createReaction] Notification error on update:', notificationError)
          }
        }

        return { message: 'Like updated' }
      }
    }

    // Создаем новый лайк
    const [result] = await pool.execute(
      'INSERT INTO likes (post_id, author_id, type) VALUES (?, ?, ?)',
      [postId, userId, type]
    )

    // Обновляем рейтинг автора поста (только если это не автор поста)
    if (post.author_id !== userId) {
      ratingChange = type === 'LIKE' ? 1 : -1
      console.log(`[createLike] Updating rating for post author ${post.author_id}, change: ${ratingChange}`)
      await UserService.updateRating(post.author_id, ratingChange)
    }

    // Создаем уведомление о новом лайке
    if (post.author_id !== userId) {
      try {
        // Получаем информацию о пользователе, который ставит лайк
        const [userRows] = await pool.execute(
          'SELECT full_name FROM users WHERE id = ?',
          [userId]
        )

        if (userRows.length > 0) {
          await NotificationsService.createPostLikeNotification(
            postId,
            post.author_id,
            userId,
            userRows[0].full_name,
            post.title,
            type.toLowerCase()
          )
        }
      } catch (notificationError) {
        // Логируем ошибку, но не прерываем создание лайка
        console.error('[createReaction] Notification error:', notificationError)
      }
    }

    return {
      message: 'Like created',
      id: result.insertId,
      postAuthorId: post.author_id
    }
  }

  // удалить лайк поста
  async deleteLike(postId, userId) {
    // Проверяем, что пост существует
    const post = await this.getById(postId)

    // Получаем информацию о лайке перед удалением
    const [likeInfo] = await pool.execute(
      'SELECT type FROM likes WHERE post_id = ? AND author_id = ?',
      [postId, userId]
    )

    const [result] = await pool.execute(
      'DELETE FROM likes WHERE post_id = ? AND author_id = ?',
      [postId, userId]
    )

    if (result.affectedRows === 0) {
      throw { status: 404, message: 'Like not found' }
    }

    // Обновляем рейтинг автора поста (убираем влияние удаленного лайка)
    if (likeInfo.length > 0) {
      const ratingChange = likeInfo[0].type === 'LIKE' ? -1 : 1
      console.log(`[deleteLike] Updating rating for post author ${post.author_id}, change: ${ratingChange}`)
      await UserService.updateRating(post.author_id, ratingChange)
    }

    return {
      message: 'Like deleted successfully',
      postAuthorId: post.author_id
    }
  }

  // поиск постов по заголовку или контенту с использованием SQLShielding
  async search(searchQuery, page = 1, limit = 10) {
    if (!searchQuery || searchQuery.trim().length === 0) {
      throw { status: 400, message: 'Search query is required' }
    }

    // Используем SQLShielding для безопасной пагинации и экранирования LIKE
    const pageNum = Math.max(Number(page) || 1, 1)
    const limitNum = SQLShielding.limit(limit)
    const offset = SQLShielding.offset((pageNum - 1) * limitNum)

    // Экранируем символы для LIKE поиска
    const escapedQuery = SQLShielding.escapeLike(searchQuery.trim())
    const likePattern = `%${escapedQuery}%`

    const [rows] = await pool.execute(
      `SELECT p.id, p.title, p.content, p.author_id, p.publish_date, p.status, p.category_ids,
              u.login as author_login, u.full_name as author_name,
              (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND type = 'LIKE') as likes_count,
              (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND type = 'DISLIKE') as dislikes_count,
              (SELECT COUNT(*) FROM comments WHERE post_id = p.id AND parent_comment_id IS NULL) as comments_count
       FROM posts p
       LEFT JOIN users u ON p.author_id = u.id
       WHERE p.status = 'ACTIVE' AND (p.title LIKE ? OR p.content LIKE ?)
       ORDER BY p.publish_date DESC
       LIMIT ? OFFSET ?`,
      [likePattern, likePattern, limitNum, offset]
    )

    // Подсчитываем общее количество для пагинации
    const [countRows] = await pool.execute(
      `SELECT COUNT(*) as total
       FROM posts p
       WHERE p.status = 'ACTIVE' AND (p.title LIKE ? OR p.content LIKE ?)`,
      [likePattern, likePattern]
    )

    const total = countRows[0].total
    const totalPages = Math.ceil(total / limitNum)

    return {
      posts: rows,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages,
        hasNext: pageNum < totalPages,
        hasPrev: pageNum > 1
      }
    }
  }

  // получить лайки поста
  async getLikes(postId) {
    // Проверяем, что пост существует
    await this.getById(postId)

    const [rows] = await pool.execute(
      `SELECT l.id, l.type, l.author_id, l.publish_date,
              u.login as author_login, u.full_name as author_name
       FROM likes l
       LEFT JOIN users u ON l.author_id = u.id
       WHERE l.post_id = ?
       ORDER BY l.publish_date DESC`,
      [postId]
    )

    return rows
  }

  // создать лайк поста
  async createReaction(postId, userId, likeData) {
    const type = likeData.type || 'LIKE'
    if (!['LIKE', 'DISLIKE'].includes(type)) {
      throw { status: 400, message: "Type must be 'LIKE' or 'DISLIKE'" }
    }

    // Проверяем, что пост существует и получаем информацию о нем
    const post = await this.getById(postId)

    // Проверяем, есть ли уже лайк от этого пользователя
    const [existing] = await pool.execute(
      'SELECT id, type FROM likes WHERE post_id = ? AND author_id = ?',
      [postId, userId]
    )

    if (existing.length > 0) {
      // Если тип лайка тот же, удаляем лайк
      if (existing[0].type === type) {
        await pool.execute('DELETE FROM likes WHERE id = ?', [existing[0].id])
        return { message: 'Like removed' }
      } else {
        // Обновляем тип лайка
        await pool.execute('UPDATE likes SET type = ? WHERE id = ?', [
          type,
          existing[0].id
        ])

        // Создаем уведомление об изменении лайка
        if (post.author_id !== userId) {
          // Получаем информацию о пользователе, который ставит лайк
          const [userRows] = await pool.execute(
            'SELECT full_name FROM users WHERE id = ?',
            [userId]
          )

          if (userRows.length > 0) {
            await NotificationsService.createPostLikeNotification(
              postId,
              post.author_id,
              userId,
              userRows[0].full_name,
              type.toLowerCase()
            )
          }
        }

        return { message: 'Like updated' }
      }
    }

    // Создаем новый лайк
    const [result] = await pool.execute(
      'INSERT INTO likes (post_id, author_id, type) VALUES (?, ?, ?)',
      [postId, userId, type]
    )

    // Создаем уведомление о новом лайке
    if (post.author_id !== userId) {
      // Получаем информацию о пользователе, который ставит лайк
      const [userRows] = await pool.execute(
        'SELECT full_name FROM users WHERE id = ?',
        [userId]
      )

      if (userRows.length > 0) {
        await NotificationsService.createPostLikeNotification(
          postId,
          post.author_id,
          userId,
          userRows[0].full_name,
          type.toLowerCase()
        )
      }
    }

    return { message: 'Like created', id: result.insertId }
  }

  // добавить пост в избранное
  async addToFavorites(postId, userId) {
    // Проверяем, что пост существует
    await this.getById(postId)

    try {
      await pool.execute(
        'INSERT INTO favorites (user_id, post_id) VALUES (?, ?)',
        [userId, postId]
      )
      return { message: 'Post added to favorites' }
    } catch (error) {
      // Если уже в избранном (duplicate key error)
      if (error.code === 'ER_DUP_ENTRY') {
        throw { status: 400, message: 'Post already in favorites' }
      }
      throw error
    }
  }

  // удалить пост из избранного
  async removeFromFavorites(postId, userId) {
    const [result] = await pool.execute(
      'DELETE FROM favorites WHERE user_id = ? AND post_id = ?',
      [userId, postId]
    )

    if (result.affectedRows === 0) {
      throw { status: 404, message: 'Post not in favorites' }
    }

    return { message: 'Post removed from favorites' }
  }

  // получить избранные посты пользователя
  async getUserFavorites(userId, page = 1, limit = 10) {
    const pageNum = Math.max(Number(page) || 1, 1)
    const limitNum = SQLShielding.limit(limit)
    const offset = SQLShielding.offset((pageNum - 1) * limitNum)
    const safeLimit = Number(limitNum)
    const safeOffset = Number(offset)

    const [rows] = await pool.execute(
      `SELECT p.id, p.title, p.content, p.author_id, p.publish_date, p.status, p.category_ids,
              u.login as author_login, u.full_name as author_name, u.avatar as author_avatar,
              f.created_at as favorited_at,
              (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND type = 'LIKE') as likes_count,
              (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND type = 'DISLIKE') as dislikes_count,
              (SELECT COUNT(*) FROM comments WHERE post_id = p.id AND parent_comment_id IS NULL) as comments_count
       FROM favorites f
       JOIN posts p ON f.post_id = p.id
       LEFT JOIN users u ON p.author_id = u.id
       WHERE f.user_id = ?
       ORDER BY f.created_at DESC
       LIMIT ${safeLimit} OFFSET ${safeOffset}`,
      [userId]
    )

    const [countRows] = await pool.execute(
      'SELECT COUNT(*) as total FROM favorites WHERE user_id = ?',
      [userId]
    )

    return {
      posts: rows,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total: countRows[0].total,
        totalPages: Math.ceil(countRows[0].total / limitNum)
      }
    }
  }

  // проверить, находится ли пост в избранном
  async isInFavorites(postId, userId) {
    const [rows] = await pool.execute(
      'SELECT id FROM favorites WHERE user_id = ? AND post_id = ?',
      [userId, postId]
    )
    return rows.length > 0
  }
}

export default new PostsService()
