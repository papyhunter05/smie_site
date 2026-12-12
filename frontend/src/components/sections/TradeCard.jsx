import { Link } from 'react-router-dom'
import { LuArrowRight, LuPlus } from 'react-icons/lu'
import Reveal from '../ui/Reveal.jsx'
import Button from '../ui/Button.jsx'
import useBrands from '../../hooks/useBrands.js'
import { getBrandLogo } from '../../utils/brandLogos.js'
import siteAssetUrl from '../../utils/siteAssetUrl.js'
import styles from './TradeCard.module.css'

export default function TradeCard({ trade, delay = 0 ,variant = 'up'}) {
  const { brands } = useBrands()
  const bySlug = Object.fromEntries(brands.map((b) => [b.slug, b]))
  const remaining = trade.brandCount - trade.brands.length
  const imageSmall = siteAssetUrl(trade.image.sm)
  const imageLarge = siteAssetUrl(trade.image.lg)

  return (
    <Reveal as="article" delay={delay} variant={variant} className={styles.card}>
      <div className={styles.text}>
        <h3 className={styles.title}>
          {trade.title} <em>{trade.accent}</em>
        </h3>
        <p className={styles.stat}>
          {trade.brandCount} marques distribuées
        </p>
        <p className={styles.desc}>{trade.text}</p>

        <ul className={styles.logos}>
          {trade.brands.map((slug) => {
            const logo = getBrandLogo(slug)
            const name = bySlug[slug]?.name ?? slug
            return (
              <li key={slug}>
                <Link to={`/marques/${slug}`} className={styles.logoLink} aria-label={name}>
                  {logo
                    ? <img src={logo} alt="" height="34" loading="lazy" decoding="async" />
                    : <span>{name}</span>}
                </Link>
              </li>
            )
          })}
          {remaining > 0 && (
            <li>
              <Link to="/marques" className={styles.more}>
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
