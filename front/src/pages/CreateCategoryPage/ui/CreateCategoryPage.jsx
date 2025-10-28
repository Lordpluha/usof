import { ROUTES } from '@app/routes'
import { useAuth } from '@features/Auth'
import { Alert, AlertDescription, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@shared/ui'
import { ShieldAlert } from 'lucide-react'
import { useNavigate } from 'react-router'
import { CreateCategoryForm } from './CreateCategoryForm'

export const CreateCategoryPage = () => {
  const navigate = useNavigate()
  const { user } = useAuth()

  const handleSuccess = () => {
    navigate(ROUTES.CATEGORIES.INDEX)
  }

  return (
    <div className="container max-w-4xl mx-auto py-8 px-4">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Create New Category</h1>
        <p className="text-muted-foreground mt-2">
          Add a new category to organize posts and content
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Category Details</CardTitle>
          <CardDescription>
            Fill in the information below to create a new category
          </CardDescription>
        </CardHeader>
        <CardContent>
          <CreateCategoryForm onSuccess={handleSuccess} />
        </CardContent>
      </Card>
    </div>
  )
}
