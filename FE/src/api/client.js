import axios from 'axios'
import toast from 'react-hot-toast'
import { storage } from '../utils/storage'

export const AUTH_LOGOUT_EVENT = 'auth:logout'

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  timeout: 15000,
})

// Request: attach JWT
client.interceptors.request.use((config) => {
  const token = storage.getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Response: unwrap { success, message, data } -> { data, message }; normalize errors
client.interceptors.response.use(
  (res) => ({ data: res.data.data, message: res.data.message }),
  (error) => {
    const status = error.response?.status
    const body = error.response?.data
    const normalized = {
      status: status ?? 0,
      message: body?.message || (error.request ? 'Network error. Check your connection.' : error.message),
      errors: body?.errors, // [{ field, message }] from validation
      code: body?.code, // machine-readable reason, e.g. EMAIL_NOT_VERIFIED
    }

    // Expired/invalid session -> global logout (skip for login/register attempts)
    const isAuthAttempt = /\/auth\/(login|register)/.test(error.config?.url || '')
    if (status === 401 && !isAuthAttempt) {
      storage.clearToken()
      window.dispatchEvent(new Event(AUTH_LOGOUT_EVENT))
    }

    // Global toast for unexpected failures; forms handle 400/401/409 inline
    if (!status || status >= 500) toast.error(normalized.message)
    return Promise.reject(normalized)
  },
)

export default client
