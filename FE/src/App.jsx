import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider } from './context/AuthContext'
import ErrorBoundary from './components/ErrorBoundary'
import Navbar from './components/Navbar'
import AppRoutes from './routes/AppRoutes'

const toastStyle = {
  fontFamily: 'inherit',
  fontSize: '0.92rem',
  borderRadius: '12px',
  boxShadow: '0 8px 30px rgba(34, 32, 29, 0.14)',
  color: '#22201d',
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <AuthProvider>
          <Navbar />
          <main>
            <AppRoutes />
          </main>
          <Toaster position="top-center" toastOptions={{ style: toastStyle, success: { iconTheme: { primary: '#0f766e', secondary: '#fff' } } }} />
        </AuthProvider>
      </BrowserRouter>
    </ErrorBoundary>
  )
}
