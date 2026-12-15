import api from '../../lib/axios'
import { invalidateCacheByPrefix } from '../../lib/queryCache'
import type { ApiResponse, Post, GenerateResult } from '../../types'

interface PaginationInfo {
  page: number
  limit: number
  total: number
  totalPages: number
}

interface PaginatedData<T> {
  data: T[]
  pagination: PaginationInfo | null
}

interface SaveGeneratedPayload {
  title: string
  news: string
  category: string[]
  tags: string[]
  meta_title?: string | null
  meta_description?: string | null
}

export const adminBlogService = {
  async getAll(params?: { page?: number; limit?: number; status?: string }) {
    const { data } = await api.get<ApiResponse<PaginatedData<Post>>>('/admin/posts', { params })
    return data
  },

  async getById(id: string) {
    const { data } = await api.get<ApiResponse<Post>>(`/admin/posts/${id}`)
    return data.data
  },

  async create(formData: FormData) {
    const { data } = await api.post<ApiResponse<Post>>('/admin/posts', formData)
    invalidateCacheByPrefix('posts:')
    return data.data
  },

  async update(id: string, formData: FormData) {
    const { data } = await api.put<ApiResponse<Post>>(`/admin/posts/${id}`, formData)
    invalidateCacheByPrefix('posts:')
    return data.data
  },

  async delete(id: string) {
    await api.delete(`/admin/posts/${id}`)
    invalidateCacheByPrefix('posts:')
  },

  async generate(url: string) {
    const { data } = await api.post<ApiResponse<GenerateResult>>('/admin/posts/generate', { url })
    return data.data
  },

  async saveGenerated(payload: SaveGeneratedPayload) {
    const { data } = await api.post<ApiResponse<Post>>('/admin/posts/save-generated', payload)
    invalidateCacheByPrefix('posts:')
    return data.data
  },

  async uploadImage(file: File): Promise<string> {
    const formData = new FormData()
    formData.append('image', file)
    const { data } = await api.post<ApiResponse<{ url: string }>>(
      '/admin/posts/upload-image',
      formData,
    )
    return data.data.url
  },
}
