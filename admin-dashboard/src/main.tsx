import React, { Suspense } from 'react'
import ReactDOM from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import 'leaflet/dist/leaflet.css'
import App from './App'
import Layout from './components/Layout'
import './index.css'
import { AuthProvider } from './contexts/AuthContext'
import { FirebaseProvider } from './contexts/FirebaseContext'
import ProtectedRoute from './components/ProtectedRoute'
import AOS from 'aos'
import 'aos/dist/aos.css'

// Initialize AOS
AOS.init({
  duration: 800,
  once: true,
})

// Lazy Load Pages
const LoginPage = React.lazy(() => import('./pages/LoginPage'))
const DashboardPage = React.lazy(() => import('./pages/DashboardPage'))
const DrillListPage = React.lazy(() => import('./pages/DrillListPage'))
const DrillEditorPage = React.lazy(() => import('./pages/DrillEditorPage'))
const ModulePage = React.lazy(() => import('./pages/ModulePage'))
const NewModulePage = React.lazy(() => import('./pages/NewModulePage'))
const EditModulePage = React.lazy(() => import('./pages/EditModulePage'))
const QuizPage = React.lazy(() => import('./pages/QuizPage'))
const NewQuizPage = React.lazy(() => import('./pages/NewQuizPage'))
const EditQuizPage = React.lazy(() => import('./pages/EditQuizPage'))
const UsersPage = React.lazy(() => import('./pages/UsersPage'))
const LeaderboardPage = React.lazy(() => import('./pages/LeaderboardPage'))
const BroadcastPage = React.lazy(() => import('./pages/BroadcastPage'))
const DrillHistoryPage = React.lazy(() => import('./pages/DrillHistoryPage'))
const DrillRunDetailPage = React.lazy(() => import('./pages/DrillRunDetailPage'))
const DrillMonitorPage = React.lazy(() => import('./pages/DrillMonitorPage'))
const SettingsPage = React.lazy(() => import('./pages/SettingsPage'))
const NotFoundPage = React.lazy(() => import('./pages/NotFoundPage'))

// Loading Fallback
const Loading = () => (
  <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', color: '#667eea' }}>
    Loading...
  </div>
)

const router = createBrowserRouter([
  {
    path: '/login',
    element: <Suspense fallback={<Loading />}><LoginPage /></Suspense>
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <Layout />
      </ProtectedRoute>
    ),
    errorElement: <Suspense fallback={<Loading />}><NotFoundPage /></Suspense>,
    children: [
      { index: true, element: <Suspense fallback={<Loading />}><DashboardPage /></Suspense> },
      { path: 'modules', element: <Suspense fallback={<Loading />}><ModulePage /></Suspense> },
      { path: 'modules/new', element: <Suspense fallback={<Loading />}><NewModulePage /></Suspense> },
      { path: 'modules/:moduleId/edit', element: <Suspense fallback={<Loading />}><EditModulePage /></Suspense> },
      { path: 'quizzes', element: <Suspense fallback={<Loading />}><QuizPage /></Suspense> },
      { path: 'quizzes/new', element: <Suspense fallback={<Loading />}><NewQuizPage /></Suspense> },
      { path: 'quizzes/:quizId/edit', element: <Suspense fallback={<Loading />}><EditQuizPage /></Suspense> },
      { path: 'drills', element: <Suspense fallback={<Loading />}><DrillListPage /></Suspense> },
      { path: 'drills/new', element: <Suspense fallback={<Loading />}><DrillEditorPage /></Suspense> },
      { path: 'drills/:drillId/edit', element: <Suspense fallback={<Loading />}><DrillEditorPage /></Suspense> },
      { path: 'drills/:drillId/monitor', element: <Suspense fallback={<Loading />}><DrillMonitorPage /></Suspense> },
      { path: 'drills/history', element: <Suspense fallback={<Loading />}><DrillHistoryPage /></Suspense> },
      { path: 'drills/run/:runId', element: <Suspense fallback={<Loading />}><DrillRunDetailPage /></Suspense> },
      { path: 'users', element: <Suspense fallback={<Loading />}><UsersPage /></Suspense> },
      { path: 'leaderboard', element: <Suspense fallback={<Loading />}><LeaderboardPage /></Suspense> },
      { path: 'broadcast', element: <Suspense fallback={<Loading />}><BroadcastPage /></Suspense> },
      { path: 'settings', element: <Suspense fallback={<Loading />}><SettingsPage /></Suspense> },
    ]
  },
  {
    path: '*',
    element: <Suspense fallback={<Loading />}><NotFoundPage /></Suspense>
  }
])

ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
  <React.StrictMode>
    <AuthProvider>
      <FirebaseProvider>
        <RouterProvider router={router} />
      </FirebaseProvider>
    </AuthProvider>
  </React.StrictMode>,
)