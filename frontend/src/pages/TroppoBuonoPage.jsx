import BrandDetailPage from './BrandDetailPage.jsx'
import logo from '../assets/troppo/troppo-buono-logo.webp'

const brand = {
  slug: 'troppo-buono',
  name: 'Troppo Buono',
  isAlimentaire: true,
  isEquipement: false,
}

export default function TroppoBuonoPage() {
  return <BrandDetailPage brand={brand} logo={logo} isTroppoBuono />
}
