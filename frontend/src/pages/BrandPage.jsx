import { Navigate, useParams } from 'react-router-dom'
import BrandDetailPage from './BrandDetailPage.jsx'
import { brands } from '../data/brands.js'
import { getBrandLogo } from '../utils/brandLogos.js'

export default function BrandPage() {
  const { slug } = useParams()
  const brand = brands.find((item) => item.slug === slug)
  const logo = brand && getBrandLogo(brand.slug)

  if (!brand || !logo) return <Navigate to="/produits" replace />
  return <BrandDetailPage brand={brand} logo={logo} />
}
