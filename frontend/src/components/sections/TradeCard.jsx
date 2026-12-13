import { Link } from 'react-router-dom'
import { LuArrowRight, LuPlus } from 'react-icons/lu'
import Reveal from '../ui/Reveal.jsx'
import Button from '../ui/Button.jsx'
import useBrands from '../../hooks/useBrands.js'
import { getBrandLogo } from '../../utils/brandLogos.js'
import siteAssetUrl from '../../utils/siteAssetUrl.js'
import styles from './TradeCard.module.css'

export default function TradeCard({ trade, delay = 0 ,variant = 'up'}) {
  const { brands: categoryBrands } = useBrands({ category: trade.id })
  const displayedBrands = categoryBrands.filter((brand) => brand.featured).slice(0, 5)
  const remaining = Math.max(0, categoryBrands.length - displayedBrands.length)
  const imageSmall = siteAssetUrl(trade.image.sm)
  const imageLarge = siteAssetUrl(trade.image.lg)

  return (
    <Reveal as="article" delay={delay} variant={variant} className={styles.card}>
      <div className={styles.text}>
        <h3 className={styles.title}>
          {trade.title} <em>{trade.accent}</em>
        </h3>
        <p className={styles.stat}>
          {categoryBrands.length} marques distribuées
        </p>
        <p className={styles.desc}>{trade.text}</p>

        <ul className={styles.logos}>
          {displayedBrands.map((brand) => {
            const logo = getBrandLogo(brand.slug)
            const name = brand.name
            return (
              <li key={brand.slug}>
                <Link to={`/marques/${brand.slug}`} className={styles.logoLink} aria-label={name}>
                  {logo
                    ? <img src={logo} alt="" height="34" loading="lazy" decoding="async" />
                    : <span>{name}</span>}
                </Link>
              </li>
            )
          })}
          {remaining > 0 && (
            <li>
              <Link to="/produits#brands-title" className={styles.more}>
                <LuPlus aria-hidden="true" /> {remaining} marques
              </Link>
            </li>
          )}
        </ul>

        <Button to={trade.cta.to} variant="outline" className={styles.cta}>
          <span className={styles.ctaLabel}>
            <span>{trade.cta.label}</span>
            <LuArrowRight aria-hidden="true" />
          </span>
        </Button>
      </div>

      <div className={styles.media}>
        <img
          className={styles.photo}
          src={imageLarge}
          srcSet={`${imageSmall} 700w, ${imageLarge} 1400w`}
          sizes="(min-width: 900px) 45vw, 90vw"
          alt={trade.image.alt}
          width="1400" height="973"
          loading="lazy" decoding="async"
        />
      </div>
    </Reveal>
  )
}
