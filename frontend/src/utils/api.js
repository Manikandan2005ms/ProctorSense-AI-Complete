import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 15000,
})

// Inject JWT token
api.interceptors.request.use((config) => {
  const stored = localStorage.getItem('proctorsense-auth')
  if (stored) {
    const parsed = JSON.parse(stored)
    if (parsed?.state?.token)
      config.headers.Authorization = `Bearer ${parsed.state.token}`
  }
  return config
})

// Handle 401
api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('proctorsense-auth')
      window.location.href = '/login'
    }
    return Promise.reject(err)
  }
)

export default api
