import { MiddlewareGuards } from "@features/Auth";
import { CategoriesPage } from "@pages/CategoriesPage";
import { ContactPage } from "@pages/ContactPage";
import { CreateCategoryPage } from "@pages/CreateCategoryPage";
import { CreatePostPage } from "@pages/CreatePostPage";
import { EditPostPage } from "@pages/EditPostPage";
import { FavoritesPage } from "@pages/FavoritesPage";
import { FeedPage } from "@pages/FeedPage";
import { HelpCenterPage } from "@pages/HelpCenterPage";
import { LandingPage } from "@pages/LandingPage";
import { LoginPage } from "@pages/LoginPage";
import { NotFound } from "@pages/NotFoundPage";
import { PostIdPage } from "@pages/PostIdPage";
import { ProfilePage } from "@pages/ProfilePage";
import { RegistrationPage } from "@pages/RegistrationPage";
import { ResetPasswordPage } from "@pages/ResetPasswordPage";
import { SecondFactorPage } from "@pages/SecondFactorPage";
import { StatusPage } from "@pages/StatusPage";
import { TermsPage } from "@pages/TermsPage";
import { UserProfilePage } from "@pages/UserProfilePage";
import { AuthLayout, RootLayout } from '@shared/components';
import { createBrowserRouter, Outlet } from "react-router";
import { ROUTES } from "./routes";

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    children: [
      {
        path: ROUTES.LANDING,
        index: true,
        element: <LandingPage />,
        loader: MiddlewareGuards.optionalAuth,
      },
      {
        element: <AuthLayout />,
        children: [
          {
            path: ROUTES.AUTH.LOGIN,
            element: <LoginPage />,
            loader: MiddlewareGuards.requireGuest,
          },
          {
            path: ROUTES.AUTH.REGISTER,
            element: <RegistrationPage />,
            loader: MiddlewareGuards.requireGuest,
          },
          {
            path: ROUTES.AUTH.RESET_PASSWORD,
            element: <ResetPasswordPage />,
            loader: MiddlewareGuards.requireGuest,
          },
          {
            path: ROUTES.AUTH.SECOND_FACTOR,
            element: <SecondFactorPage />,
            loader: MiddlewareGuards.requireGuest,
          }
        ]
      },
      {
        path: ROUTES.POSTS.INDEX,
        element: <Outlet />,
        loader: MiddlewareGuards.requireAuth,
        children: [
          {
            index: true,
            element: <FeedPage />
          },
          {
            path: ROUTES.POSTS.NEW,
            element: <CreatePostPage />
          },
          {
            path: ROUTES.POSTS.VIEW,
            element: <PostIdPage />
          },
          {
            path: ROUTES.POSTS.EDIT,
            element: <EditPostPage />
          }
        ]
      },
      {
        path: ROUTES.USERS.PROFILE,
        element: <UserProfilePage />,
        loader: MiddlewareGuards.optionalAuth
      },
      {
        path: ROUTES.CATEGORIES.INDEX,
        element: <Outlet />,
        loader: MiddlewareGuards.optionalAuth,
        children: [
          {
            index: true,
            element: <CategoriesPage />
          },
          {
            path: ROUTES.CATEGORIES.NEW,
            element: <CreateCategoryPage />,
            loader: MiddlewareGuards.requireAuth
          }
        ]
      },
      {
        path: ROUTES.PROFILE,
        element: <ProfilePage />,
        loader: MiddlewareGuards.requireAuth
      },
      {
        path: ROUTES.FAVORITES,
        element: <FavoritesPage />,
        loader: MiddlewareGuards.requireAuth
      },
      {
        path: ROUTES.RESOURCES.HELP,
        element: <HelpCenterPage />,
        loader: MiddlewareGuards.optionalAuth
      },
      {
        path: ROUTES.RESOURCES.CONTACT,
        element: <ContactPage />,
        loader: MiddlewareGuards.optionalAuth
      },
      {
        path: ROUTES.RESOURCES.STATUS,
        element: <StatusPage />,
        loader: MiddlewareGuards.optionalAuth
      },
      {
        path: ROUTES.RESOURCES.TERMS,
        element: <TermsPage />,
        loader: MiddlewareGuards.optionalAuth
      },
      {
        path: '*',
        element: <NotFound />
      }
    ]
  }]
);