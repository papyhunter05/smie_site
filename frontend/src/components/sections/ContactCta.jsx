import { FaWhatsapp } from 'react-icons/fa6'
import { LuPhone, LuMail, LuMapPin } from 'react-icons/lu'
import Container from '../ui/Container.jsx'
import Reveal from '../ui/Reveal.jsx'
import { company as defaultCompany } from '../../data/company.js'
import { useSiteContent } from '../../hooks/useSiteContent.js'
import plant from '../../assets/plant-2.svg'
import styles from './ContactCta.module.css'

export default function ContactCta() {
  const company = useSiteContent('company', defaultCompany)
  const tiles = [
    { key: 'whatsapp', label: 'WhatsApp', value: company.phone, href: company.whatsappHref, Icon: FaWhatsapp, external: true },
    { key: 'phone', label: 'Téléphone', value: company.phone, href: company.phoneHref, Icon: LuPhone },
    { key: 'email', label: 'Email', value: company.email, href: `mailto:${company.email}`, Icon: LuMail },
  ]

  return (
    <section className={styles.section} aria-labelledby="contact-cta-title">
      <Container className={styles.inner}>
        <Reveal as="h2" id="contact-cta-title" className={styles.title}>
          Contactez-<em>nous</em>
        </Reveal>

        <Reveal as="p" delay={1} className={styles.intro}>
          Un produit, un équipement, un projet d’ouverture : contactez un conseiller sur WhatsApp
          ou par email, ou appelez-nous. Nous répondons du lundi au vendredi.
        </Reveal>

        <div className={styles.row}>
          {tiles.map(({ key, label, value, href, Icon, external }, i) => (
            <Reveal key={key} variant="scale" delay={i + 2} className={styles.cell}>
              <a
                href={href}
                className={`${styles.tile} ${styles[key]}`}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                <Icon aria-hidden="true" />
                <span className={styles.label}>{label}</span>
                <span className={styles.value}>{value}</span>
              </a>
            </Reveal>
          ))}

          <Reveal variant="scale" delay={5} className={`${styles.cell} ${styles.cellShowroom}`}>
            <div className={styles.showroom}>
              <LuMapPin aria-hidden="true" className={styles.pin} />
              <p>
                <strong>Showroom à Morarano Alarobia :</strong> équipements et produits exposés,{' '}
                {company.hoursShort}.{' '}
                <a href={company.directionsHref} target="_blank" rel="noopener noreferrer">Itinéraire</a>
              </p>
            </div>
          </Reveal>
        </div>
      </Container>

      {/* Plante décorative statique */}
      <div className={styles.plant} aria-hidden="true">
        <img src={plant} alt="" width="911" height="380" loading="lazy" decoding="async" />
      </div>
    </section>
  )
}
