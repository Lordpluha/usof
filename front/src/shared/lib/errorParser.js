/**
 * Утилита для парсинга и форматирования ошибок API
 */

/**
 * Извлекает человекочитаемое сообщение об ошибке
 * @param {Error} error - Объект ошибки
 * @returns {string} - Отформатированное сообщение об ошибке
 */
export const getErrorMessage = (error) => {
  // Проверяем наличие валидационных ошибок
  if (error.details && error.details.errors && Array.isArray(error.details.errors)) {
    // Формируем сообщения из всех валидационных ошибок
    const errorMessages = error.details.errors
      .map(err => err.message || 'Unknown error')
      .join(', ')

    return errorMessages || 'Validation failed'
  }

  // Если есть поле details с описанием
  if (error.details && error.details.details) {
    return error.details.details
  }

  // Общая ошибка
  return error.message || 'An unexpected error occurred'
}

/**
 * Извлекает детальное сообщение об ошибке с указанием полей
 * @param {Error} error - Объект ошибки
 * @returns {string} - Детализированное сообщение об ошибке
 */
export const getDetailedErrorMessage = (error) => {
  // Проверяем наличие валидационных ошибок
  if (error.details && error.details.errors && Array.isArray(error.details.errors)) {
    const errorMessages = error.details.errors
      .map(err => `${err.field}: ${err.message}`)
      .join('\n')

    return errorMessages || 'Validation failed'
  }

  return getErrorMessage(error)
}

/**
 * Извлекает ошибки валидации в виде объекта для установки в форму
 * @param {Error} error - Объект ошибки
 * @returns {Array<{field: string, message: string}>} - Массив ошибок валидации
 */
export const getValidationErrors = (error) => {
  if (error.details && error.details.errors && Array.isArray(error.details.errors)) {
    return error.details.errors
      .filter(err => err.field)
      .map(err => ({
        field: err.field,
        message: err.message,
        code: err.code
      }))
  }

  return []
}

/**
 * Устанавливает ошибки валидации в React Hook Form
 * @param {Error} error - Объект ошибки
 * @param {Object} form - Объект формы React Hook Form
 */
export const setFormErrors = (error, form) => {
  const validationErrors = getValidationErrors(error)

  validationErrors.forEach(err => {
    if (form.setError) {
      form.setError(err.field, {
        type: 'server',
        message: err.message
      })
    }
  })
}

/**
 * Проверяет, является ли ошибка валидационной
 * @param {Error} error - Объект ошибки
 * @returns {boolean}
 */
export const isValidationError = (error) => {
  return !!(error.details && error.details.errors && Array.isArray(error.details.errors))
}

/**
 * Проверяет, является ли ошибка ошибкой авторизации
 * @param {Error} error - Объект ошибки
 * @returns {boolean}
 */
export const isAuthError = (error) => {
  return error.status === 401 || error.status === 403
}

/**
 * Проверяет, является ли ошибка ошибкой "не найдено"
 * @param {Error} error - Объект ошибки
 * @returns {boolean}
 */
export const isNotFoundError = (error) => {
  return error.status === 404
}

/**
 * Проверяет, является ли ошибка серверной ошибкой
 * @param {Error} error - Объект ошибки
 * @returns {boolean}
 */
export const isServerError = (error) => {
  return error.status >= 500
}
