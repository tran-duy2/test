// API service for making HTTP requests to backend

import { clearAuthSession, getAccessToken } from '../utils/auth'

const API_BASE_URL = import.meta.env.VITE_API_URL || ''

function normalizeEndpoint(endpoint: string): string {
  if (/^https?:\/\//i.test(endpoint)) {
    return endpoint
  }

  return `${API_BASE_URL}${endpoint}`
}

function withAuthHeaders(headers: Record<string, string> = {}): Record<string, string> {
  const token = getAccessToken()
  if (token) {
    return { ...headers, Authorization: `Bearer ${token}` }
  }
  return headers
}

function handleUnauthorized(response: Response) {
  if (response.status !== 401) return

  clearAuthSession()

  if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
    window.location.replace('/login')
  }
}

async function throwApiError(response: Response): Promise<never> {
  const defaultMessage = `API Error: ${response.statusText}`

  // Read body as text first so we can gracefully handle non-JSON error responses.
  let bodyText = ''
  try {
    bodyText = await response.text()
  } catch {
    // ignore
  }

  if (!bodyText) {
    throw new Error(defaultMessage)
  }

  try {
    const payload = JSON.parse(bodyText) as unknown as {
      error?: { message?: unknown }
      message?: unknown
    }

    const message =
      payload?.error?.message ??
      payload?.message ??
      bodyText ??
      defaultMessage

    throw new Error(String(message))
  } catch {
    // Not JSON; surface raw response so UI can show the real reason.
    throw new Error(bodyText || defaultMessage)
  }
}

export const api = {
  get: async <T>(endpoint: string): Promise<T> => {
    const response = await fetch(normalizeEndpoint(endpoint), {
      headers: withAuthHeaders(),
    })
    if (!response.ok) {
      handleUnauthorized(response)
      await throwApiError(response)
    }
    return response.json()
  },

  post: async <T>(endpoint: string, data: unknown): Promise<T> => {
    const response = await fetch(normalizeEndpoint(endpoint), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...withAuthHeaders(),
      },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      handleUnauthorized(response)
      await throwApiError(response)
    }
    return response.json()
  },

  put: async <T>(endpoint: string, data: unknown): Promise<T> => {
    const response = await fetch(normalizeEndpoint(endpoint), {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        ...withAuthHeaders(),
      },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      handleUnauthorized(response)
      await throwApiError(response)
    }
    return response.json()
  },

  patch: async <T>(endpoint: string, data: unknown): Promise<T> => {
    const response = await fetch(normalizeEndpoint(endpoint), {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        ...withAuthHeaders(),
      },
      body: JSON.stringify(data),
    })
    if (!response.ok) {
      handleUnauthorized(response)
      await throwApiError(response)
    }
    return response.json()
  },

  postForm: async <T>(endpoint: string, formData: FormData): Promise<T> => {
    const response = await fetch(normalizeEndpoint(endpoint), {
      method: 'POST',
      headers: withAuthHeaders(),
      body: formData,
    })
    if (!response.ok) {
      handleUnauthorized(response)
      await throwApiError(response)
    }
    return response.json()
  },

  delete: async <T>(endpoint: string): Promise<T> => {
    const response = await fetch(normalizeEndpoint(endpoint), {
      method: 'DELETE',
      headers: withAuthHeaders(),
    })
    if (!response.ok) {
      handleUnauthorized(response)
      await throwApiError(response)
    }
    // Some endpoints intentionally return 204 No Content after delete.
    if (response.status === 204) {
      return undefined as T
    }
    return response.json()
  },

  downloadFile: async (endpoint: string, fallbackFilename = 'download'): Promise<void> => {
    const response = await fetch(normalizeEndpoint(endpoint), {
      headers: withAuthHeaders(),
    })
    if (!response.ok) {
      handleUnauthorized(response)
      await throwApiError(response)
    }

    const blob = await response.blob()
    const contentDisposition = response.headers.get('content-disposition') || ''
    const filenameMatch = contentDisposition.match(/filename="?([^"]+)"?/i)
    const filename = filenameMatch?.[1] || fallbackFilename

    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = filename
    anchor.click()
    URL.revokeObjectURL(url)
  },
}
