import { useEffect, useMemo, useRef, useState } from 'react'
import { LuMail, LuSearch } from 'react-icons/lu'
import Container from '../components/ui/Container.jsx'
import Seo from '../components/ui/Seo.jsx'
import Button from '../components/ui/Button.jsx'
import Reveal from '../components/ui/Reveal.jsx'
import BrandsGrid from '../components/sections/BrandsGrid.jsx'
import ContactCta from '../components/sections/ContactCta.jsx'
import { company as defaultCompany } from '../data/company.js'
import { useSiteContent } from '../hooks/useSiteContent.js'
import { loadProducts } from '../services/catalog.js'
import { normalize } from '../utils/text.js'
import plant from '../assets/plant-2.svg'
import styles from './BrandDetailPage.module.css'

export default function BrandDetailPage({ brand, logo, isTroppoBuono = false }) {
  const company = useSiteContent('company', defaultCompany)
  const [products, setProducts] = useState(null)
  const [catalogError, setCatalogError] = useState(null)
  const [loadAttempt, setLoadAttempt] = useState(0)
  const [family, setFamily] = useState('')
  const [query, setQuery] = useState('')
  const [isFiltering, setIsFiltering] = useState(false)
  const filterTimer = useRef(null)

  useEffect(() => {
    let cancelled = false
    loadProducts()
      .then((items) => { if (!cancelled) setProducts(items) })
      .catch((error) => {
        if (!cancelled) {
          setProducts([])
          setCatalogError(error.message)
        }
      })
    return () => {
      cancelled = true
      window.clearTimeout(filterTimer.current)
    }
  }, [loadAttempt])

  const changeFamily = (nextFamily) => {
    if (nextFamily === family) return
    window.clearTimeout(filterTimer.current)
    setIsFiltering(true)
    filterTimer.current = window.setTimeout(() => {
      setFamily(nextFamily)
      setIsFiltering(false)
    }, 170)
  }

  const brandProducts = useMemo(
    () => (products ?? []).filter((product) => product.brand === brand.slug),
    [products, brand.slug]
  )
  const families = useMemo(
    () => [...new Set(brandProducts.map((product) => product.family ?? product.subcategory ?? product.typeLabel).filter(Boolean))],
    [brandProducts]
  )
  const visibleProducts = useMemo(() => {
    const normalizedQuery = normalize(query)
    return brandProducts.filter((product) => {
      const productFamily = product.family ?? product.subcategory ?? product.typeLabel ?? ''
      const matchesFamily = !family || productFamily === family
      const matchesQuery = !normalizedQuery || normalize(product.name).includes(normalizedQuery)
      return matchesFamily && matchesQuery
    })
  }, [brandProducts, family, query])

  const title = isTroppoBuono ? 'Troppo Buono' : brand.name
  const description = brand.description?.trim()
    || `${title}, marque distribuée par SMIE à Madagascar. Découvrez le catalogue et contactez un conseiller.`

  return (
    <main className={styles.page}>
      <Seo title={`${title} | SMIE Madagascar`} description={description} />

      <section className={styles.hero} aria-labelledby="brand-title">
        <img className={styles.plant} src={plant} alt="" aria-hidden="true" />
        <Container className={styles.heroInner}>
          <div className={styles.logoWrap}>
            <Reveal variant="pop" className={styles.logoReveal}>
              <img className={styles.brandLogo} src={logo} alt={`Logo ${title}`} />
            </Reveal>
          </div>
          <div className={styles.intro}>
            <Reveal as="p" variant="right" className={styles.eyebrow}>
              <span aria-hidden="true" /> Marque
            </Reveal>
            <Reveal as="h1" id="brand-title" variant="right" delay={1}>{title}</Reveal>
            <Reveal as="p" variant="right" delay={2} className={styles.description}>{description}</Reveal>
            <Reveal variant="right" delay={3} className={styles.actions}>
              <Button to="/contact" variant="green" icon={<LuMail aria-hidden="true" />}>
                Contacter un conseiller
              </Button>
              <Button href="#catalogue" variant="dark">
                Voir le catalogue <span aria-hidden="true">→</span>
              </Button>
            </Reveal>
          </div>
        </Container>
      </section>

      <section id="catalogue" className={styles.catalogue} aria-label={`Catalogue ${title}`}>
        <Container>
          <div className={styles.toolbar}>
            <div className={styles.brandMark}>
              <span>{title}</span>
              <small>Distribué par SMIE</small>
            </div>
            <div className={styles.filters} aria-label="Filtrer par famille de produits">
              <button
                type="button"
                className={`${styles.filter} ${family === '' ? styles.selected : ''}`}
                aria-pressed={family === ''}
                onClick={() => changeFamily('')}
              >Tous</button>
              {families.map((item) => (
                <button
                  type="button"
                  key={item}
                  className={`${styles.filter} ${family === item ? styles.selected : ''}`}
                  aria-pressed={family === item}
                  onClick={() => changeFamily(item)}
                >{item}</button>
              ))}
            </div>
            <label className={styles.search}>
              <span className="sr-only">Rechercher un produit</span>
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Rechercher…" />
              <LuSearch aria-hidden="true" />
            </label>
          </div>

          {products === null ? (
            <p className={styles.empty}>Chargement du catalogue…</p>
          ) : catalogError ? (
            <div className={styles.catalogError} role="alert">
              <p>Le catalogue de cette marque n’a pas pu être chargé. {catalogError}</p>
              <button
                type="button"
                onClick={() => {
                  setProducts(null)
                  setCatalogError(null)
                  setLoadAttempt((attempt) => attempt + 1)
                }}
              >
                Réessayer
              </button>
            </div>
          ) : visibleProducts.length ? (
            <ul className={styles.productGrid} data-filtering={isFiltering}>
              {visibleProducts.map((product, index) => {
                const imageSrc = typeof product.image === 'string' ? product.image : product.image?.src
                return (
                  <Reveal as="li" variant="scale" delay={index % 5} key={product.id ?? product.slug}>
                    <article className={styles.productCard}>
                      {product.businessLine === 'equipment' && ['chr', 'retail'].includes(product.type) && (
                        <span className={styles.productTypeBadge}>{product.type === 'chr' ? 'CHR' : 'Retail'}</span>
                      )}
                      {imageSrc ? <img src={imageSrc} alt={product.name} loading="lazy" /> : <div className={styles.imageFallback} aria-hidden="true">{title}</div>}
                      <div className={styles.productInfo}>
                        <h2>{product.name}</h2>
                        {product.description && <p>{product.description}</p>}
                        <a href={company.whatsappHref} target="_blank" rel="noopener noreferrer">Demander le prix</a>
                      </div>
                    </article>
                  </Reveal>
                )
              })}
            </ul>
          ) : (
            <p className={styles.empty}>
              {brandProducts.length
                ? 'Aucun produit ne correspond à votre recherche.'
                : 'Le catalogue de cette marque sera bientôt disponible. Contactez un conseiller pour connaître les produits disponibles.'}
            </p>
          )}
        </Container>
      </section>

      <BrandsGrid />
      <ContactCta />
    </main>
  )
}
