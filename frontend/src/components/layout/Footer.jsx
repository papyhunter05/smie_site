import { Link } from 'react-router-dom'
import { FaWhatsapp, FaFacebook, FaLinkedin } from 'react-icons/fa6'
import { LuPhone, LuMail, LuMapPin, LuArrowUpRight } from 'react-icons/lu'
import Container from '../ui/Container.jsx'
import { company as defaultCompany } from '../../data/company.js'
import { useSiteContent } from '../../hooks/useSiteContent.js'
import styles from './Footer.module.css'

const companyLinks = [
  { to: '/qui-sommes-nous', label: 'Qui sommes-nous' },
  { to: '/actualites', label: 'Actualités' },
  { to: '/produits/alimentaire', label: 'Alimentaire' },
  { to: '/produits/equipement', label: 'Équipement professionnel' },
  { to: '/produits#brands-title', label: 'Nos marques' },
  { to: '/contact?subject=Grande%20distribution', label: 'Grande distribution' },
  { to: '/contact?subject=Candidature', label: 'Travailler avec nous' },
  { to: '/contact?subject=Devenir%20fournisseur', label: 'Devenir fournisseur' },
]

export default function Footer() {
  const company = useSiteContent('company', defaultCompany)
  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.top}>
          <div>
            <div className={styles.cards}>
              <a className={`${styles.card} ${styles.cardLight}`} href={company.whatsappHref}>
                <FaWhatsapp aria-hidden="true" />
                <span className={styles.cardLabel}>WhatsApp</span>
                <span className={styles.cardValue}>{company.phone}</span>
              </a>
              <a className={styles.card} href={company.phoneHref}>
                <LuPhone aria-hidden="true" />
                <span className={styles.cardLabel}>Téléphone</span>
                <span className={styles.cardValue}>{company.phone}</span>
              </a>
              <a className={styles.card} href={`mailto:${company.email}`}>
                <LuMail aria-hidden="true" />
                <span className={styles.cardLabel}>Email</span>
                <span className={styles.cardValue}>{company.email}</span>
              </a>
            </div>
            <p className={styles.hours}>
              <LuMapPin aria-hidden="true" /> {company.hours.split('. ')[0]}.{' '}
              <a href={company.directionsHref}>
                Itinéraire <LuArrowUpRight aria-hidden="true" />
              </a>
            </p>
          </div>

          <div>
            <h2 className={styles.heading}>Showroom et bureaux</h2>
            <address className={styles.address}>
              {company.address.map((l) => <span key={l}>{l}</span>)}
              <span>Équipements et produits exposés.</span>
              <span>{company.hours}</span>
            </address>
            <p className={styles.mapLinks}>
              <a href={company.directionsHref}>Itinéraire <LuArrowUpRight aria-hidden="true" /></a>
              <a href={company.googleDirectionsHref} target="_blank" rel="noopener noreferrer">Ouvrir dans Google Maps <LuArrowUpRight aria-hidden="true" /></a>
            </p>
            {company.mapEmbedSrc && (
              <iframe
                className={styles.map}
                src={company.mapEmbedSrc}
                title="Carte du showroom SMIE"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            )}
          </div>
        </div>

        <div className={styles.middle}>
          <div>
            <h2 className={styles.heading}>Nous joindre</h2>
            <ul className={styles.plainList}>
              <li><a href={company.phoneHref}>{company.phone}</a></li>
              <li><a href={company.whatsappHref}>WhatsApp {company.phone}</a></li>
              <li><a href={`mailto:${company.email}`}>{company.email}</a></li>
            </ul>
          </div>
          <div>
            <h2 className={styles.heading}>Suivez-nous</h2>
            <div className={styles.socials}>
              <a href={company.socials.facebook} aria-label="Facebook"><FaFacebook /></a>
              <a href={company.socials.linkedin} aria-label="LinkedIn"><FaLinkedin /></a>
            </div>
          </div>
          <div>
            <h2 className={styles.heading}>L'entreprise</h2>
            <ul className={`${styles.plainList} ${styles.twoCols}`}>
              {companyLinks.map(({ to, label }) => (
                <li key={to}><Link to={to}>{label}</Link></li>
              ))}
            </ul>
          </div>
        </div>

        <p className={styles.legal}>
          © {new Date().getFullYear()} {company.name}. Tous droits réservés. {company.legal}
        </p>
      </Container>
    </footer>
  )
}
