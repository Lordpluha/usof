-- Скрипт для создания таблицы favorites
-- Выполните этот скрипт вручную в MySQL консоли или через phpMyAdmin

USE usof;

CREATE TABLE IF NOT EXISTS favorites (
  id INT UNSIGNED PRIMARY KEY AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  post_id INT UNSIGNED NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  UNIQUE KEY unique_user_post (user_id, post_id)
);

-- Проверка создания таблицы
DESC favorites;
