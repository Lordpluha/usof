import { useUpdateComment } from '@entities/Comment'
import { normalizeContent } from '@entities/Post'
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
import { Button } from '@shared/ui'
import { Check, Loader2, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { toast } from 'sonner'

export const PostCommentEditForm = ({ comment, onCancel, onSuccess }) => {
  const { mutateAsync: updateComment, isPending } = useUpdateComment()
  const mdxEditorRef = useRef(null)

  // Нормализуем контент комментария
  const normalizedContent = normalizeContent(comment.content)
  const [content, setContent] = useState(normalizedContent)

  const handleSubmit = async (e) => {
    e.preventDefault()

    const trimmedContent = typeof content === 'string' ? content.trim() : String(content || '').trim()

    if (!trimmedContent) {
      toast.error('Comment cannot be empty')
      return
    }

    try {
      await updateComment({
        commentId: comment.id,
        content: content
      })
      toast.success('Comment updated!')
      onSuccess?.()
    } catch (error) {
      toast.error(error.message || 'Error updating comment')
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div className="border rounded-md overflow-hidden">
        <MDXEditor
          ref={mdxEditorRef}
          markdown={content || ''}
          onChange={(value) => setContent(value || '')}
          placeholder="Edit your comment..."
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

      <div className="flex gap-2 justify-end">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onCancel}
          disabled={isPending}
        >
          <X className="h-4 w-4 mr-1" />
          Cancel
        </Button>
        <Button
          type="submit"
          size="sm"
          disabled={isPending || !(typeof content === 'string' ? content.trim() : String(content || '').trim())}
        >
          {isPending ? (
            <>
              <Loader2 className="h-4 w-4 mr-1 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Check className="h-4 w-4 mr-1" />
              Save
            </>
          )}
        </Button>
      </div>
    </form>
  )
}
