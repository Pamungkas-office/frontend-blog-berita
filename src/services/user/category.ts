import api from '../../lib/axios'
import { fetchWithCache } from '../../lib/queryCache'
import type { ApiResponse, Category } from '../../types'

const CATEGORY_TTL_MS = 5 * 60_000

export const categoryService = {
  async getAll() {
    return fetchWithCache(
      'categories:all',
      async () => {
        const { data } = await api.get<ApiResponse<Category[]>>('/categories')
        return data.data
      },
      CATEGORY_TTL_MS,
    )
  },
}
