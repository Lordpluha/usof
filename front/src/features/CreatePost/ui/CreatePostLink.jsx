import { CreatePostButton } from './CreatePostForm'

export const CreatePostLink = ({ className, children }) => {
  return (
    <CreatePostButton className={className}>
      {children}
    </CreatePostButton>
  )
}
