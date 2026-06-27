import axios from 'axios'

const BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

const api = axios.create({
  baseURL: BASE,
  withCredentials: true,
  headers: {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  },
})

api.interceptors.response.use(
  response => response,
  error => Promise.reject(error),
)

export function setAuthToken(token: string | null) {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    localStorage.setItem('sb_token', token)
  } else {
    delete api.defaults.headers.common['Authorization']
    localStorage.removeItem('sb_token')
  }
}

export function initCsrf() {
  // Call Laravel Sanctum CSRF cookie endpoint before SPA login
  return api.get('/sanctum/csrf-cookie')
}

// initialize token from storage if present
const stored = localStorage.getItem('sb_token')
if (stored) setAuthToken(stored)

export default api
