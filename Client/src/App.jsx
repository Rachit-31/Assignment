import { BrowserRouter, Route, Routes, useNavigate } from 'react-router-dom'
import Signup from './pages/Signup.jsx'
import Login from './pages/Login.jsx'
import UserHome from './pages/UserHome.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { loginUser, saveSession, signupUser } from './api/authApi.js'

function AppRoutes() {
  const navigate = useNavigate()

  // POST /api/auth/signup — register a new regular user, store JWT.
  async function handleSignup(payload) {
    const res = await signupUser(payload)
    saveSession(res.data) // { user, token }
    // Signup page shows its own success view.
  }

  // POST /api/auth/login — common login; `payload.role` ('user'|'admin')
  // selects which login is executed. On success, store JWT + go to the
  // matching home. Errors propagate so the Login page can display them.
  async function handleLogin(payload) {
    const res = await loginUser(payload)
    saveSession(res.data) // { user, token }
    navigate(payload.role === 'admin' ? '/admin' : '/', { replace: true })
  }

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/signup" element={<Signup onSubmit={handleSignup} />} />
      <Route path="/login" element={<Login role="user" onSubmit={handleLogin} />} />
      {/* Admin: login only (no admin signup) */}
      <Route path="/admin/login" element={<Login role="admin" onSubmit={handleLogin} />} />

      {/* Protected: must be logged in, else -> signup/login */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <UserHome />
          </ProtectedRoute>
        }
      />
      {/* Protected: admin only, else -> admin login / own home */}
      <Route
        path="/admin"
        element={
          <ProtectedRoute roles={['admin']} redirectTo="/admin/login">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />
    </Routes>
  )
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  )
}

export default App
