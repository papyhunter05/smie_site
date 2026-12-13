import { useEffect, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import BrandDetailPage from './BrandDetailPage.jsx'
import { brands } from '../data/brands.js'
import { getBrandLogo } from '../utils/brandLogos.js'

const API_BASE_URL = import.meta.env.VITE_API_URL ?? ''

export default function BrandPage() {
  const { slug } = useParams()
  const staticBrand = brands.find((item) => item.slug === slug)
  const [apiBrand, setApiBrand] = useState(null)
  const logo = staticBrand && getBrandLogo(staticBrand.slug)

  useEffect(() => {
    if (!staticBrand) return undefined
    const controller = new AbortController()
    setApiBrand(null)
    fetch(`${API_BASE_URL.replace(/\/$/, '')}/api/marques/${encodeURIComponent(slug)}`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : null)
      .then((payload) => { if (payload?.data) setApiBrand(payload.data) })
      .catch((error) => { if (error.name !== 'AbortError') setApiBrand(null) })
    return () => controller.abort()
  }, [slug, staticBrand])

  if (!staticBrand || !logo) return <Navigate to="/produits" replace />
  const brand = { ...staticBrand, ...apiBrand }
  return <BrandDetailPage brand={brand} logo={logo} />
}
