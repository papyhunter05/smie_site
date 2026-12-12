const API_BASE_URL = import.meta.env.VITE_API_URL ?? ''

export default function siteAssetUrl(url) {
  if (typeof url !== 'string' || !url.startsWith('/api/')) return url
  return `${API_BASE_URL.replace(/\/$/, '')}${url}`
}
