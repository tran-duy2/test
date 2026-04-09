import './App.css'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import type { ReactElement } from 'react'
import Login from './pages/Login'
import IdeaFeed from './pages/IdeaFeed'
import IdeaDetails from './pages/IdeaDetails'
import AdminConfig from './pages/AdminConfig'
import AcademicYearManagementAdmin from './pages/AcademicYearManagementAdmin'
import AdminUserManagement from './pages/AdminUserManagement'
import AdminCreateAccount from './pages/AdminCreateAccount'
import DepartmentManagementAdmin from './pages/DepartmentManagementAdmin'
import ModerationQueueAdmin from './pages/ModerationQueueAdmin'
import CategoryManagement from './pages/CategoryManagement'
import AnalyticsDashboard from './pages/AnalyticsDashboard'
import DataExport from './pages/DataExport'
import SubmitIdeaForm from './pages/SubmitIdeaForm'
import Profile from './pages/Profile'
import NotificationsPage from './pages/NotificationsPage'
import MyIdeas from './pages/MyIdeas'
import { getAccessToken, getAuthUser, type AuthUser } from './utils/auth'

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

function RequireSubmitIdeaRole({ children }: { children: ReactElement }) {
  const token = getAccessToken()
  const user = getAuthUser()
  if (!token || !user) {
    return <Navigate to="/login" replace />
  }
  return children
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Navigate to="/login" replace />} />
        <Route path="/feed" element={<RequireAuth><IdeaFeed /></RequireAuth>} />
        <Route
          path="/my-ideas"
          element={
            <RequireRole allowedRoles={['STAFF']}>
              <MyIdeas />
            </RequireRole>
          }
        />
        <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
        <Route path="/notifications" element={<RequireAuth><NotificationsPage /></RequireAuth>} />
        <Route path="/ideas/:id" element={<RequireAuth><IdeaDetails /></RequireAuth>} />
        <Route path="/submit" element={<Navigate to="/ideas/new" replace />} />
        <Route
          path="/admin/academic-years"
          element={
            <RequireRole allowedRoles={['ADMIN']}>
              <AcademicYearManagementAdmin />
            </RequireRole>
          }
        />
        <Route
          path="/admin/config"
          element={
            <RequireRole allowedRoles={['ADMIN']}>
              <AdminConfig />
            </RequireRole>
          }
        />
        <Route
          path="/admin/users"
          element={
            <RequireRole allowedRoles={['ADMIN']}>
              <AdminUserManagement />
            </RequireRole>
          }
        />
        <Route
          path="/admin/users/create"
          element={
            <RequireRole allowedRoles={['ADMIN']}>
              <AdminCreateAccount />
            </RequireRole>
          }
        />
        <Route
          path="/admin/departments"
          element={
            <RequireRole allowedRoles={['ADMIN']}>
              <DepartmentManagementAdmin />
            </RequireRole>
          }
        />
        <Route
          path="/admin/moderation-queue"
          element={
            <RequireRole allowedRoles={['ADMIN']}>
              <ModerationQueueAdmin />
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
            <RequireRole allowedRoles={['ADMIN', 'QA_MANAGER']}>
              <DataExport />
            </RequireRole>
          }
        />
        <Route
          path="/ideas/new"
          element={
            <RequireSubmitIdeaRole>
              <SubmitIdeaForm />
            </RequireSubmitIdeaRole>
          }
        />
        {/* Default redirect to /login */}
        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
