import './App.css'
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import type { ReactElement } from 'react'
import Login from './pages/Login'
import IdeaFeed from './pages/IdeaFeed'
import IdeaDetails from './pages/IdeaDetails'
import SubmitIdea from './pages/SubmitIdea'
import AdminConfig from './pages/AdminConfig'
import CategoryManagement from './pages/CategoryManagement'
import AnalyticsDashboard from './pages/AnalyticsDashboard'
import DataExport from './pages/DataExport'
import SubmitIdeaForm from './pages/SubmitIdeaForm'
import Register from './pages/Register'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Profile from './pages/Profile'
import NotificationsPage from './pages/NotificationsPage'
import { getAccessToken, getAuthUser, type AuthUser } from './utils/auth'

function SubmitIdeaRoute() {
  const navigate = useNavigate()
  return (
    <SubmitIdea
      onCancel={() => navigate(-1)}
      onAgree={() => navigate('/ideas/new')}
    />
  )
}

function RequireAuth({ children }: { children: ReactElement }) {
  const token = getAccessToken()
  if (!token) {
    return <Navigate to="/login" replace />
  }
  return children
}

function RequireRole({
  children,
  allowedRoles,
}: {
  children: ReactElement
  allowedRoles: AuthUser['role'][]
}) {
  const token = getAccessToken()
  const user = getAuthUser()
  if (!token || !user) {
    return <Navigate to="/login" replace />
  }

  if (!allowedRoles.includes(user.role)) {
    return <Navigate to="/feed" replace />
  }

  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="/feed" element={<RequireAuth><IdeaFeed /></RequireAuth>} />
        <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
        <Route path="/notifications" element={<RequireAuth><NotificationsPage /></RequireAuth>} />
        <Route path="/ideas/:id" element={<RequireAuth><IdeaDetails /></RequireAuth>} />
        <Route path="/submit" element={<RequireAuth><SubmitIdeaRoute /></RequireAuth>} />
        <Route
          path="/admin/config"
          element={
            <RequireRole allowedRoles={['ADMIN']}>
              <AdminConfig />
            </RequireRole>
          }
        />
        <Route
          path="/categories"
          element={
            <RequireRole allowedRoles={['QA_MANAGER']}>
              <CategoryManagement />
            </RequireRole>
          }
        />
        <Route
          path="/analytics"
          element={
            <RequireRole allowedRoles={['ADMIN', 'QA_MANAGER']}>
              <AnalyticsDashboard />
            </RequireRole>
          }
        />
        <Route
          path="/reports/export"
          element={
            <RequireRole allowedRoles={['QA_MANAGER']}>
              <DataExport />
            </RequireRole>
          }
        />
        <Route path="/ideas/new" element={<RequireAuth><SubmitIdeaForm /></RequireAuth>} />
        {/* Mặc định chuyển / về /login (sau này bạn đổi tuỳ ý) */}
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
