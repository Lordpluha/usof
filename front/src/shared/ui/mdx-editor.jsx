import {
    BlockTypeSelect,
    BoldItalicUnderlineToggles,
    CodeToggle,
    CreateLink,
    Separator as EditorSeparator,
    headingsPlugin,
    InsertThematicBreak,
    linkDialogPlugin,
    linkPlugin,
    listsPlugin,
    ListsToggle,
    markdownShortcutPlugin,
    MDXEditor,
    quotePlugin,
    StrikeThroughSupSubToggles,
    thematicBreakPlugin,
    toolbarPlugin,
    UndoRedo
} from '@mdxeditor/editor'
import '@mdxeditor/editor/style.css'
import { forwardRef } from 'react'

export const MdxEditor = forwardRef(({
  markdown = '',
  onChange,
  placeholder = 'Start writing...',
  readOnly = false,
  className = ''
}, ref) => {
  // Ensure markdown is always a string
  const safeMarkdown = markdown ?? ''

  return (
    <div className={`mdx-editor-wrapper border rounded-md overflow-hidden ${className}`}>
      <MDXEditor
        ref={ref}
        markdown={safeMarkdown}
        onChange={(value) => onChange?.(value ?? '')}
        readOnly={readOnly}
        placeholder={placeholder}
        contentEditableClassName="prose prose-sm dark:prose-invert max-w-none min-h-[300px] p-4 focus:outline-none"
        plugins={[
          // Headings support (h1-h6)
          headingsPlugin({
            allowedHeadingLevels: [1, 2, 3, 4, 5, 6]
          }),
          // Lists support (ordered and unordered)
          listsPlugin(),
          // Quote blocks
          quotePlugin(),
          // Thematic break (horizontal rule)
          thematicBreakPlugin(),
          // Links
          linkPlugin(),
          linkDialogPlugin(),
          // Markdown shortcuts (e.g., ## for h2, - for list)
          markdownShortcutPlugin(),
          // Toolbar
          toolbarPlugin({
            toolbarContents: () => (
              <div className="flex items-center gap-1 flex-wrap p-2">
                {/* Undo/Redo */}
                <UndoRedo />

                <EditorSeparator />

                {/* Text formatting */}
                <BoldItalicUnderlineToggles />
                <StrikeThroughSupSubToggles />
                <CodeToggle />

                <EditorSeparator />

                {/* Block type (paragraph, heading, etc.) */}
                <BlockTypeSelect />

                <EditorSeparator />

                {/* Links */}
                <CreateLink />

                <EditorSeparator />

                {/* Lists */}
                <ListsToggle />

                <EditorSeparator />

                {/* Thematic break (HR) */}
                <InsertThematicBreak />
              </div>
            )
          })
        ]}
      />
    </div>
  )
})

MdxEditor.displayName = 'MdxEditor'

