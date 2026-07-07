import api from '../../lib/axios'
import type { ApiResponse, User } from '../../types'

export const superAdminProfileService = {
  async getProfile() {
    const { data } = await api.get<ApiResponse<User>>('/super-admin/profile')
    return data.data
  },

  async updateProfile(payload: FormData) {
    const { data } = await api.put<ApiResponse<User>>('/super-admin/profile', payload)
    return data.data
  },
}
