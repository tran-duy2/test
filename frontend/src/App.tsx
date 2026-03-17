import './App.css'
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import Login from './pages/Login'
import IdeaFeed from './pages/IdeaFeed'
import IdeaDetails from './pages/IdeaDetails'
import SubmitIdea from './pages/SubmitIdea'
import AdminConfig from './pages/AdminConfig'
import CategoryManagement from './pages/CategoryManagement'
import AnalyticsDashboard from './pages/AnalyticsDashboard'
import DataExport from './pages/DataExport'
import SubmitIdeaForm from './pages/SubmitIdeaForm'

function SubmitIdeaRoute() {
  const navigate = useNavigate()
  return (
    <SubmitIdea
      onCancel={() => navigate(-1)}
      onAgree={() => navigate('/ideas/new')}
    />
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/feed" element={<IdeaFeed />} />
        <Route path="/ideas/:id" element={<IdeaDetails />} />
        <Route path="/submit" element={<SubmitIdeaRoute />} />
        <Route path="/admin/config" element={<AdminConfig />} />
        <Route path="/categories" element={<CategoryManagement />} />
        <Route path="/analytics" element={<AnalyticsDashboard />} />
        <Route path="/reports/export" element={<DataExport />} />
        <Route path="/ideas/new" element={<SubmitIdeaForm />} />
        {/* Mặc định chuyển / về /login (sau này bạn đổi tuỳ ý) */}
        <Route path="/" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
