import api from '../../lib/axios'
import { fetchWithCache, findCachedOrInFlight } from '../../lib/queryCache'
import type { PaginatedResponse, Post } from '../../types'
import { getVisitorId } from '../../utils/visitor'

const POSTS_LIST_TTL_MS = 45_000
const POST_DETAIL_TTL_MS = 60_000

export interface PublishedPostsQuery {
  page?: number
  limit?: number
  category?: string
  tag?: string
  search?: string
}

function buildPostsListKey(params?: PublishedPostsQuery): string {
  const normalized = {
    page: params?.page ?? 1,
    limit: params?.limit ?? 12,
    category: params?.category || '',
    tag: params?.tag || '',
    search: params?.search || '',
  }
  return `posts:list:${JSON.stringify(normalized)}`
}

export const blogService = {
  async getAllPublished(params?: PublishedPostsQuery) {
    const key = buildPostsListKey(params)
    return fetchWithCache(
      key,
      async () => {
        const { data } = await api.get<PaginatedResponse<Post>>('/posts', { params })
        return data
      },
      POSTS_LIST_TTL_MS,
    )
  },

  /**
   * Reuses any already-cached or in-flight unfiltered page-1 posts request (with limit >= needed)
   * so UserSidebar never fires a duplicate /api/posts call alongside HomePage or BlogListPage.
   */
  async getRecentPublished(limit = 5): Promise<Post[]> {
    const reusable = findCachedOrInFlight<PaginatedResponse<Post>>((key) => {
      if (!key.startsWith('posts:list:')) return false
      try {
        const parsed = JSON.parse(key.slice('posts:list:'.length)) as PublishedPostsQuery
        return (
          (parsed.page ?? 1) === 1 &&
          (parsed.limit ?? 12) >= limit &&
          !parsed.category &&
          !parsed.tag &&
          !parsed.search
        )
      } catch {
        return false
      }
    })

    if (reusable) {
      const res = await reusable
      return (res.data ?? []).slice(0, limit)
    }

    const res = await this.getAllPublished({ page: 1, limit })
    return (res.data ?? []).slice(0, limit)
  },

  async getBySlug(slug: string) {
    return fetchWithCache(
      `posts:slug:${slug}`,
      async () => {
        const { data } = await api.get<{ success: boolean; message: string; data: Post }>(
          `/posts/${slug}`,
        )
        return data.data
      },
      POST_DETAIL_TTL_MS,
    )
  },

  async recordView(slug: string, postId?: number) {
    const visitorId = getVisitorId()
    await api.post(
      `/posts/${slug}/view`,
      postId ? { postId } : {},
      {
        headers: { 'X-Visitor-Id': visitorId },
      },
    )
  },
}
