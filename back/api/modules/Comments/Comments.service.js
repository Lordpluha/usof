import { pool } from "../../db/connect.js";
import NotificationsService from "../Notifications/Notifications.service.js";
import UserService from "../User/User.service.js";

class CommentsService {
  // получить комментарий по ID
  async getById(commentId) {
    const [rows] = await pool.execute(
      `SELECT c.id, c.content, c.author_id, c.publish_date, c.post_id, c.parent_comment_id,
              u.login as author_login, u.full_name as author_name, u.avatar as author_avatar,
              (SELECT COUNT(*) FROM likes WHERE comment_id = c.id AND type = 'LIKE') as likes_count,
              (SELECT COUNT(*) FROM likes WHERE comment_id = c.id AND type = 'DISLIKE') as dislikes_count
       FROM comments c
       LEFT JOIN users u ON c.author_id = u.id
       WHERE c.id = ?`,
      [commentId]
    )

    if (!rows.length) {
      throw { status: 404, message: 'Comment not found' }
    }

    return rows[0]
  }

  // получить ответы на комментарий (replies)
  async getReplies(commentId) {
    const [rows] = await pool.execute(
      `SELECT c.id, c.content, c.author_id, c.publish_date, c.post_id, c.parent_comment_id,
              u.login as author_login, u.full_name as author_name, u.avatar as author_avatar,
              (SELECT COUNT(*) FROM likes WHERE comment_id = c.id AND type = 'LIKE') as likes_count,
              (SELECT COUNT(*) FROM likes WHERE comment_id = c.id AND type = 'DISLIKE') as dislikes_count,
              (SELECT COUNT(*) FROM comments WHERE parent_comment_id = c.id) as replies_count
       FROM comments c
       LEFT JOIN users u ON c.author_id = u.id
       WHERE c.parent_comment_id = ?
       ORDER BY c.publish_date ASC`,
      [commentId]
    )

    return rows
  }

  // обновить комментарий
  async update(commentId, userId, commentData) {
    // Проверяем, что комментарий существует
    const comment = await this.getById(commentId)

    // Проверяем права: автор комментария или модератор/админ
    if (comment.author_id !== userId) {
      const [userRows] = await pool.execute(
        'SELECT role FROM users WHERE id = ?',
        [userId]
      )

      if (!userRows.length || (userRows[0].role !== 'admin' && userRows[0].role !== 'moderator')) {
        throw { status: 403, message: 'You can only update your own comments' }
      }
    }

    if (!commentData.content) {
      throw { status: 400, message: 'Content is required' }
    }

    // Преобразуем content в JSON, если это строка
    const contentToStore = typeof commentData.content === 'string'
      ? JSON.stringify(commentData.content)
      : JSON.stringify(commentData.content)

    await pool.execute('UPDATE comments SET content = ? WHERE id = ?', [
      contentToStore,
      commentId
    ])

    return await this.getById(commentId)
  }

  // удалить комментарий
  async delete(commentId, userId) {
    // Проверяем, что комментарий существует
    const comment = await this.getById(commentId)

    // Проверяем права: автор комментария или модератор/админ
    const [userRows] = await pool.execute(
      'SELECT role FROM users WHERE id = ?',
      [userId]
    )

    if (
      comment.author_id !== userId &&
      (!userRows.length || (userRows[0].role !== 'admin' && userRows[0].role !== 'moderator'))
    ) {
      throw {
        status: 403,
        message:
          'You can only delete your own comments or you need admin privileges'
      }
    }

    await pool.execute('DELETE FROM comments WHERE id = ?', [commentId])

    // Обновляем счетчик комментариев пользователя
    await UserService.updateCommentsCount(comment.author_id, false)

    return { message: 'Comment deleted successfully', deletedComment: comment }
  }

  // получить лайки комментария
  async getLikes(commentId) {
    // Проверяем, что комментарий существует
    await this.getById(commentId)

    const [rows] = await pool.execute(
      `SELECT l.id, l.type, l.author_id, l.publish_date,
              u.login as author_login, u.full_name as author_name
       FROM likes l
       LEFT JOIN users u ON l.author_id = u.id
       WHERE l.comment_id = ?
       ORDER BY l.publish_date DESC`,
      [commentId]
    )

    return rows
  }

  // создать лайк комментария
  async createLike(commentId, userId, likeData) {
    const type = likeData.type || 'LIKE'
    if (!['LIKE', 'DISLIKE'].includes(type)) {
      throw { status: 400, message: "Type must be 'LIKE' or 'DISLIKE'" }
    }

    // Проверяем, что комментарий существует и получаем информацию о нем
    const comment = await this.getById(commentId)

    // Проверяем, есть ли уже лайк от этого пользователя
    const [existing] = await pool.execute(
      'SELECT id, type FROM likes WHERE comment_id = ? AND author_id = ?',
      [commentId, userId]
    )

    let ratingChange = 0

    if (existing.length > 0) {
      // Если тип лайка тот же, удаляем лайк
      if (existing[0].type === type) {
        await pool.execute('DELETE FROM likes WHERE id = ?', [existing[0].id])

        // Возвращаем рейтинг: убираем влияние старого лайка (только если это не автор комментария)
        if (comment.author_id !== userId) {
          ratingChange = type === 'LIKE' ? -1 : 1
          await UserService.updateRating(comment.author_id, ratingChange)
        }

        return { message: 'Like removed' }
      } else {
        // Обновляем тип лайка
        await pool.execute('UPDATE likes SET type = ? WHERE id = ?', [
          type,
          existing[0].id
        ])

        // Обновляем рейтинг: убираем старый и добавляем новый (только если это не автор комментария)
        if (comment.author_id !== userId) {
          const oldType = existing[0].type
          ratingChange = (type === 'LIKE' ? 1 : -1) - (oldType === 'LIKE' ? 1 : -1)
          await UserService.updateRating(comment.author_id, ratingChange)
        }

        // Создаем уведомление об изменении лайка
        if (comment.author_id !== userId) {
          // Получаем информацию о пользователе, который ставит лайк
          const [userRows] = await pool.execute(
            'SELECT full_name FROM users WHERE id = ?',
            [userId]
          )

          if (userRows.length > 0) {
            await NotificationsService.createCommentLikeNotification(
              commentId,
              comment.author_id,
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
      'INSERT INTO likes (comment_id, author_id, type) VALUES (?, ?, ?)',
      [commentId, userId, type]
    )

    // Обновляем рейтинг автора комментария (только если это не автор комментария)
    if (comment.author_id !== userId) {
      ratingChange = type === 'LIKE' ? 1 : -1
      await UserService.updateRating(comment.author_id, ratingChange)
    }

    // Создаем уведомление о новом лайке
    if (comment.author_id !== userId) {
      // Получаем информацию о пользователе, который ставит лайк
      const [userRows] = await pool.execute(
        'SELECT full_name FROM users WHERE id = ?',
        [userId]
      )

      if (userRows.length > 0) {
        await NotificationsService.createCommentLikeNotification(
          commentId,
          comment.author_id,
          userId,
          userRows[0].full_name,
          type.toLowerCase()
        )
      }
    }

    return { message: 'Like created', id: result.insertId }
  }

  // удалить лайк комментария
  async deleteLike(commentId, userId) {
    // Проверяем, что комментарий существует
    const comment = await this.getById(commentId)

    // Получаем информацию о лайке перед удалением
    const [likeInfo] = await pool.execute(
      'SELECT type FROM likes WHERE comment_id = ? AND author_id = ?',
      [commentId, userId]
    )

    const [result] = await pool.execute(
      'DELETE FROM likes WHERE comment_id = ? AND author_id = ?',
      [commentId, userId]
    )

    if (result.affectedRows === 0) {
      throw { status: 404, message: 'Like not found' }
    }

    // Обновляем рейтинг автора комментария (убираем влияние удаленного лайка) (только если это не автор комментария)
    if (likeInfo.length > 0 && comment.author_id !== userId) {
      const ratingChange = likeInfo[0].type === 'LIKE' ? -1 : 1
      await UserService.updateRating(comment.author_id, ratingChange)
    }

    return { message: 'Like deleted successfully' }
  }
}

export default new CommentsService()
