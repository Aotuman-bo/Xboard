import axios, { AxiosError, type AxiosRequestConfig } from 'axios'

export class ApiError extends Error {
  status: number
  errors?: Record<string, string[]>
  constructor(message: string, status: number, errors?: Record<string, string[]>) {
    super(message)
    this.status = status
    this.errors = errors
  }
}

const AUTH_KEY = 'wr_auth_data'
const LOCALE_KEY = 'wr_locale'

export function getStoredAuth(): string {
  return localStorage.getItem(AUTH_KEY) || ''
}
export function setStoredAuth(authData: string) {
  if (authData) localStorage.setItem(AUTH_KEY, authData)
  else localStorage.removeItem(AUTH_KEY)
}

let onUnauthorized: (() => void) | null = null
export function setUnauthorizedHandler(fn: () => void) {
  onUnauthorized = fn
}

let onError: ((message: string) => void) | null = null
export function setErrorHandler(fn: (message: string) => void) {
  onError = fn
}

const http = axios.create({
  baseURL: '/api/v1',
  timeout: 30000
})

http.interceptors.request.use((config) => {
  const auth = getStoredAuth()
  if (auth) config.headers.Authorization = auth
  config.headers['content-language'] = localStorage.getItem(LOCALE_KEY) || 'zh-CN'
  return config
})

http.interceptors.response.use(
  (response) => {
    const body = response.data
    if (body && typeof body === 'object' && 'status' in body) {
      if (body.status === 'success') return body.data
      return Promise.reject(new ApiError(body.message || 'Request failed', response.status))
    }
    // raw responses (checkout / notice / invite details / server fetch ...)
    return body
  },
  (error: AxiosError<any>) => {
    const status = error.response?.status ?? 0
    const body = error.response?.data
    const message =
      body?.message ||
      (body?.errors && Object.values(body.errors)[0]?.[0]) ||
      error.message ||
      'Network error'
    const isUserRoute = (error.config?.url || '').startsWith('/user')
    if (status === 403 && isUserRoute && getStoredAuth()) {
      setStoredAuth('')
      onUnauthorized?.()
    } else if (!(error.config as any)?.silent) {
      onError?.(message)
    }
    return Promise.reject(new ApiError(message, status, body?.errors))
  }
)

export function get<T = any>(url: string, params?: Record<string, any>, config?: AxiosRequestConfig): Promise<T> {
  return http.get(url, { params, ...config }) as Promise<T>
}

export function post<T = any>(url: string, data?: Record<string, any>, config?: AxiosRequestConfig): Promise<T> {
  return http.post(url, data, config) as Promise<T>
}

export default http