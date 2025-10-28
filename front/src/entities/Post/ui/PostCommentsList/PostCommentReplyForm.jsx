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
    Send,
    X
} from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'

export const PostCommentReplyForm = ({ postId, parentCommentId, onCancel, onSuccess }) => {
  const { user } = useAuth()
  const { createCommentAsync, isCreatingComment } = useCreatePostComment()
  const mdxEditorRef = useRef(null)
  const [content, setContent] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!content.trim()) {
      toast.error('Please enter reply text')
      return
    }

    try {
      await createCommentAsync({
        postId,
        content: content,
        parent_comment_id: parentCommentId
      })
      toast.success('Reply added!')
      setContent('')
      if (mdxEditorRef.current) {
        mdxEditorRef.current.setMarkdown('')
      }
      onSuccess?.()
    } catch (error) {
      toast.error(error.message || 'Error adding reply')
    }
  }

  const getInitials = () => {
    if (user?.full_name) {
      return user.full_name.split(' ').map(n => n[0]).join('').toUpperCase()
    }
    return user?.login?.[0]?.toUpperCase() || 'U'
  }

  return (
    <Card className="border-l-4 border-l-primary/20">
      <CardContent className="p-3">
        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex gap-2">
            <Avatar className="h-8 w-8 flex-shrink-0">
              <AvatarImage
                src={getUserAvatarUrl(user)}
                alt={user?.full_name || user?.login}
              />
              <AvatarFallback className="text-xs font-semibold">
                {getInitials()}
              </AvatarFallback>
            </Avatar>

            <div className="flex-1 min-w-0">
              <div className="border rounded-md overflow-hidden">
                <MDXEditor
                  ref={mdxEditorRef}
                  markdown={content || ''}
                  onChange={(value) => setContent(value || '')}
                  placeholder="Write a reply..."
                  contentEditableClassName="prose prose-sm dark:prose-invert max-w-none min-h-[60px] p-2 focus:outline-none"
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

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onCancel}
              disabled={isCreatingComment}
            >
              <X className="h-3 w-3 mr-1" />
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isCreatingComment || !content.trim()}
              size="sm"
            >
              {isCreatingComment ? (
                <>
                  <Loader2 className="h-3 w-3 mr-1 animate-spin" />
                  Sending...
                </>
              ) : (
                <>
                  <Send className="h-3 w-3 mr-1" />
                  Reply
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
