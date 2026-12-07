import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout.jsx'
import Gallery from './pages/Gallery.jsx'
import Home from './pages/Home.jsx'
import Infos from './pages/Infos.jsx'
import Invitation from './pages/Invitation.jsx'
import NotFound from './pages/NotFound.jsx'
import Program from './pages/Program.jsx'
import Rsvp from './pages/Rsvp.jsx'
import Story from './pages/Story.jsx'
import AdminGallery from './pages/admin/AdminGallery.jsx'
import AdminGuests from './pages/admin/AdminGuests.jsx'
import AdminLayout from './pages/admin/AdminLayout.jsx'
import AdminLogin from './pages/admin/AdminLogin.jsx'
import AdminRsvps from './pages/admin/AdminRsvps.jsx'
import AdminSettings from './pages/admin/AdminSettings.jsx'

export default function App() {
  return (
    <BrowserRouter>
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
    </BrowserRouter>
  )
}
