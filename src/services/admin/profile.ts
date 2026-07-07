import api from '../../lib/axios'
import type { ApiResponse, User } from '../../types'

export const adminProfileService = {
  async getProfile() {
    const { data } = await api.get<ApiResponse<User>>('/admin/profile')
    return data.data
  },

  async updateProfile(payload: FormData) {
    const { data } = await api.put<ApiResponse<User>>('/admin/profile', payload)
    return data.data
  },
}
