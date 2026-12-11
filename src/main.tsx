import { StrictMode } from "react"
import { initAnalytics } from "@/lib/analytics"
import { createRoot } from "react-dom/client"
import { RouterProvider } from "react-router-dom"
import "./index.css"
import { AppProviders } from "@/providers/app-providers"
import { router } from "@/router"
import { AuthProvider } from "@/features/auth/auth-gate"
import { registerPWA } from "@/pwa/register"

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <AppProviders>
      <AuthProvider>
        <RouterProvider router={router} />
      </AuthProvider>
    </AppProviders>
  </StrictMode>,
)

registerPWA()
initAnalytics()
