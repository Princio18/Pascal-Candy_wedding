import { Suspense, lazy } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import Home from './pages/Home.jsx'

// Chargement différé des pages (code splitting) pour alléger le chargement initial.
const Story = lazy(() => import('./pages/Story.jsx'))
const Program = lazy(() => import('./pages/Program.jsx'))
const Rsvp = lazy(() => import('./pages/Rsvp.jsx'))
const Invitation = lazy(() => import('./pages/Invitation.jsx'))
const Infos = lazy(() => import('./pages/Infos.jsx'))
const Gallery = lazy(() => import('./pages/Gallery.jsx'))
const NotFound = lazy(() => import('./pages/NotFound.jsx'))
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout.jsx'))
const AdminLogin = lazy(() => import('./pages/admin/AdminLogin.jsx'))
const AdminGuests = lazy(() => import('./pages/admin/AdminGuests.jsx'))
const AdminRsvps = lazy(() => import('./pages/admin/AdminRsvps.jsx'))
const AdminGallery = lazy(() => import('./pages/admin/AdminGallery.jsx'))
const AdminSettings = lazy(() => import('./pages/admin/AdminSettings.jsx'))

function PageFallback() {
  return (
    <div className="flex min-h-[40vh] items-center justify-center text-sm text-stone" role="status" aria-live="polite">
      Chargement…
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Suspense fallback={<PageFallback />}>
        <Routes>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/notre-histoire" element={<Story />} />
            <Route path="/programme" element={<Program />} />
            <Route path="/rsvp" element={<Rsvp />} />
            <Route path="/invitation" element={<Invitation />} />
            <Route path="/infos" element={<Infos />} />
            <Route path="/galerie" element={<Gallery />} />
            <Route path="/admin/login" element={<AdminLogin />} />
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<AdminGuests />} />
              <Route path="rsvps" element={<AdminRsvps />} />
              <Route path="galerie" element={<AdminGallery />} />
              <Route path="parametres" element={<AdminSettings />} />
            </Route>
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Suspense>
    </BrowserRouter>
  )
}
