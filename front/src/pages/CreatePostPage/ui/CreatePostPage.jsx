
import { ROUTES } from '@app/routes'
import { CreatePostPageForm } from '@features/CreatePost'
import { Alert, AlertDescription, Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@shared/ui'
import { ArrowLeft, Info, Sparkles } from 'lucide-react'
import { useNavigate } from 'react-router'

export const CreatePostPage = () => {
  const navigate = useNavigate()

  const handleSuccess = () => {
    navigate(ROUTES.POSTS.INDEX)
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-5xl">
      <div className="space-y-6">
        {/* Header with back button */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => navigate(-1)}
            className="shrink-0"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold flex items-center gap-2">
              <Sparkles className="h-7 w-7 text-primary" />
              Create New Post
            </h1>
            <p className="text-muted-foreground mt-1">
              Share your knowledge and ideas with the community
            </p>
          </div>
        </div>

        {/* Info Alert */}
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            Use the Markdown editor below to format your post. You can add headings, lists, links,
            code blocks, and more. Preview your content as you write!
          </AlertDescription>
        </Alert>

        {/* Create post form */}
        <Card>
          <CardHeader>
            <CardTitle>Post Details</CardTitle>
            <CardDescription>
              Fill in the information below to create your post. All fields marked with * are required.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <CreatePostPageForm onSuccess={handleSuccess} />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
