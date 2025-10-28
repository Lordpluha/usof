export { BaseApi } from './base'
import { BaseApi } from './base'

export const apiClient = new BaseApi(
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api'
)