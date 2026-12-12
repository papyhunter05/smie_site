import { LuMapPin, LuMail } from 'react-icons/lu'
import { FaWhatsapp } from 'react-icons/fa6'
import Container from '../ui/Container.jsx'
import Button from '../ui/Button.jsx'
import { company as defaultCompany } from '../../data/company.js'
import { useSiteContent } from '../../hooks/useSiteContent.js'
import siteAssetUrl from '../../utils/siteAssetUrl.js'
import plant from '../../assets/hero/plant.svg'
import stamp from '../../assets/hero/stamp-1994.svg'
import redLine from '../../assets/hero/red-line.svg'
import styles from './Hero.module.css'

export default function Hero({
  eyebrow, titleLines, subtitle, text, features = [], image,
  showroom = false, tags = [], showStamp = false,
}) {
  const company = useSiteContent('company', defaultCompany)
  const [first, second] = titleLines
  const imageSmall = siteAssetUrl(image.sm)
  const imageLarge = siteAssetUrl(image.lg)

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <img className={styles.plant} src={plant} alt="" aria-hidden="true"
           width="190" height="260" loading="lazy" decoding="async" />

      <Container className={styles.inner}>
        <div className={styles.content}>
          {showroom && (
            <p className={styles.showroom}>
              <LuMapPin aria-hidden="true" />
              <span>
                <strong>Showroom à Morarano Alarobia :</strong> équipements et produits exposés,{' '}
                {company.hoursShort}.{' '}
                <a href={company.directionsHref} target="_blank" rel="noopener noreferrer">Itinéraire</a>
              </span>
            </p>
          )}

          <p className={styles.eyebrow}>
            <span className={styles.flag} aria-hidden="true" />
            {eyebrow}
          </p>

          <h1 id="hero-title" className={styles.title}>
            <span>{first}</span>
            <em>{second}</em>
          </h1>

          {subtitle && <p className={styles.subtitle}>{subtitle}</p>}

          <p className={styles.lead}>{text}</p>

          {features.length > 0 && (
            <ul className={styles.features}>
              {features.map(({ title: featureTitle, text: featureText }) => (
                <li className={styles.feature} key={featureTitle}>
                  <span className={styles.featureMark} aria-hidden="true" />
                  <div>
                    <h2 className={styles.featureTitle}>{featureTitle}</h2>
                    <p>{featureText}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div className={styles.actions}>
            <Button to="/contact" variant="green" icon={<LuMail aria-hidden="true" />}>
              Contactez-nous
            </Button>
            <Button href={company.whatsappHref} variant="dark" icon={<FaWhatsapp aria-hidden="true" />}
                    target="_blank" rel="noopener noreferrer">
              Contacter un conseiller
            </Button>
          </div>
        </div>

        <div className={styles.media}>
          <img className={styles.redLine} src={redLine} alt="" aria-hidden="true" decoding="async" />

          <div className={styles.photoWrap}>
            <img
              className={styles.photo}
              src={imageLarge}
              srcSet={`${imageSmall} 800w, ${imageLarge} 1600w`}
              sizes="(min-width: 1024px) 60vw, 100vw"
              alt={image.alt}
              width="1600" height="1200"
              fetchPriority="high"
              decoding="async"
            />
          </div>

          {tags.length > 0 && (
            <ul className={styles.tags}>
              {tags.map((tag) => <li key={tag}>{tag}</li>)}
            </ul>
          )}

          {showStamp && (
            <img className={styles.stamp} src={stamp} alt="Depuis 1994, Antananarivo"
                 width="104" height="104" loading="lazy" decoding="async" />
          )}
        </div>
      </Container>
    </section>
  )
}
