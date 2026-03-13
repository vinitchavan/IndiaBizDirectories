import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from '@/context/AuthContext'
import Navbar from '@/components/Navbar'
import HomePage from '@/pages/HomePage'
import AuthPage from '@/pages/AuthPage'
import SearchPage from '@/pages/SearchPage'
import BusinessProfilePage from '@/pages/BusinessProfilePage'
import ListBusinessPage from '@/pages/ListBusinessPage'
import DashboardPage from '@/pages/DashboardPage'

function ProtectedRoute({ children, requireOwner = false }) {
  const { user, profile, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-teal-700 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    )
  }

  if (!user) return <Navigate to="/auth" replace />
  if (requireOwner && profile?.role !== 'owner') return <Navigate to="/dashboard" replace />

  return children
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/business/:id" element={<BusinessProfilePage />} />
        <Route
          path="/list-business"
          element={
            <ProtectedRoute requireOwner>
              <ListBusinessPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
