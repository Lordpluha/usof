import { useUserAvatar } from '@entities/User'
import { useAuth } from '@features/Auth'
import { getAvatarUrl } from '@shared/lib'
import { Avatar, AvatarFallback, AvatarImage, Button, Card, CardContent, CardDescription, CardHeader, CardTitle, Progress } from '@shared/ui'
import { AlertCircle, Camera, Trash2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'

/**
 * Компонент для загрузки и управления аватаром
 */
export const AvatarUpload = ({ currentAvatarUrl, onAvatarUpdate }) => {
  const { user } = useAuth()
  const fileInputRef = useRef(null)
  const [preview, setPreview] = useState(null)
  const [isDragging, setIsDragging] = useState(false)

  const { avatarError, isPending, uploadAvatar, removeAvatar } = useUserAvatar()

  const validateFile = (file) => {
    const maxSize = 5 * 1024 * 1024 // 5MB
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']

    if (!allowedTypes.includes(file.type)) {
      toast.error('Only JPG, PNG, WEBP image formats are supported')
      return false
    }

    if (file.size > maxSize) {
      toast.error('File size must not exceed 5MB')
      return false
    }

    return true
  }

  const handleFileSelect = (file) => {
    if (!validateFile(file)) return

    // Создаем превью
    const reader = new FileReader()
    reader.onload = (e) => {
      setPreview(e.target.result)
    }
    reader.readAsDataURL(file)
  }

  const handleFileChange = (e) => {
    const file = e.target.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)

    const file = e.dataTransfer.files?.[0]
    if (file) {
      handleFileSelect(file)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = (e) => {
    e.preventDefault()
    setIsDragging(false)
  }

  const handleUpload = async () => {
    const file = fileInputRef.current?.files?.[0]
    if (!file) return

    try {
      const result = await uploadAvatar(file)

      toast.success('Avatar uploaded successfully!')
      setPreview(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      onAvatarUpdate?.(result.avatar)
    } catch (error) {
      console.error('Error uploading avatar:', error)
      toast.error(error.message || 'Error uploading avatar')
    }
  }

  const handleRemove = async () => {
    try {
      await removeAvatar()
      toast.success('Avatar deleted successfully')
      setPreview(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      onAvatarUpdate?.(null)
    } catch (error) {
      toast.error(error.message || 'Error deleting avatar')
    }
  }

  const cancelPreview = () => {
    setPreview(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const getInitials = () => {
    if (user?.full_name) {
      return user.full_name.split(' ').map(n => n[0]).join('').toUpperCase()
    }
    return user?.login?.[0]?.toUpperCase() || 'U'
  }

  const isLoading = isPending

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Camera className="h-5 w-5" />
          Profile Avatar
        </CardTitle>
        <CardDescription>
          Upload an image for your profile (JPG, PNG, WEBP, up to 5MB)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="flex items-center gap-4">
          <Avatar className="h-20 w-20">
            <AvatarImage
              src={preview || getAvatarUrl(currentAvatarUrl)}
            />
            <AvatarFallback className="text-lg">
              {getInitials()}
            </AvatarFallback>
          </Avatar>

          <div className="flex-1">
            <p className="font-medium">Current avatar</p>
            <p className="text-sm text-muted-foreground">
              {currentAvatarUrl ? 'Image uploaded' : 'Default avatar in use'}
            </p>
          </div>

          {currentAvatarUrl && !preview && (
            <Button
              variant="outline"
              size="sm"
              onClick={handleRemove}
              disabled={isLoading}
              className="text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4 mr-1" />
              Delete
            </Button>
          )}
        </div>

        {/* Зона загрузки */}
        <div
          className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
            isDragging
              ? 'border-primary bg-primary/5'
              : 'border-muted-foreground/25 hover:border-muted-foreground/50'
          }`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
          <p className="text-sm font-medium mb-1">
            Drag & drop your image here, or
            <Button
              variant="link"
              className="p-0 h-auto font-medium"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
            >
              Select file
            </Button>
          </p>
          <p className="text-xs text-muted-foreground">
            Supports JPG, PNG, WEBP до 5MB
          </p>
        </div>

        {/* Скрытый input для файлов */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/jpg,image/png,image/webp"
          onChange={handleFileChange}
          className="hidden"
          disabled={isLoading}
        />

        {/* Превью и кнопки действий */}
        {preview && (
          <div className="space-y-4">
            <div className="p-4 bg-muted rounded-lg">
              <p className="text-sm font-medium mb-2">Preview:</p>
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16">
                  <AvatarImage src={preview} />
                  <AvatarFallback>{getInitials()}</AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <p className="text-sm">New avatar ready for upload</p>
                </div>
              </div>
            </div>

            <div className="flex gap-2">
              <Button
                onClick={handleUpload}
                disabled={isLoading}
                className="flex-1"
              >
                {isPending ? 'Loading...' : 'Upload Avatar'}
              </Button>
              <Button
                variant="outline"
                onClick={cancelPreview}
                disabled={isLoading}
              >
                Cancel
              </Button>
            </div>
          </div>
        )}

        {/* Прогресс загрузки */}
        {isPending && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Upload className="h-4 w-4 animate-pulse" />
              <span className="text-sm">Uploading avatar...</span>
            </div>
            <Progress value={undefined} className="w-full" />
          </div>
        )}

        {/* Ошибки */}
        {(avatarError) && (
          <div className="flex items-start gap-2 p-3 bg-red-50 border border-red-200 rounded-lg">
            <AlertCircle className="h-4 w-4 text-red-600 mt-0.5" />
            <div className="text-sm text-red-700">
              {avatarError.message}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}