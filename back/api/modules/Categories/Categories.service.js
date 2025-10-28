import { pool } from '../../db/connect.js'
import { SQLShielding } from '../../utils/index.js'

class CategoriesService {
  // получить все категории
  async getAll() {
    const [rows] = await pool.execute(
      `SELECT c.id, c.title, c.description,
              (SELECT COUNT(*) FROM posts p WHERE JSON_CONTAINS(p.category_ids, CAST(c.id AS JSON))) as posts_count
       FROM categories c
       ORDER BY c.title ASC`
    )

    return rows
  }

  // получить категорию по ID
  async getById(categoryId) {
    const [rows] = await pool.execute(
      `SELECT c.id, c.title, c.description,
              (SELECT COUNT(*) FROM posts p WHERE JSON_CONTAINS(p.category_ids, CAST(c.id AS JSON))) as posts_count
       FROM categories c
       WHERE c.id = ?`,
      [categoryId]
    )

    if (!rows.length) {
      throw { status: 404, message: 'Category not found' }
    }

    return rows[0]
  }

  // создать новую категорию
  async create(categoryData) {
    // Проверяем уникальность названия
    const [existing] = await pool.execute(
      'SELECT id FROM categories WHERE title = ?',
      [categoryData.title]
    )

    if (existing.length > 0) {
      throw { status: 400, message: 'Category with this title already exists' }
    }

    const [result] = await pool.execute(
      'INSERT INTO categories (title, description) VALUES (?, ?)',
      [categoryData.title, categoryData.description || null]
    )

    return await this.getById(result.insertId)
  }

  // обновить категорию
  async update(categoryId, categoryData) {
    // Проверяем, что категория существует
    await this.getById(categoryId)

    const fields = []
    const values = []

    if (categoryData.title) {
      // Проверяем уникальность названия
      const [existing] = await pool.execute(
        'SELECT id FROM categories WHERE title = ? AND id != ?',
        [categoryData.title, categoryId]
      )

      if (existing.length > 0) {
        throw {
          status: 400,
          message: 'Category with this title already exists'
        }
      }

      fields.push('title = ?')
      values.push(categoryData.title)
    }

    if (categoryData.description !== undefined) {
      fields.push('description = ?')
      values.push(categoryData.description)
    }

    if (!fields.length) {
      throw { status: 400, message: 'No valid fields provided for update' }
    }

    values.push(categoryId)
    const sql = `UPDATE categories SET ${fields.join(', ')} WHERE id = ?`
    await pool.execute(sql, values)

    return await this.getById(categoryId)
  }

  // удалить категорию
  async delete(categoryId, force = false) {
    // Проверяем, что категория существует
    const category = await this.getById(categoryId)

    // Проверяем, используется ли категория в постах
    const [postsUsingCategory] = await pool.execute(
      'SELECT COUNT(*) as count FROM posts WHERE JSON_CONTAINS(category_ids, CAST(? AS JSON))',
      [categoryId]
    )

    if (postsUsingCategory[0].count > 0) {
      if (!force) {
        throw {
          status: 400,
          message: `Cannot delete category. It is used in ${postsUsingCategory[0].count} posts. Use force=true to delete anyway.`
        }
      }

      // Принудительное удаление: убираем категорию из всех постов
      const [postsWithCategory] = await pool.execute(
        'SELECT id, category_ids FROM posts WHERE JSON_CONTAINS(category_ids, CAST(? AS JSON))',
        [categoryId]
      )

      for (const post of postsWithCategory) {
        let categoryIds = Array.isArray(post.category_ids)
          ? post.category_ids
          : JSON.parse(post.category_ids)
        categoryIds = categoryIds.filter(id => id !== parseInt(categoryId))

        // Если категорий не осталось, оставляем пустой массив
        await pool.execute('UPDATE posts SET category_ids = ? WHERE id = ?', [
          JSON.stringify(categoryIds),
          post.id
        ])
      }
    }

    await pool.execute('DELETE FROM categories WHERE id = ?', [categoryId])

    return {
      message: 'Category deleted successfully',
      deletedCategory: category,
      updatedPosts: postsUsingCategory[0].count
    }
  }

  // получить все посты категории с пагинацией
  async getPosts(categoryId, page = 1, limit = 10) {
    // Проверяем, что категория существует
    await this.getById(categoryId)

    // Используем SQLShielding для безопасной пагинации
    const pageNum = Math.max(Number(page) || 1, 1)
    const limitNum = SQLShielding.limit(limit)
    const offset = SQLShielding.offset((pageNum - 1) * limitNum)
    const safeLimit = Number(limitNum)
    const safeOffset = Number(offset)

    const [rows] = await pool.execute(
      `SELECT p.id, p.title, p.content, p.author_id, p.publish_date, p.status, p.category_ids,
              u.login as author_login, u.full_name as author_name,
              (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND type = 'LIKE') as likes_count,
              (SELECT COUNT(*) FROM likes WHERE post_id = p.id AND type = 'DISLIKE') as dislikes_count,
              (SELECT COUNT(*) FROM comments WHERE post_id = p.id AND parent_comment_id IS NULL) as comments_count
       FROM posts p
       LEFT JOIN users u ON p.author_id = u.id
       WHERE p.status = 'ACTIVE' AND JSON_CONTAINS(p.category_ids, CAST(? AS JSON))
       ORDER BY p.publish_date DESC
       LIMIT ${safeLimit} OFFSET ${safeOffset}`,
      [categoryId]
    )

    const [totalRows] = await pool.execute(
      "SELECT COUNT(*) as total FROM posts WHERE status = 'ACTIVE' AND JSON_CONTAINS(category_ids, CAST(? AS JSON))",
      [categoryId]
    )

    return {
      posts: rows,
      pagination: {
        page: pageNum,
        limit: safeLimit,
        total: totalRows[0].total,
        totalPages: Math.ceil(totalRows[0].total / safeLimit)
      }
    }
  }
}

export default new CategoriesService()
