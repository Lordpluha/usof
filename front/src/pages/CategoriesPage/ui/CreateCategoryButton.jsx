import { ROUTES } from '@app/routes'
import { Button } from '@shared/ui'
import { Plus } from 'lucide-react'
import { useNavigate } from 'react-router'

export const CreateCategoryButton = () => {
  const navigate = useNavigate()

  return (
    <Button
      onClick={() => navigate(ROUTES.CATEGORIES.NEW)}
      className="w-full"
    >
      <Plus className="h-4 w-4 mr-2" />
      Create New Category
    </Button>
  )
}
