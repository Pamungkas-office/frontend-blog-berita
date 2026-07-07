export interface User {
  id: string
  name: string
  email: string
  role: 'super_admin' | 'admin' | 'user'
  profile_image_url?: string | null
  createdAt?: string
  updatedAt?: string
  is_approver?: boolean
}
