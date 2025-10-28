import {
    headingsPlugin,
    linkPlugin,
    listsPlugin,
    markdownShortcutPlugin,
    MDXEditor,
    quotePlugin,
    thematicBreakPlugin
} from '@mdxeditor/editor'
import '@mdxeditor/editor/style.css'

export const MarkdownViewer = ({ markdown = '', className = '' }) => {
  // Ensure markdown is always a string
  let safeMarkdown = markdown ?? ''

  // Additional type checking
  if (typeof safeMarkdown !== 'string') {
    safeMarkdown = String(safeMarkdown)
  }

  return (
    <div className={`markdown-viewer ${className}`}>
      <MDXEditor
        markdown={safeMarkdown}
        readOnly
        contentEditableClassName="prose prose-sm dark:prose-invert max-w-none p-0 focus:outline-none"
        plugins={[
          headingsPlugin({
            allowedHeadingLevels: [1, 2, 3, 4, 5, 6]
          }),
          listsPlugin(),
          quotePlugin(),
          thematicBreakPlugin(),
          linkPlugin(),
          markdownShortcutPlugin()
        ]}
      />
    </div>
  )
}

MarkdownViewer.displayName = 'MarkdownViewer'
