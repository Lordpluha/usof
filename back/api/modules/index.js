import AuthRouter from './Auth/Auth.module.js'
import CategoriesRouter from './Categories/Categories.module.js'
import CommentsRouter from './Comments/Comments.module.js'
import NotificationsRouter from './Notifications/Notifications.module.js'
import PostsRouter from './Posts/Posts.module.js'
import UserRouter from './User/User.module.js'

const router = [
  AuthRouter,
  UserRouter,
  PostsRouter,
  CategoriesRouter,
  CommentsRouter,
  NotificationsRouter
]

export default router
