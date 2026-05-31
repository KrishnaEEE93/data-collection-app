import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './useAuth.jsx'
import LoginPage from './LoginPage.jsx'
import SignupPage from './SignupPage.jsx'
import DashboardPage from './DashboardPage.jsx'
import DataEntryPage from './DataEntryPage.jsx'
import Layout from './Layout.jsx'

function ProtectedRoute({ children }) {
  const { user, userRecord, loading } = useAuth()
  if (loading) return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', height:'100vh', gap:16, color:'#94a3b8' }}>
      <div style={{ width:36, height:36, border:'3px solid #1e293b', borderTop:'3px solid #6366f1', borderRadius:'50%', animation:'spin 0.8s linear infinite' }}/>
      <p>Loading...</p>
    </div>
  )
  if (!user || !userRecord) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <AuthProvider>
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/" element={
          <ProtectedRoute>
            <Layout><DashboardPage /></Layout>
          </ProtectedRoute>
        } />
        <Route path="/entry" element={
          <ProtectedRoute>
            <Layout><DataEntryPage /></Layout>
          </ProtectedRoute>
        } />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}
