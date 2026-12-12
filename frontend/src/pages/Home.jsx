import Hero from '../components/sections/Hero.jsx'
import StatsBar from '../components/sections/StatsBar.jsx'
import BrandsGrid from '../components/sections/BrandsGrid.jsx'
import AboutSection from '../components/sections/AboutSection.jsx'
import WhyChooseUs from '../components/sections/WhyChooseUs.jsx'
import TwoTrades from '../components/sections/TwoTrades.jsx'
import TroppoBuonoSection from '../components/sections/TroppoBuonoSection.jsx'
import ContactCta from '../components/sections/ContactCta.jsx'
import Seo from '../components/ui/Seo.jsx'
import { homeHero } from '../data/heroes.js'
import { useSiteContent } from '../hooks/useSiteContent.js'

export default function Home() {
  const hero = useSiteContent('homeHero', homeHero)

  return (
    <main>
      <Seo title="SMIE | Produits alimentaires et équipements italiens à Madagascar"
        description="Produits alimentaires italiens et équipement professionnel de grandes marques, en stock à Antananarivo et livrés dans tout Madagascar." 
      />
      <Hero {...hero} />
      <StatsBar />
      <BrandsGrid />
      <AboutSection />
      <WhyChooseUs />
      <TwoTrades />
      <TroppoBuonoSection />
      <ContactCta />
    </main>
  )
}