import { Router } from "express";
import { requireAccessToken } from "../../middleware/index.js";
import NotificationsService from "./Notifications.service.js";
import {
    createNotificationSchema,
    longPollingQuerySchema,
    markAsReadSchema,
    notificationIdParamSchema,
    validateBody,
    validateParams,
    validateQuery
} from "./Notifications.validation.js";

const router = Router();

// POST /api/notifications - создать уведомление
router.post("/notifications", requireAccessToken, validateBody(createNotificationSchema), async (req, res) => {
  try {
    const { userId, type, title, message, related_post_id, related_comment_id, from_user_id } = req.body;

    // Если userId не указан, используем текущего пользователя
    const targetUserId = userId || req.userId;

    const notificationData = {
      user_id: targetUserId,
      type: type || 'info',
      title,
      message,
      related_post_id,
      related_comment_id,
      from_user_id: from_user_id || req.userId
    };

    const notification = await NotificationsService.create(notificationData);

    if (!notification) {
      return res.status(204).json({ message: "Notification not created (same user)" });
    }

    return res.status(201).json(notification);
  } catch (err) {
    return res.status(err.status || 500).json({ message: err.message });
  }
});

// GET /api/notifications - получить уведомления пользователя
router.get("/notifications", requireAccessToken, async (req, res) => {
  try {
    console.log('Notifications controller called with:', {
      userId: req.userId,
      query: req.query
    });

    const { page, limit, type, is_read, since } = req.query;
    const options = {};
    if (type) options.type = type;
    if (typeof is_read === 'string') options.is_read = is_read === 'true';
    if (since) options.since = since;

    const result = await NotificationsService.getByUserId(req.userId, page, limit, options);
    return res.json(result);
  } catch (err) {
    console.error('Notifications error:', err);
    return res.status(err.status || 500).json({ message: err.message });
  }
});

// GET /api/notifications/poll - long polling для получения новых уведомлений
router.get("/notifications/poll", requireAccessToken, validateQuery(longPollingQuerySchema), async (req, res) => {
  try {
    const queryParams = req.validatedQuery || {};
    const { since, timeout = 30 } = queryParams;
    const sinceTimestamp = since || Math.floor(Date.now() / 1000) - 60; // По умолчанию последняя минута

    // Устанавливаем таймаут для запроса
    req.setTimeout((timeout + 5) * 1000);

    const result = await NotificationsService.longPoll(req.userId, sinceTimestamp, timeout);
    return res.json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ message: err.message });
  }
});

// GET /api/notifications/stats - получить статистику уведомлений
router.get("/notifications/stats", requireAccessToken, async (req, res) => {
  try {
    const stats = await NotificationsService.getStats(req.userId);
    return res.json(stats);
  } catch (err) {
    return res.status(err.status || 500).json({ message: err.message });
  }
});

// GET /api/notifications/:notification_id - получить уведомление по ID
router.get("/notifications/:notification_id", requireAccessToken, validateParams(notificationIdParamSchema), async (req, res) => {
  try {
    const notification = await NotificationsService.getById(req.params.notification_id);

    // Проверяем, что уведомление принадлежит текущему пользователю
    if (notification.user_id !== req.userId) {
      return res.status(403).json({ message: "Access denied" });
    }

    return res.json(notification);
  } catch (err) {
    return res.status(err.status || 500).json({ message: err.message });
  }
});

// PATCH /api/notifications/read - отметить уведомления как прочитанные
router.patch("/notifications/read", requireAccessToken, validateBody(markAsReadSchema), async (req, res) => {
  try {
    const result = await NotificationsService.markAsRead(req.userId, req.body.notification_ids);
    return res.json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ message: err.message });
  }
});

// PATCH /api/notifications/read-all - отметить все уведомления как прочитанные
router.patch("/notifications/read-all", requireAccessToken, async (req, res) => {
  try {
    const result = await NotificationsService.markAllAsRead(req.userId);
    return res.json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ message: err.message });
  }
});

// DELETE /api/notifications/:notification_id - удалить уведомление
router.delete("/notifications/:notification_id", requireAccessToken, validateParams(notificationIdParamSchema), async (req, res) => {
  try {
    const result = await NotificationsService.delete(req.params.notification_id, req.userId);
    return res.json(result);
  } catch (err) {
    return res.status(err.status || 500).json({ message: err.message });
  }
});

export default router;
