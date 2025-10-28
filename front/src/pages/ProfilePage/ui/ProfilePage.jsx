import { useUpdateProfile, useUser, useUserAvatar, useUserStats } from '@entities/User'
import { useAuth } from '@features/Auth'
import { getAvatarUrl } from '@shared/lib'
import { Avatar, AvatarFallback, AvatarImage, Badge, Button, Card, CardContent, Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, Input, Label, Skeleton, Tabs, TabsContent, TabsList, TabsTrigger, Textarea } from '@shared/ui'
import {
  BookOpen,
  CalendarDays,
  Camera,
  Edit3,
  Heart,
  Loader2,
  Mail,
  MessageSquare,
  Trophy,
  Upload,
  User
} from 'lucide-react'
import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { ProfileSettings } from './ProfileSettings'
import { UserComments, UserLikedPosts, UserPosts } from './UserActivity'

export const ProfilePage = () => {
  const { user: currentUser, isLoading: isLoadingAuth } = useAuth()
  const { user: profileUser, isLoadingUser } = useUser(currentUser?.id)
  const { data: userStats } = useUserStats(currentUser?.id)
  const updateProfileMutation = useUpdateProfile()
  const {avatarError, isPending, uploadAvatar} = useUserAvatar()
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isAvatarDialogOpen, setIsAvatarDialogOpen] = useState(false)
  const fileInputRef = useRef(null)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors }
  } = useForm()

  // Обработчик сохранения профиля
  const onSubmitProfile = async (data) => {
    try {
      await updateProfileMutation.mutateAsync(data)
      toast.success('Profile успешно обновлен')
      setIsEditDialogOpen(false)
    } catch (error) {
      toast.error(error.message || 'Ошибка при обновлении профиля')
    }
  }

  // Обработчик загрузки аватара
  const handleAvatarUpload = async (file) => {
    if (!file) return

    try {
      await uploadAvatar(file)
      toast.success('Avatar successfully updated!')
      setIsAvatarDialogOpen(false)
    } catch (error) {
      console.error('Error uploading avatar:', error)
      toast.error(error.message || 'Error uploading avatar')
    }
  }

  if (isLoadingAuth || isLoadingUser) {
    return <ProfileSkeleton />
  }

  if (!currentUser) {
    return (
      <div className="container mx-auto p-6 max-w-4xl">
        <Card>
          <CardContent className="p-6 text-center">
            <User className="h-16 w-16 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-semibold mb-2">Sign in to your account</h2>
            <p className="text-muted-foreground">
              Please sign in to view your profile
            </p>
          </CardContent>
        </Card>
      </div>
    )
  }

  const user = profileUser || currentUser
  const stats = userStats || {
    posts_count: 0,
    comments_count: 0,
    likes_received: 0,
    rating: user?.rating || 0
  }

  const getInitials = () => {
    if (user.full_name) {
      return user.full_name.split(' ').map(n => n[0]).join('').toUpperCase()
    }
    return user.login?.[0]?.toUpperCase() || 'U'
  }

  const formatDate = (dateString) => {
    if (!dateString) return 'Not specified'
    const date = new Date(dateString)
    return date.toLocaleDateString('en-EN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getRoleColor = (role) => {
    switch (role) {
      case 'admin':
        return 'destructive'
      case 'user':
        return 'secondary'
      default:
        return 'outline'
    }
  }

  const getRoleText = (role) => {
    switch (role) {
      case 'admin':
        return 'Administrator'
      case 'moderator':
        return 'Moderator'
      default:
        return 'User'
    }
  }

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <div className="grid gap-6">
        {/* Profile Header */}
        <Card>
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-6">
              {/* Avatar Section */}
              <div className="relative mx-auto md:mx-0">
                <Avatar className="h-24 w-24">
                  <AvatarImage
                    src={getAvatarUrl(user.avatar)}
                    alt={user.full_name || user.login}
                  />
                  <AvatarFallback className="text-xl font-semibold">
                    {getInitials()}
                  </AvatarFallback>
                </Avatar>
                <Button
                  size="sm"
                  variant="outline"
                  className="absolute -bottom-2 -right-2 h-8 w-8 rounded-full p-0"
                  onClick={() => setIsAvatarDialogOpen(true)}
                  disabled={isPending}
                >
                  {isPending ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Camera className="h-4 w-4" />
                  )}
                </Button>
              </div>

              {/* User Info */}
              <div className="flex-1">
                <div className="text-center md:text-left">
                  <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-4">
                    <div>
                      <h1 className="text-3xl font-bold mb-2">
                        {user.full_name || user.login}
                      </h1>
                      <div className="flex items-center gap-2 justify-center md:justify-start mb-2">
                        <span className="text-muted-foreground">@{user.login}</span>
                        <Badge variant={getRoleColor(user.role)}>
                          {getRoleText(user.role)}
                        </Badge>
                      </div>
                    </div>
                    <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                      <DialogTrigger asChild>
                        <Button variant="outline" className="mt-4 md:mt-0">
                          <Edit3 className="h-4 w-4 mr-2" />
                          Edit
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="sm:max-w-[425px]">
                        <DialogHeader>
                          <DialogTitle>Edit profile</DialogTitle>
                          <DialogDescription>
                            Update your profile information
                          </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit(onSubmitProfile)} className="grid gap-4 py-4">
                          <div className="grid gap-2">
                            <Label htmlFor="full_name">Full name</Label>
                            <Input
                              id="full_name"
                              {...register('full_name')}
                              defaultValue={user.full_name}
                              placeholder="Enter your full name"
                            />
                            {errors.full_name && (
                              <p className="text-sm text-destructive">{errors.full_name.message}</p>
                            )}
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="email">Email</Label>
                            <Input
                              id="email"
                              type="email"
                              {...register('email')}
                              defaultValue={user.email}
                              placeholder="Введите email"
                            />
                            {errors.email && (
                              <p className="text-sm text-destructive">{errors.email.message}</p>
                            )}
                          </div>
                          <div className="grid gap-2">
                            <Label htmlFor="description">Description</Label>
                            <Textarea
                              id="description"
                              {...register('description')}
                              defaultValue={user.description || ''}
                              placeholder="Tell us about yourself..."
                              rows={3}
                            />
                            {errors.description && (
                              <p className="text-sm text-destructive">{errors.description.message}</p>
                            )}
                          </div>
                          <div className="flex justify-end gap-2">
                            <Button
                              type="button"
                              variant="outline"
                              onClick={() => {
                                setIsEditDialogOpen(false)
                                reset()
                              }}
                            >
                              Cancel
                            </Button>
                            <Button
                              type="submit"
                              disabled={updateProfileMutation.isPending}
                            >
                              {updateProfileMutation.isPending ? (
                                <>
                                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                  Saving...
                                </>
                              ) : (
                                'Save'
                              )}
                            </Button>
                          </div>
                        </form>
                      </DialogContent>
                    </Dialog>
                  </div>

                  {user.description && (
                    <p className="text-muted-foreground mb-4 max-w-2xl">
                      {user.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground justify-center md:justify-start">
                    {user.email && (
                      <div className="flex items-center gap-1">
                        <Mail className="h-4 w-4" />
                        <span>{user.email}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-1">
                      <CalendarDays className="h-4 w-4" />
                      <span>Sign Up: {formatDate(user.created_at)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                  <BookOpen className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.posts_count}</p>
                  <p className="text-sm text-muted-foreground">Posts</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                  <MessageSquare className="h-5 w-5 text-green-600 dark:text-green-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.comments_count}</p>
                  <p className="text-sm text-muted-foreground">Comments</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-100 dark:bg-red-900 rounded-lg">
                  <Heart className="h-5 w-5 text-red-600 dark:text-red-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{stats.likes_received}</p>
                  <p className="text-sm text-muted-foreground">Likes</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                  <Trophy className="h-5 w-5 text-yellow-600 dark:text-yellow-400" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{user?.rating || 0}</p>
                  <p className="text-sm text-muted-foreground">Rating</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Content Tabs */}
        <Card>
          <CardContent className="p-6">
            <Tabs defaultValue="posts" className="w-full">
              <TabsList className="grid w-full grid-cols-4">
                <TabsTrigger value="posts">Posts</TabsTrigger>
                <TabsTrigger value="comments">Comments</TabsTrigger>
                <TabsTrigger value="liked">Liked</TabsTrigger>
                <TabsTrigger value="settings">Settings</TabsTrigger>
              </TabsList>

              <TabsContent value="posts" className="mt-6">
                <UserPosts userId={user.id} />
              </TabsContent>

              <TabsContent value="comments" className="mt-6">
                <UserComments userId={user.id} />
              </TabsContent>

              <TabsContent value="liked" className="mt-6">
                <UserLikedPosts userId={user.id} />
              </TabsContent>

              <TabsContent value="settings" className="mt-6">
                <ProfileSettings />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Avatar Upload Modal */}
        <Dialog open={isAvatarDialogOpen} onOpenChange={setIsAvatarDialogOpen}>
          <DialogContent className="sm:max-w-[425px]">
            <DialogHeader>
              <DialogTitle>Upload Avatar</DialogTitle>
              <DialogDescription>
                Select avatar for your profile (JPG, PNG, WEBP, до 5MB)
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              {/* Current avatar preview */}
              <div className="flex justify-center">
                <Avatar className="h-24 w-24">
                  <AvatarImage
                    src={getAvatarUrl(user.avatar)}
                    alt={user.full_name || user.login}
                  />
                  <AvatarFallback className="text-xl font-semibold">
                    {getInitials()}
                  </AvatarFallback>
                </Avatar>
              </div>

              {/* File upload area */}
              <div className="border-2 border-dashed border-muted rounded-lg p-6 text-center">
                <Upload className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-2">
                  Drag & drop your image here, or
                </p>
                <Button
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isPending}
                >
                  Select file
                </Button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) {
                      handleAvatarUpload(file)
                    }
                  }}
                  className="hidden"
                />
                <p className="text-xs text-muted-foreground mt-2">
                  Supports JPG, PNG, WEBP up to 5MB
                </p>
              </div>

              {/* Upload progress */}
              {avatarError && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Uploading avatar...
                </div>
              )}

              {/* Error display */}
              {avatarError && (
                <div className="text-sm text-red-600">
                  {avatarError.message}
                </div>
              )}
            </div>
            <div className="flex justify-end gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setIsAvatarDialogOpen(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
