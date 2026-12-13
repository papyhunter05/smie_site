import { createContext, createElement, useContext, useEffect, useState } from 'react'
import { getCompanyView } from '../data/company.js'

const API_BASE_URL = import.meta.env.VITE_API_URL ?? ''
const SiteContentContext = createContext({})

export function SiteContentProvider({ children }) {
  const [contents, setContents] = useState({})

  useEffect(() => {
    const controller = new AbortController()
    fetch(`${API_BASE_URL.replace(/\/$/, '')}/api/contenus`, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error(`Chargement des contenus impossible (${response.status}).`)
        return response.json()
      })
      .then((payload) => {
        if (!Array.isArray(payload.data)) throw new Error('Réponse invalide de l’API des contenus.')
        setContents(Object.fromEntries(payload.data.map(({ key, value }) => [key, value])))
      })
      .catch((error) => {
        if (error.name !== 'AbortError') console.error('Les contenus du site restent sur leurs valeurs locales.', error)
      })
    return () => controller.abort()
  }, [])

  return createElement(SiteContentContext.Provider, { value: contents }, children)
}

export function useSiteContent(key, fallback) {
  const contents = useContext(SiteContentContext)
  const value = contents[key] ?? fallback
  return key === 'company' ? getCompanyView(value) : value
}
