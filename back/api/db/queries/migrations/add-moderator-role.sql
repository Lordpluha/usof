-- Миграция для добавления роли 'moderator' в таблицу users

-- Изменяем тип enum, добавляя роль 'moderator'
ALTER TABLE users
MODIFY COLUMN role ENUM('user', 'moderator', 'admin') NOT NULL DEFAULT 'user';
