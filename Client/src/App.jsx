import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Signup from './pages/Signup.jsx'
import Login from './pages/Login.jsx'
import UserHome from './pages/UserHome.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* User homepage */}
        <Route path="/" element={<UserHome />} />
        {/* User: signup + login */}
        <Route path="/signup" element={<Signup />} />
        <Route path="/login" element={<Login role="user" />} />
        {/* Admin: login only (no admin signup) */}
        <Route path="/admin/login" element={<Login role="admin" />} />
        {/* Admin dashboard */}
        <Route path="/admin" element={<AdminDashboard />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
