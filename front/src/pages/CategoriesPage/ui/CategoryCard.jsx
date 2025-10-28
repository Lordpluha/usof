import { Button, Card, CardContent, CardDescription, CardHeader, CardTitle } from "@shared/ui"
import { Badge, FileText } from "lucide-react"
import { useNavigate } from "react-router"

export const CategoryCard = ({ category, onSelect, isSelected }) => {
  const navigate = useNavigate()

  const handlePostsClick = () => {
    onSelect(category.id)
  }

  return (
    <Card
      className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
        isSelected ? 'ring-2 ring-primary' : ''
      }`}
      onClick={handlePostsClick}
    >
      <CardHeader>
        <CardTitle className="text-lg">{category.title}</CardTitle>
        {category.description && (
          <CardDescription>{category.description}</CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          {/* <Badge variant="secondary" className="text-xs">
            <FileText className="h-3 w-3 mr-1" />
            {category.posts_count || 0} posts
          </Badge> */}
          <Button
            variant="ghost"
            size="sm"
            onClick={(e) => {
              e.stopPropagation()
              navigate(`/posts?category=${category.id}`)
            }}
          >
            View All
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}