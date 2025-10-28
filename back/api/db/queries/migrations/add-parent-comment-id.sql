-- Add parent_comment_id column to comments table for nested comments (replies)
ALTER TABLE comments
ADD COLUMN parent_comment_id INT UNSIGNED NULL AFTER post_id,
ADD CONSTRAINT fk_parent_comment
  FOREIGN KEY (parent_comment_id)
  REFERENCES comments(id)
  ON DELETE CASCADE;

-- Create index for faster queries
CREATE INDEX idx_parent_comment_id ON comments(parent_comment_id);
