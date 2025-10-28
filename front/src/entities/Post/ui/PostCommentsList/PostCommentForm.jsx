import { useCreatePostComment } from '@entities/Post'
import { useAuth } from '@features/Auth'
import {
    BlockTypeSelect,
    BoldItalicUnderlineToggles,
    CreateLink,
    headingsPlugin,
    linkDialogPlugin,
    linkPlugin,
    listsPlugin,
    ListsToggle,
    MDXEditor,
    quotePlugin,
    toolbarPlugin,
    UndoRedo
} from '@mdxeditor/editor'
import '@mdxeditor/editor/style.css'
import { getUserAvatarUrl } from '@shared/lib'
import { Avatar, AvatarFallback, AvatarImage, Button, Card, CardContent } from '@shared/ui'
import {
    Loader2,
    Send
} from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'

export const PostCommentForm = ({ postId, onSuccess }) => {
  const { user } = useAuth()
  const { createCommentAsync, isCreatingComment } = useCreatePostComment()
  const mdxEditorRef = useRef(null)
  const [content, setContent] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!content.trim()) {
      toast.error('Please enter comment text')
      return
    }

    try {
      await createCommentAsync({
        postId,
        content: content
      })
      toast.success('Comment добавлен!')
      setContent('')
      if (mdxEditorRef.current) {
        mdxEditorRef.current.setMarkdown('')
      }
      onSuccess?.()
    } catch (error) {
      toast.error(error.message || 'Error adding comment')
    }
  }

  const getInitials = () => {
    if (user?.full_name) {
      return user.full_name.split(' ').map(n => n[0]).join('').toUpperCase()
    }
    return user?.login?.[0]?.toUpperCase() || 'U'
  }

  return (
    <Card>
      <CardContent className="p-4">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="flex gap-3">
            <Avatar className="h-10 w-10 flex-shrink-0">
              <AvatarImage
                src={getUserAvatarUrl(user)}
                alt={user?.full_name || user?.login}
              />
              <AvatarFallback className="text-sm font-semibold">
                {getInitials()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <div className="border rounded-md overflow-hidden">
                <MDXEditor
                  ref={mdxEditorRef}
                  markdown={content || ''}
                  onChange={(value) => setContent(value || '')}
                  placeholder="Write a comment..."
                  contentEditableClassName="prose prose-sm dark:prose-invert max-w-none min-h-[80px] p-3 focus:outline-none"
                  plugins={[
                    headingsPlugin(),
                    listsPlugin(),
                    linkPlugin(),
                    linkDialogPlugin(),
                    quotePlugin(),
                    toolbarPlugin({
                      toolbarContents: () => (
                        <>
                          <UndoRedo />
                          <BoldItalicUnderlineToggles />
                          <BlockTypeSelect />
                          <ListsToggle />
                          <CreateLink />
                        </>
                      )
                    })
                  ]}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={isCreatingComment || !content.trim()}
              size="sm"
            >
              {isCreatingComment ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-4 w-4 mr-2" />
                  Send
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}