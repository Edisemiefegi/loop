import { createBrowserRouter, Navigate } from "react-router-dom"
import { RequireAuth, SignInRoute } from "@/features/auth/auth-gate"
import { AppShell } from "@/components/layout/app-shell"
import { PageLoader } from "@/components/feedback/spinner"
import { HomePage } from "@/pages/home-page"
import { RouteError } from "@/pages/route-error"

// Home loads with the app; every other page loads the first time it's opened,
// so the first visit downloads less.
export const router = createBrowserRouter([
  { path: "sign-in", element: <SignInRoute />, errorElement: <RouteError /> },
  { path: "welcome", lazy: () => import("@/pages/landing-page").then((m) => ({ Component: m.LandingPage })), errorElement: <RouteError /> },
  { path: "auth", element: <Navigate to="/sign-in" replace /> },
  {
    element: <RequireAuth />,
    errorElement: <RouteError />,
    hydrateFallbackElement: <PageLoader label="Opening Loopee" />,
    children: [
      {
        element: <AppShell />,
        errorElement: <RouteError />,
        children: [
          { index: true, element: <HomePage /> },
          { path: "ideas", lazy: () => import("@/pages/ideas-page").then((m) => ({ Component: m.IdeasPage })) },
          { path: "ideas/new", lazy: () => import("@/pages/idea-page").then((m) => ({ Component: m.IdeaPage })) },
          { path: "share-target", lazy: () => import("@/pages/share-target-page").then((m) => ({ Component: m.ShareTargetPage })) },
          { path: "ideas/:id", lazy: () => import("@/pages/idea-page").then((m) => ({ Component: m.IdeaPage })) },
          { path: "content", lazy: () => import("@/pages/content-page").then((m) => ({ Component: m.ContentPage })) },
          { path: "content/:id", lazy: () => import("@/pages/piece-page").then((m) => ({ Component: m.PiecePage })) },
          { path: "collections/:id", lazy: () => import("@/pages/collection-page").then((m) => ({ Component: m.CollectionPage })) },
          { path: "week", lazy: () => import("@/pages/week-page").then((m) => ({ Component: m.WeekPage })) },
          { path: "calendar", lazy: () => import("@/pages/calendar-page").then((m) => ({ Component: m.CalendarPage })) },
          { path: "brands", lazy: () => import("@/pages/brands-page").then((m) => ({ Component: m.BrandsPage })) },
          { path: "brands/:id/:tab?", lazy: () => import("@/pages/brand-page").then((m) => ({ Component: m.BrandPage })) },
          { path: "profile", lazy: () => import("@/pages/profile-page").then((m) => ({ Component: m.ProfilePage })) },
          ...(import.meta.env.DEV ? [{ path: "components", lazy: () => import("@/pages/components-page").then((m) => ({ Component: m.ComponentsPage })) }] : []),
          { path: "*", lazy: () => import("@/pages/placeholder-page").then((m) => ({ Component: () => <m.PlaceholderPage title="Page not found" /> })) },
        ],
      },
    ],
  },
])
