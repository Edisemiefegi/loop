import { createBrowserRouter, Navigate } from "react-router-dom"
import { RequireAuth, SignInRoute } from "@/features/auth/auth-gate"
import { AppShell } from "@/components/layout/app-shell"
import { BrandsPage } from "@/pages/brands-page"
import { BrandPage } from "@/pages/brand-page"
import { CalendarPage } from "@/pages/calendar-page"
import { ComponentsPage } from "@/pages/components-page"
import { ContentPage } from "@/pages/content-page"
import { HomePage } from "@/pages/home-page"
import { IdeasPage } from "@/pages/ideas-page"
import { IdeaPage } from "@/pages/idea-page"
import { PiecePage } from "@/pages/piece-page"
import { CollectionPage } from "@/pages/collection-page"
import { PlaceholderPage } from "@/pages/placeholder-page"
import { LandingPage } from "@/pages/landing-page"
import { ProfilePage } from "@/pages/profile-page"
import { ShareTargetPage } from "@/pages/share-target-page"

export const router = createBrowserRouter([
  { path: "sign-in", element: <SignInRoute /> },
  { path: "welcome", element: <LandingPage /> },
  { path: "auth", element: <Navigate to="/sign-in" replace /> },
  {
    element: <RequireAuth />,
    children: [
  {
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "ideas", element: <IdeasPage /> },
      { path: "ideas/new", element: <IdeaPage /> },
      { path: "share-target", element: <ShareTargetPage /> },
      { path: "ideas/:id", element: <IdeaPage /> },
      { path: "content", element: <ContentPage /> },
      { path: "content/:id", element: <PiecePage /> },
      { path: "collections/:id", element: <CollectionPage /> },
      { path: "calendar", element: <CalendarPage /> },
      { path: "brands", element: <BrandsPage /> },
      { path: "brands/:id/:tab?", element: <BrandPage /> },
      { path: "profile", element: <ProfilePage /> },
      { path: "components", element: <ComponentsPage /> },
      { path: "*", element: <PlaceholderPage title="Page not found" /> },
    ],
  },
    ],
  },
])
