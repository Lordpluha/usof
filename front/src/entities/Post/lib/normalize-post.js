/**
 * Декодирует HTML entities в строке
 */
const decodeHtmlEntities = (text) => {
  if (typeof text !== 'string') return text

  const textarea = document.createElement('textarea')
  textarea.innerHTML = text
  return textarea.value
}

/**
 * Нормализует данные поста, полученные с бэкенда
 * Парсит JSON поля (content, category_ids)
 */
export const normalizePost = (post) => {
  if (!post) return null

  const normalized = { ...post }

  // Обрабатываем content
  if (typeof post.content === 'string') {
    // Сначала пробуем распарсить JSON
    try {
      const parsed = JSON.parse(post.content)
      if (typeof parsed === 'string') {
        // Распарсили JSON, внутри строка - декодируем
        normalized.content = decodeHtmlEntities(parsed)
      } else if (parsed && typeof parsed === 'object') {
        // Распарсили JSON, внутри объект
        normalized.content = decodeHtmlEntities(parsed.text || JSON.stringify(parsed))
      } else {
        normalized.content = decodeHtmlEntities(String(parsed))
      }
    } catch {
      // Не JSON - просто строка, декодируем HTML entities
      normalized.content = decodeHtmlEntities(post.content)
    }
  } else {
    normalized.content = post.content
  }

  // Обрабатываем category_ids
  if (post.category_ids) {
    if (typeof post.category_ids === 'string') {
      try {
        normalized.categories = JSON.parse(post.category_ids)
      } catch {
        normalized.categories = []
      }
    } else if (Array.isArray(post.category_ids)) {
      // Уже массив - просто копируем
      normalized.categories = post.category_ids
    } else {
      normalized.categories = []
    }
  } else {
    normalized.categories = []
  }

  return normalized
}

/**
 * Извлекает текстовый контент из различных форматов
 */
export const extractTextContent = (content) => {
  // Если уже строка - возвращаем как есть
  if (typeof content === 'string') {
    return content
  }

  // Если null или undefined - возвращаем пустую строку
  if (!content) {
    return ''
  }

  // Если объект с полем text
  if (content?.text && typeof content.text === 'string') {
    return content.text
  }

  // Если объект с type === 'text'
  if (content?.type === 'text' && content?.text && typeof content.text === 'string') {
    return content.text
  }

  // В крайнем случае возвращаем строку по умолчанию
  return ''
}

/**
 * Нормализует контент (работает и для постов, и для комментариев)
 */
export const normalizeContent = (content) => {
  if (!content && content !== 0) return ''

  // Если число - конвертируем в строку
  if (typeof content === 'number') {
    return String(content)
  }

  // Если уже строка - декодируем и возвращаем
  if (typeof content === 'string') {
    try {
      const parsed = JSON.parse(content)
      if (typeof parsed === 'string') {
        return decodeHtmlEntities(parsed)
      } else if (parsed && typeof parsed === 'object') {
        return decodeHtmlEntities(parsed.text || JSON.stringify(parsed))
      }
      return decodeHtmlEntities(String(parsed))
    } catch {
      return decodeHtmlEntities(content)
    }
  }

  // Если объект - извлекаем текст
  return extractTextContent(content)
}

