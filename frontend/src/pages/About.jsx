import Seo from '../components/ui/Seo.jsx'
import AboutSection from '../components/sections/AboutSection.jsx'
import WhyChooseUs from '../components/sections/WhyChooseUs.jsx'
import ContactCta from '../components/sections/ContactCta.jsx'

export default function About() {
  return (
    <main>
      <Seo
        title="Qui sommes-nous ? | SMIE, produits italiens à Madagascar"
        description="Depuis 1994, SMIE importe et distribue à Madagascar des produits alimentaires et des équipements professionnels italiens."
      />
      <AboutSection titleAs="h1" />
      <WhyChooseUs />
      <ContactCta />
    </main>
  )
}