CREATE TABLE IF NOT EXISTS likes (
  id              INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  author_id       INT UNSIGNED,
  type            ENUM('LIKE', 'DISLIKE') NOT NULL,
  publish_date    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  post_id         INT UNSIGNED NULL,
  comment_id      INT UNSIGNED NULL,

  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (comment_id) REFERENCES comments(id) ON DELETE CASCADE,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL,
  CONSTRAINT check_like_target CHECK ((post_id IS NOT NULL AND comment_id IS NULL) OR (post_id IS NULL AND comment_id IS NOT NULL))
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
