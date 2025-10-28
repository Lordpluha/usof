CREATE TABLE IF NOT EXISTS comments (
  id                INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  author_id         INT UNSIGNED,
  publish_date      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  post_id           INT UNSIGNED,
  parent_comment_id INT UNSIGNED NULL,
  content           JSON NOT NULL,

  FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE,
  FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE SET NULL,
  FOREIGN KEY (parent_comment_id) REFERENCES comments(id) ON DELETE CASCADE,

  INDEX idx_parent_comment_id (parent_comment_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
