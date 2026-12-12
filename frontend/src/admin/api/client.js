const BASE_URL = import.meta.env.VITE_API_URL ?? ''
const TOKEN_KEY = 'smie_admin_token'

export const getToken = () => sessionStorage.getItem(TOKEN_KEY)
export const setToken = (token) =>
  token ? sessionStorage.setItem(TOKEN_KEY, token) : sessionStorage.removeItem(TOKEN_KEY)

export class ApiError extends Error {
  constructor(message, status, details) {
    super(message)
    this.status = status
    this.details = details
  }
}

export async function api(path, { method = 'GET', body, signal } = {}) {
  const headers = {}
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`

  let payload
  if (body instanceof FormData) {
    payload = body                                  // le navigateur fixe le Content-Type (multipart)
  } else if (body instanceof Blob) {
    headers['Content-Type'] = body.type || 'application/octet-stream'
    payload = body
  } else if (body !== undefined) {
    headers['Content-Type'] = 'application/json'
    payload = JSON.stringify(body)
  }

  let res
  try {
    res = await fetch(`${BASE_URL}${path}`, { method, headers, body: payload, signal })
  } catch (err) {
    if (err.name === 'AbortError') throw err
    throw new ApiError('Impossible de joindre le serveur.', 0)
  }

  // Jeton expiré ou refusé : on déconnecte (sauf pendant la connexion elle-même)
  if (res.status === 401 && token) window.dispatchEvent(new Event('admin:unauthorized'))
  if (res.status === 204) return null

  const isJson = res.headers.get('content-type')?.includes('application/json')
  const data = isJson ? await res.json().catch(() => null) : null
  if (!res.ok) throw new ApiError(data?.message ?? data?.error ?? `Erreur ${res.status}`, res.status, data)
  return data
}

// Accepte un tableau ou { items | data | rows } : à simplifier quand je connaîtrai tes vraies réponses
export const asList = (data) =>
  Array.isArray(data) ? data : data?.items ?? data?.data ?? data?.rows ?? []