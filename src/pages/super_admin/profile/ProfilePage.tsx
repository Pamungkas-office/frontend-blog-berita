import { useState, useRef } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod/v4'
import Swal from 'sweetalert2'
import { AxiosError } from 'axios'
import { useAuth } from '../../../context/AuthContext'
import { superAdminProfileService } from '../../../services/super_admin/profile'
import { Button } from '../../../components/ui/Button'
import { Input } from '../../../components/ui/Input'
import { Card } from '../../../components/ui/Card'
import { Camera, X } from 'lucide-react'

const profileSchema = z.object({
  name: z.string().min(3, 'Nama minimal 3 karakter'),
  email: z.string().email('Email tidak valid'),
})

type ProfileForm = z.infer<typeof profileSchema>

export function SuperAdminProfilePage() {
  const { user, updateUser } = useAuth()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [apiError, setApiError] = useState('')
  const [success, setSuccess] = useState('')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    values: { name: user?.name ?? '', email: user?.email ?? '' },
  })

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
    if (!allowedTypes.includes(file.type)) {
      setApiError('Tipe file tidak didukung. Gunakan JPEG, PNG, WebP, atau GIF')
      return
    }

    if (file.size > 10 * 1024 * 1024) {
      setApiError('Ukuran file maksimal 10MB')
      return
    }

    setSelectedFile(file)
    setPreview(URL.createObjectURL(file))
    setApiError('')
  }

  const handleRemoveImage = async () => {
    const result = await Swal.fire({
      title: 'Hapus Foto Profil?',
      text: 'Foto profil akan dihapus dan diganti dengan avatar default',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Ya, Hapus',
      cancelButtonText: 'Batal',
      confirmButtonColor: '#d33',
    })

    if (!result.isConfirmed) return

    try {
      const fd = new FormData()
      fd.append('remove_image', 'true')
      const updatedUser = await superAdminProfileService.updateProfile(fd)
      updateUser(updatedUser)
      setSelectedFile(null)
      setPreview(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      Swal.fire({
        title: 'Berhasil',
        text: 'Foto profil berhasil dihapus',
        icon: 'success',
        timer: 1500,
        showConfirmButton: false,
      })
    } catch {
      Swal.fire({
        title: 'Gagal',
        text: 'Gagal menghapus foto profil',
        icon: 'error',
      })
    }
  }

  const onSubmit = async (formData: ProfileForm) => {
    setApiError('')
    setSuccess('')
    try {
      const fd = new FormData()
      fd.append('name', formData.name)
      fd.append('email', formData.email)
      if (selectedFile) {
        fd.append('profile_image', selectedFile)
      }

      const updatedUser = await superAdminProfileService.updateProfile(fd)
      updateUser(updatedUser)
      setSuccess('Profil berhasil diperbarui')
      setSelectedFile(null)
      setPreview(null)
    } catch (err: unknown) {
      let message = 'Terjadi kesalahan'
      if (err instanceof AxiosError) {
        message = err.response?.data?.message || message
      } else if (err instanceof Error) {
        message = err.message
      }
      setApiError(message)
    }
  }

  const avatarSrc = preview || user?.profile_image_url
  const showInitial = !avatarSrc
  const initial = user?.name?.charAt(0).toUpperCase() ?? 'S'

  return (
    <div className="max-w-2xl mx-auto">
      <div className="flex items-center gap-4 mb-8">
        <div className="relative shrink-0">
          {showInitial ? (
            <div className="w-14 h-14 rounded-xl bg-navy-100 flex items-center justify-center text-xl font-bold text-navy-700">
              {initial}
            </div>
          ) : (
            <img
              src={avatarSrc!}
              alt={user?.name}
              className="w-14 h-14 rounded-full object-cover border border-gray-200"
            />
          )}
        </div>
        <div>
          <h1 className="text-2xl font-bold text-navy-700">Profil Super Admin</h1>
          <p className="text-sm text-gray-500">{user?.email}</p>
        </div>
      </div>

      <div className="space-y-6">
        <Card className="p-5 lg:p-6">
          <h2 className="text-sm font-semibold text-navy-700 uppercase tracking-wider mb-4">Edit Profil</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {apiError && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg px-4 py-3">
                {apiError}
              </div>
            )}
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 text-sm rounded-lg px-4 py-3">
                {success}
              </div>
            )}

            {/* Profile Image Upload */}
            <div className="flex items-center gap-6">
              <div className="relative shrink-0">
                {showInitial ? (
                  <div className="w-20 h-20 rounded-full bg-navy-100 flex items-center justify-center text-3xl font-bold text-navy-700">
                    {initial}
                  </div>
                ) : (
                  <img
                    src={avatarSrc!}
                    alt={user?.name}
                    className="w-20 h-20 rounded-full object-cover border border-gray-200"
                  />
                )}
              </div>
              <div className="space-y-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <Camera className="w-4 h-4 mr-1.5" />
                  Pilih Foto
                </Button>
                {!preview && user?.profile_image_url && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={handleRemoveImage}
                    className="text-red-600 hover:text-red-700"
                  >
                    <X className="w-4 h-4 mr-1" />
                    Hapus Foto
                  </Button>
                )}
                <p className="text-xs text-gray-400">JPEG, PNG, WebP, GIF. Maks 10MB.</p>
              </div>
            </div>

            <Input
              label="Nama"
              error={errors.name?.message}
              {...register('name')}
            />

            <Input
              label="Email"
              type="email"
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="flex gap-3 pt-2">
              <Button type="submit" loading={isSubmitting}>
                Simpan Perubahan
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}
