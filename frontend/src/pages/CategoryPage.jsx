import Seo from '../components/ui/Seo.jsx'
import Hero from '../components/sections/Hero.jsx'
import BrandCatalog from '../components/sections/BrandCatalog.jsx'
import RetailBand from '../components/sections/RetailBand.jsx'
import HowWeWork from '../components/sections/HowWeWork.jsx'
import BrandsGrid from '../components/sections/BrandsGrid.jsx'
import ContactCta from '../components/sections/ContactCta.jsx'
import { categoryHeroes } from '../data/heroes.js'
import { useSiteContent } from '../hooks/useSiteContent.js'

const SEO = {
  food: {
    title: 'Produits alimentaires italiens | SMIE Madagascar',
    description: 'Pâtes, huile d’olive, sauces, café, produits pour la pâtisserie et la glace : produits alimentaires italiens en stock à Madagascar, pour les professionnels.',
  },
  equipment: {
    title: 'Équipement professionnel italien | SMIE Madagascar',
    description: 'Machines à café, trancheurs, fours, vitrines réfrigérées : équipements professionnels italiens en stock, installés et suivis à Madagascar.',
  },
}

export default function CategoryPage({ category }) {
  const heroes = useSiteContent('categoryHeroes', categoryHeroes)

  return (
    <main>
      <Seo {...SEO[category]} />
      <Hero {...heroes[category]} />
      <BrandCatalog category={category} />
      <RetailBand variant={category} />
      <HowWeWork />
      <BrandsGrid showBackButton />
      <ContactCta />
    </main>
  )
}
