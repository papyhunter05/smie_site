import Seo from '../components/ui/Seo.jsx'
import TwoTrades from '../components/sections/TwoTrades.jsx'
import BrandCatalog from '../components/sections/BrandCatalog.jsx'
import RetailBand from '../components/sections/RetailBand.jsx'
import BrandsGrid from '../components/sections/BrandsGrid.jsx'
import ContactCta from '../components/sections/ContactCta.jsx'
import HowWeWork from '../components/sections/HowWeWork.jsx'

export default function Products() {
  return (
    <main>
      <Seo
        title="Nos produits | SMIE, produits alimentaires et équipements italiens"
        description="Produits alimentaires italiens et équipements professionnels : découvrez les marques distribuées par SMIE à Madagascar."
      />
      <TwoTrades titleAs="h1" />
      <BrandCatalog category="food" />
      <RetailBand variant="food" />
      <BrandCatalog category="equipment" />
      <RetailBand variant="equipment" />
      <HowWeWork />
      <BrandsGrid />
      <ContactCta />
    </main>
  )
}