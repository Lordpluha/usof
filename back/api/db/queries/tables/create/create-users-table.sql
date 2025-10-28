CREATE TABLE IF NOT EXISTS users (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  login        VARCHAR(100)    NOT NULL UNIQUE,
  email           VARCHAR(100)    NOT NULL UNIQUE,
  password   VARCHAR(255)    DEFAULT NULL,
  full_name   VARCHAR(255)    NOT NULL,
  avatar      TEXT            DEFAULT NULL,
  description TEXT           DEFAULT NULL,
  rating          INT UNSIGNED    NOT NULL DEFAULT 0,
  role            ENUM('user', 'moderator', 'admin') NOT NULL DEFAULT 'user',
  google_id       VARCHAR(100)    DEFAULT NULL UNIQUE,
  email_verified  BOOLEAN         NOT NULL DEFAULT FALSE,
  is_2fa_enabled  BOOLEAN         NOT NULL DEFAULT FALSE,
  created_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  posts_count     INT UNSIGNED    NOT NULL DEFAULT 0,
  comments_count  INT UNSIGNED    NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;