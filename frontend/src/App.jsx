import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from './store/authStore'
import LoginPage     from './pages/LoginPage'
import StudentDashboard from './pages/StudentDashboard'
import AdminDashboard   from './pages/AdminDashboard'
import ExamPage      from './pages/ExamPage'
import ResultPage    from './pages/ResultPage'
import CreateQuiz    from './pages/CreateQuiz'
import NotFoundPage  from './pages/NotFoundPage'

const Protected = ({ children, role }) => {
  const { isLoggedIn, isAdmin } = useAuthStore()
  if (!isLoggedIn()) return <Navigate to="/login" replace />
  if (role === 'admin' && !isAdmin())   return <Navigate to="/dashboard" replace />
  if (role === 'student' && isAdmin())  return <Navigate to="/admin" replace />
  return children
}

export default function App() {
  const { isLoggedIn, isAdmin } = useAuthStore()

  return (
    <Routes>
      <Route
        path="/"
        element={isLoggedIn()
          ? <Navigate to={isAdmin() ? '/admin' : '/dashboard'} replace />
          : <Navigate to="/login" replace />}
      />
      <Route path="/login" element={<LoginPage />} />

      <Route path="/dashboard" element={
        <Protected role="student"><StudentDashboard /></Protected>
      } />

      <Route path="/admin" element={
        <Protected role="admin"><AdminDashboard /></Protected>
      } />

      <Route path="/admin/create-quiz" element={
        <Protected role="admin"><CreateQuiz /></Protected>
      } />

      <Route path="/exam/:testId" element={
        <Protected><ExamPage /></Protected>
      } />

      <Route path="/result/:resultId" element={
        <Protected><ResultPage /></Protected>
      } />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  )
}
