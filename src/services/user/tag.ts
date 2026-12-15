import api from '../../lib/axios'
import { fetchWithCache } from '../../lib/queryCache'
import type { ApiResponse, Tag } from '../../types'

const TAG_TTL_MS = 5 * 60_000

export const tagService = {
  async getAll() {
    return fetchWithCache(
      'tags:all',
      async () => {
        const { data } = await api.get<ApiResponse<Tag[]>>('/tags')
        return data.data
      },
      TAG_TTL_MS,
    )
  },
}
