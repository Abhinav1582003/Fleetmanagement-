import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import Sidebar from './components/Sidebar'
import Header from './components/Header'
import Toast from './components/Toast'
import Dashboard from './pages/Dashboard'
import TrackingView from './components/TrackingView'
import CrudPage from './components/CrudPage'
import Settings from './pages/Settings'
import CameraMonitoring from './pages/CameraMonitoring'
import { useToast } from './context/AppDataContext'

export default function App() {
  const location = useLocation()
  const { toast, dismissToast } = useToast()
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'smooth' }) }, [location.pathname])
  return (
    <div className="app-shell">
      <Sidebar />
      <main className="main-content"><Header /><div className="page-content">
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/tracking" element={<TrackingView />} />
          <Route path="/cameras" element={<CameraMonitoring />} />
          <Route path="/buses" element={<CrudPage type="buses" />} />
          <Route path="/drivers" element={<CrudPage type="drivers" />} />
          <Route path="/conductors" element={<CrudPage type="conductors" />} />
          <Route path="/routes" element={<CrudPage type="routes" />} />
          <Route path="/students" element={<CrudPage type="students" />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div></main>
      <Toast toast={toast} onClose={dismissToast} />
    </div>
  )
}
