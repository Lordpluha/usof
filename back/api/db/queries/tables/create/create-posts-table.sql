CREATE TABLE IF NOT EXISTS posts (
  id            INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title         TEXT    NOT NULL,
  author_id     INT UNSIGNED,
	publish_date    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  status        ENUM('ACTIVE','INACTIVE') DEFAULT 'ACTIVE',
  content      JSON         NOT NULL,
  category_ids  JSON         NOT NULL,

  FOREIGN KEY (author_id)    REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;