import { Routes, Route, Navigate } from 'react-router-dom'
import Login from './Login'
import Home from './Home'
import Query from './query'
import { useAuth } from './AuthContext'

function App() {
  const { currentUser } = useAuth()

  // Redirects user based on auth state
  return (
    <Routes>
      <Route
        path="/"
        element={
          currentUser ? <Home /> : <Navigate to="/login" replace />
        }
      />
      <Route
        path="/login"
        element={
          !currentUser ? <Login /> : <Navigate to="/" replace />
        }
      />
    </Routes>
  )
}

export default App
