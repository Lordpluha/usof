import { pool } from "../../db/connect.js";

class NotificationsService {
  // Создать уведомление
  async create(notificationData) {
    const { user_id, type, title, message, related_post_id, related_comment_id, from_user_id } = notificationData;

    // Не создаем уведомление, если пользователь действует на свой собственный контент
    if (user_id === from_user_id) {
      return null;
    }

    try {
      const [result] = await pool.execute(
        `INSERT INTO notifications (user_id, type, title, message, related_post_id, related_comment_id, from_user_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [user_id, type, title, message, related_post_id, related_comment_id, from_user_id]
      );

      return await this.getById(result.insertId);
    } catch (error) {
      console.error('Error creating notification:', error);
      // Если таблица не существует, просто возвращаем null
      if (error.code === 'ER_NO_SUCH_TABLE') {
        return null;
      }
      throw error;
    }
  }

  // Получить уведомление по ID
  async getById(notificationId) {
    const [rows] = await pool.execute(
      `SELECT n.*,
              u.login as from_user_login,
              u.full_name as from_user_name,
              p.title as post_title,
              c.content as comment_content
       FROM notifications n
       LEFT JOIN users u ON n.from_user_id = u.id
       LEFT JOIN posts p ON n.related_post_id = p.id
       LEFT JOIN comments c ON n.related_comment_id = c.id
       WHERE n.id = ?`,
      [notificationId]
    );

    if (!rows.length) {
      throw { status: 404, message: "Notification not found" };
    }

    return rows[0];
  }

    // Получить уведомления пользователя с пагинацией
  async getByUserId(userId, page = 1, limit = 20, options = {}) {
    try {
      const pageNum = Math.max(1, Number(page) || 1);
      const limitNum = Math.min(50, Math.max(1, Number(limit) || 10));
      const offsetNum = (pageNum - 1) * limitNum;

      console.log('Getting notifications for user:', {
        userId: Number(userId),
        pageNum,
        limitNum,
        offsetNum,
        options
      });

      // Используем pool.query вместо pool.execute
      const [rows] = await pool.query(
        `SELECT n.*,
                u.login as from_user_login,
                u.full_name as from_user_name,
                p.title as post_title,
                c.content as comment_content
         FROM notifications n
         LEFT JOIN users u ON n.from_user_id = u.id
         LEFT JOIN posts p ON n.related_post_id = p.id
         LEFT JOIN comments c ON n.related_comment_id = c.id
         WHERE n.user_id = ?
         ORDER BY n.created_at DESC
         LIMIT ? OFFSET ?`,
        [Number(userId), limitNum, offsetNum]
      );

      // Подсчет общего количества
      const [countRows] = await pool.query(
        'SELECT COUNT(*) as total FROM notifications WHERE user_id = ?',
        [Number(userId)]
      );

      const total = countRows[0].total;
      const totalPages = Math.ceil(total / limitNum);

      return {
        notifications: rows,
        pagination: {
          page: pageNum,
          limit: limitNum,
          total,
          totalPages,
          hasNext: pageNum < totalPages,
          hasPrev: pageNum > 1
        }
      };
    } catch (error) {
      console.error('Error getting notifications:', error);
      console.error('Error details:', {
        userId,
        page,
        limit,
        options,
        errorMessage: error.message,
        errorCode: error.code
      });

      // Если таблица не существует, возвращаем пустой результат
      if (error.code === 'ER_NO_SUCH_TABLE') {
        return {
          notifications: [],
          pagination: {
            page: Number(page) || 1,
            limit: Number(limit) || 20,
            total: 0,
            totalPages: 0,
            hasNext: false,
            hasPrev: false
          }
        };
      }
      throw error;
    }
  }  // Long polling для получения новых уведомлений
  async longPoll(userId, since, timeout = 30) {
    const startTime = Date.now();
    const maxWait = Math.min(timeout * 1000, 60000); // Максимум 60 секунд

    while (Date.now() - startTime < maxWait) {
      // Проверяем наличие новых уведомлений
      const [rows] = await pool.execute(
        `SELECT n.*,
                u.login as from_user_login,
                u.full_name as from_user_name,
                p.title as post_title,
                c.content as comment_content
         FROM notifications n
         LEFT JOIN users u ON n.from_user_id = u.id
         LEFT JOIN posts p ON n.related_post_id = p.id
         LEFT JOIN comments c ON n.related_comment_id = c.id
         WHERE n.user_id = ? AND UNIX_TIMESTAMP(n.created_at) > ?
         ORDER BY n.created_at DESC
         LIMIT 50`,
        [userId, since]
      );

      if (rows.length > 0) {
        return {
          notifications: rows,
          timestamp: Math.floor(Date.now() / 1000)
        };
      }

      // Ждем 1 секунду перед следующей проверкой
      await new Promise(resolve => setTimeout(resolve, 1000));
    }

    // Таймаут достигнут, возвращаем пустой результат
    return {
      notifications: [],
      timestamp: Math.floor(Date.now() / 1000)
    };
  }

    // Отметить уведомления как прочитанные
  async markAsRead(userId, notificationIds) {
    try {
      // Если передан массив ID
      if (Array.isArray(notificationIds) && notificationIds.length > 0) {
        const placeholders = notificationIds.map(() => '?').join(',')
        const [result] = await pool.execute(
          `UPDATE notifications SET is_read = TRUE WHERE id IN (${placeholders}) AND user_id = ?`,
          [...notificationIds.map(id => Number(id)), Number(userId)]
        );

        return {
          success: result.affectedRows > 0,
          affectedRows: result.affectedRows
        };
      }

      // Если передан один ID (для обратной совместимости)
      const [result] = await pool.execute(
        'UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?',
        [Number(notificationIds), Number(userId)]
      );

      return {
        success: result.affectedRows > 0,
        affectedRows: result.affectedRows
      };
    } catch (error) {
      console.error('Error marking notification as read:', error);

      // Если таблица не существует, возвращаем успех (не блокируем UI)
      if (error.code === 'ER_NO_SUCH_TABLE') {
        console.log('Notifications table does not exist - returning success');
        return { success: true, affectedRows: 0 };
      }
      throw error;
    }
  }

    // Отметить все уведомления пользователя как прочитанные
  async markAllAsRead(userId) {
    try {
      const [result] = await pool.execute(
        'UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE',
        [Number(userId)]
      );

      return {
        success: true,
        count: result.affectedRows
      };
    } catch (error) {
      console.error('Error marking all notifications as read:', error);

      // Если таблица не существует, возвращаем успех (не блокируем UI)
      if (error.code === 'ER_NO_SUCH_TABLE') {
        console.log('Notifications table does not exist - returning success');
        return { success: true, count: 0 };
      }
      throw error;
    }
  }

    // Удалить уведомление
  async delete(notificationId, userId) {
    try {
      const [result] = await pool.execute(
        'DELETE FROM notifications WHERE id = ? AND user_id = ?',
        [Number(notificationId), Number(userId)]
      );

      return {
        success: result.affectedRows > 0,
        affectedRows: result.affectedRows
      };
    } catch (error) {
      console.error('Error deleting notification:', error);

      // Если таблица не существует, возвращаем успех (не блокируем UI)
      if (error.code === 'ER_NO_SUCH_TABLE') {
        console.log('Notifications table does not exist - returning success');
        return { success: true, affectedRows: 0 };
      }
      throw error;
    }
  }

  // Получить статистику уведомлений
  async getStats(userId) {
    try {
      const [rows] = await pool.execute(
        `SELECT
           COUNT(*) as total,
           SUM(CASE WHEN is_read = FALSE THEN 1 ELSE 0 END) as unread,
           SUM(CASE WHEN type = 'post_like' THEN 1 ELSE 0 END) as post_likes,
           SUM(CASE WHEN type = 'comment_like' THEN 1 ELSE 0 END) as comment_likes,
           SUM(CASE WHEN type = 'new_comment' THEN 1 ELSE 0 END) as new_comments
         FROM notifications
         WHERE user_id = ?`,
        [Number(userId)]
      );

      return rows[0];
    } catch (error) {
      console.error('Error getting notification stats:', error);

      // Если таблица не существует, возвращаем нулевую статистику
      if (error.code === 'ER_NO_SUCH_TABLE') {
        return {
          total: 0,
          unread: 0,
          post_likes: 0,
          comment_likes: 0,
          new_comments: 0
        };
      }
      throw error;
    }
  }  // Очистить старые уведомления (старше 30 дней)
  async cleanup() {
    const [result] = await pool.execute(
      `DELETE FROM notifications
       WHERE created_at < DATE_SUB(NOW(), INTERVAL 30 DAY)`
    );

    return {
      message: "Old notifications cleaned up",
      deleted_count: result.affectedRows
    };
  }

  // Вспомогательные методы для создания уведомлений разных типов

  // Уведомление о лайке поста
  async createPostLikeNotification(postId, postAuthorId, likerUserId, likerName, postTitle, likeType) {
    if (postAuthorId === likerUserId) return null;

    const normalizedType = (likeType || 'LIKE').toUpperCase()
    const action = normalizedType === 'LIKE' ? 'liked' : 'disliked';
    const title = `${action} your post`;
    const safeLikerName = likerName || 'Someone'
    const safePostTitle = postTitle || 'your post'
    const message = `${safeLikerName} ${action} your post "${safePostTitle}"`;

    return await this.create({
      user_id: postAuthorId,
      type: 'post_like',
      title,
      message,
      related_post_id: postId,
      related_comment_id: null,
      from_user_id: likerUserId
    });
  }

  // Уведомление о лайке комментария
  async createCommentLikeNotification(commentId, commentAuthorId, likerUserId, likerName, likeType) {
    if (commentAuthorId === likerUserId) return null;

    const normalizedType = (likeType || 'LIKE').toUpperCase()
    const action = normalizedType === 'LIKE' ? 'liked' : 'disliked';
    const title = `${action} your comment`;
    const safeLikerName = likerName || 'Someone'
    const message = `${safeLikerName} ${action} your comment`;

    return await this.create({
      user_id: commentAuthorId,
      type: 'comment_like',
      title,
      message,
      related_post_id: null,
      related_comment_id: commentId,
      from_user_id: likerUserId
    });
  }

  // Уведомление о новом комментарии
  async createNewCommentNotification(postId, postAuthorId, commenterUserId, commenterName, postTitle) {
    if (postAuthorId === commenterUserId) return null;

    const title = 'New comment on your post';
    const message = `${commenterName} commented on your post "${postTitle}"`;

    return await this.create({
      user_id: postAuthorId,
      type: 'new_comment',
      title,
      message,
      related_post_id: postId,
      related_comment_id: null,
      from_user_id: commenterUserId
    });
  }
}

export default new NotificationsService();
