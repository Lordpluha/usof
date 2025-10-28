-- Обновление таблицы уведомлений для добавления новых типов
-- Выполните этот скрипт если таблица notifications уже существует

-- Добавляем новые типы уведомлений к существующему ENUM
ALTER TABLE notifications
MODIFY COLUMN type ENUM('post_like', 'comment_like', 'new_comment', 'info', 'success', 'error', 'warning') NOT NULL;

-- Делаем from_user_id nullable для системных уведомлений
ALTER TABLE notifications
MODIFY COLUMN from_user_id INT UNSIGNED NULL;

-- Добавляем индекс для быстрого поиска уведомлений по типу и пользователю
CREATE INDEX IF NOT EXISTS idx_user_type ON notifications(user_id, type);

-- Добавляем индекс для быстрого поиска непрочитанных уведомлений
CREATE INDEX IF NOT EXISTS idx_user_unread ON notifications(user_id, is_read, created_at);