import { LuMail } from 'react-icons/lu'
import { FaWhatsapp } from 'react-icons/fa6'
import Container from '../ui/Container.jsx'
import Reveal from '../ui/Reveal.jsx'
import Button from '../ui/Button.jsx'
import Eyebrow from '../ui/Eyebrow.jsx'
import { company as defaultCompany } from '../../data/company.js'
import { useSiteContent } from '../../hooks/useSiteContent.js'
import jar from '../../assets/retail/jar.webp'
import machine from '../../assets/retail/machine.webp'
import styles from './RetailBand.module.css'

const IMAGES = {
  food:      { src: jar,     alt: 'Bocal de sauce à la truffe, un produit alimentaire italien', width: 900, height: 700 },
  equipment: { src: machine, alt: 'Machine à café professionnelle',                              width: 900, height: 900 },
}

export default function RetailBand({ variant = 'food' }) {
  const company = useSiteContent('company', defaultCompany)
  const image = IMAGES[variant]
  const titleId = `retail-${variant}`

  return (
    <section className={styles.band} data-variant={variant} aria-labelledby={titleId}>
      <Container className={styles.inner}>
        <div className={styles.text}>
          <Reveal variant="left"><Eyebrow tone="dark">Grande distribution</Eyebrow></Reveal>

          <Reveal as="h2" id={titleId} variant="left" delay={1} className={styles.title}>
            <span>Supermarché</span>
            <span>et chaîne de</span>
            <span>magasins.</span>
          </Reveal>

          <Reveal as="p" variant="left" delay={2} className={styles.desc}>
            Vous êtes acheteur pour la grande distribution ? Décrivez-nous vos points de vente et
            les familles de produits qui vous intéressent : un conseiller vous propose une offre
            adaptée à partir de notre stock.
          </Reveal>

          <Reveal delay={3} className={styles.actions}>
            <Button to="/contact" variant="green" icon={<LuMail aria-hidden="true" />}>Contactez-nous</Button>
            <Button href={company.whatsappHref} variant="dark" icon={<FaWhatsapp aria-hidden="true" />}
                    target="_blank" rel="noopener noreferrer">
              Contacter un conseiller
            </Button>
          </Reveal>
        </div>

        <Reveal variant="right" delay={1} className={styles.media}>
          <div className={styles.imageFrame}>
            <img src={image.src} alt={image.alt} width={image.width} height={image.height} loading="lazy" decoding="async" />
          </div>
        </Reveal>
      </Container>
    </section>
  )
}
