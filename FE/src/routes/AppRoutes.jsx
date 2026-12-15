import { Route, Routes } from 'react-router-dom'
import { AdminRoute, ProtectedRoute, PublicOnlyRoute } from './guards'
import Marketplace from '../pages/Marketplace'
import Login from '../pages/Login'
import VerifyEmail from '../pages/VerifyEmail'
import Register from '../pages/Register'
import Matches from '../pages/Matches'
import Dashboard from '../pages/Dashboard'
import Profile from '../pages/Profile'
import StudentProfile from '../pages/StudentProfile'
import Admin from '../pages/Admin'
import NotFound from '../pages/NotFound'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/verify-email" element={<VerifyEmail />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<Marketplace />} />
        <Route path="/matches" element={<Matches />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/students/:id" element={<StudentProfile />} />
        <Route element={<AdminRoute />}>
          <Route path="/admin" element={<Admin />} />
        </Route>
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  )
}
