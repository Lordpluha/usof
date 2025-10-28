export const ROUTES = {
  LANDING: '/',
  AUTH: {
    LOGIN: '/auth/signin',
    REGISTER: '/auth/signup',
    RESET_PASSWORD: '/auth/reset-password',
    SECOND_FACTOR: '/auth/2fa',
  },
  POSTS: {
    INDEX: '/posts',
    NEW: '/posts/new',
    VIEW: '/posts/:postId',
    EDIT: '/posts/:postId/edit',
  },
  USERS: {
    PROFILE: '/users/:userId',
  },
  CATEGORIES: {
    INDEX: '/categories',
    NEW: '/categories/new',
  },
  PROFILE: '/profile',
  FAVORITES: '/bookmarks',
  RESOURCES: {
    HELP: '/help',
    CONTACT: '/contact',
    STATUS: '/status',
    TERMS: '/terms',
  },
}