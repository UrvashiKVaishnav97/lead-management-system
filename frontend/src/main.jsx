import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate, NavLink, Outlet } from 'react-router-dom'
import 'bootstrap/dist/css/bootstrap.min.css'
import './styles.css'
import api, { currentUser } from './api'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Leads from './pages/Leads'
import LeadDetails from './pages/LeadDetails'
import Users from './pages/Users'

function Layout() {
  const user = currentUser()
  if (!user) return <Navigate to="/login" replace />

  const logout = async () => {
    await api.post('/logout').catch(() => {})
    localStorage.clear()
    window.location.href = '/login'
  }

  return (
    <>
      <nav className="topbar">
        <strong>Lead desk</strong>
        <NavLink to="/" end>Dashboard</NavLink>
        <NavLink to="/leads">Leads</NavLink>
        {user.role === 'admin' && <NavLink to="/users">Users</NavLink>}
        <span className="ms-auto">{user.name} ({user.role})</span>
        <button className="btn btn-sm btn-outline-light" onClick={logout}>Log out</button>
      </nav>
      <main className="container py-4"><Outlet /></main>
    </>
  )
}

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Layout />}>
        <Route path="/" element={<Dashboard />} />
        <Route path="/leads" element={<Leads />} />
        <Route path="/leads/:id" element={<LeadDetails />} />
        <Route path="/users" element={<Users />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </BrowserRouter>
)
