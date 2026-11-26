import { createBrowserRouter } from "react-router-dom"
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
import { PlaceholderPage } from "@/pages/placeholder-page"
import { ProfilePage } from "@/pages/profile-page"

export const router = createBrowserRouter([
  {
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "ideas", element: <IdeasPage /> },
      { path: "ideas/new", element: <IdeaPage /> },
      { path: "ideas/:id", element: <IdeaPage /> },
      { path: "content", element: <ContentPage /> },
      { path: "content/:id", element: <PiecePage /> },
      { path: "calendar", element: <CalendarPage /> },
      { path: "brands", element: <BrandsPage /> },
      { path: "brands/:id/:tab?", element: <BrandPage /> },
      { path: "profile", element: <ProfilePage /> },
      { path: "components", element: <ComponentsPage /> },
      { path: "*", element: <PlaceholderPage title="Page not found" /> },
    ],
  },
])
