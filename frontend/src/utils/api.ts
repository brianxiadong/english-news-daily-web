// API configuration utility
export const getApiBaseUrl = (): string => {
  // In production (Vercel), use relative path to serverless functions
  // In development, use the local backend server
  return import.meta.env.VITE_API_BASE_URL || '/api'
}

export const apiRequest = async (endpoint: string, options?: RequestInit) => {
  const baseUrl = getApiBaseUrl()
  const url = `${baseUrl}${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`
  
  const response = await fetch(url, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  })
  
  if (!response.ok) {
    throw new Error(`HTTP error! status: ${response.status}`)
  }
  
  return response
}