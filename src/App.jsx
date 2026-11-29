import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { UserProvider, useUser } from './context/UserContext'
import Login from './pages/Login'
import Register from './pages/Register'
import Onboarding from './pages/Onboarding'
import Home from './pages/Home'
import Profile from './pages/Profile'
import Lesson from './pages/Lesson'
import Lesson2 from './pages/Lesson2'
import Lesson3 from './pages/Lesson3'
import Lesson4 from './pages/Lesson4'
import Lesson5 from './pages/Lesson5'
import Lesson6 from './pages/Lesson6'
import Lesson7 from './pages/Lesson7'
import Lesson8 from './pages/Lesson8'
import './App.css'

function LoadingScreen() {
  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'linear-gradient(135deg, #F5E6D3 0%, #E8D5B7 100%)',
      fontSize: '48px'
    }}>
      🐱
    </div>
  )
}

function ProtectedRoute({ children }) {
  const { user, loading } = useUser()
  if (loading) return <LoadingScreen />
  return user ? children : <Navigate to="/login" />
}

function App() {
  return (
    <UserProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/onboarding" element={<ProtectedRoute><Onboarding /></ProtectedRoute>} />
          <Route path="/home" element={<ProtectedRoute><Home /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          <Route path="/lesson" element={<ProtectedRoute><Lesson /></ProtectedRoute>} />
          <Route path="/lesson2" element={<ProtectedRoute><Lesson2 /></ProtectedRoute>} />
          <Route path="/lesson3" element={<ProtectedRoute><Lesson3 /></ProtectedRoute>} />
          <Route path="/lesson4" element={<ProtectedRoute><Lesson4 /></ProtectedRoute>} />
          <Route path="/lesson5" element={<ProtectedRoute><Lesson5 /></ProtectedRoute>} />
          <Route path="/lesson6" element={<ProtectedRoute><Lesson6 /></ProtectedRoute>} />
          <Route path="/lesson7" element={<ProtectedRoute><Lesson7 /></ProtectedRoute>} />
          <Route path="/lesson8" element={<ProtectedRoute><Lesson8 /></ProtectedRoute>} />
          <Route path="/" element={<Navigate to="/login" />} />
        </Routes>
      </Router>
    </UserProvider>
  )
}

export default App