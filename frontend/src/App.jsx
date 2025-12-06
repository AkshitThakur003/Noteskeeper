import { useEffect, lazy, Suspense } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { AnimatePresence } from 'framer-motion'
import { checkAuth } from './redux/slices/authSlice'
import Loader from './components/Loader'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'

// Lazy load pages for better performance
const Landing = lazy(() => import('./pages/Landing'))
const Login = lazy(() => import('./pages/Login'))
const Signup = lazy(() => import('./pages/Signup'))
const Dashboard = lazy(() => import('./pages/Dashboard'))
const Profile = lazy(() => import('./pages/Profile'))
const Notes = lazy(() => import('./pages/Notes'))

function App() {
  const dispatch = useDispatch()
  const location = useLocation()
  const { isAuthenticated } = useSelector((state) => state.auth)

  useEffect(() => {
    dispatch(checkAuth())
  }, [dispatch])

  return (
    <Suspense fallback={<Loader />}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route 
            path="/" 
            element={
              <Suspense fallback={<Loader />}>
                <Landing />
              </Suspense>
            } 
          />
          <Route 
            path="/login" 
            element={
              isAuthenticated ? (
                <Navigate to="/dashboard" />
              ) : (
                <Suspense fallback={<Loader />}>
                  <Login />
                </Suspense>
              )
            } 
          />
          <Route 
            path="/signup" 
            element={
              isAuthenticated ? (
                <Navigate to="/dashboard" />
              ) : (
                <Suspense fallback={<Loader />}>
                  <Signup />
                </Suspense>
              )
            } 
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <Layout>
                  <Suspense fallback={<Loader />}>
                    <Dashboard />
                  </Suspense>
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <Layout>
                  <Suspense fallback={<Loader />}>
                    <Profile />
                  </Suspense>
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/notes"
            element={
              <ProtectedRoute>
                <Layout>
                  <Suspense fallback={<Loader />}>
                    <Notes />
                  </Suspense>
                </Layout>
              </ProtectedRoute>
            }
          />
          <Route path="/dashboard" element={isAuthenticated ? <Navigate to="/dashboard" /> : <Navigate to="/" />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  )
}

export default App

