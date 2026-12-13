import { useDeferredValue, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { LuSearch } from 'react-icons/lu'
import Container from '../ui/Container.jsx'
import Reveal from '../ui/Reveal.jsx'
import useBrands from '../../hooks/useBrands.js'
import { loadProducts } from '../../services/catalog.js'
import { getBrandLogo } from '../../utils/brandLogos.js'
import { normalize } from '../../utils/text.js'
import styles from './BrandCatalog.module.css'

const COPY = {
  food: {
    suffix: 'alimentaires',
    intro: 'Choisissez une marque pour voir ses produits. Conditionnements d’après notre liste de prix, tarifs auprès d’un conseiller.',
  },
  equipment: {
    suffix: 'd’équipement',
    intro: 'Choisissez une marque pour voir ses équipements. Tarifs auprès d’un conseiller.', // texte provisoire
  },
}

export default function BrandCatalog({ category = 'food' }) {
  const { brands } = useBrands({ category })
  const { suffix, intro } = COPY[category]

  const [query, setQuery] = useState('')
  const [products, setProducts] = useState(null)
  const [productLoadError, setProductLoadError] = useState(null)
  const deferredQuery = useDeferredValue(query)       // la frappe reste fluide

  useEffect(() => {
    let cancelled = false
    loadProducts()
      .then((items) => {
        if (!cancelled) {
          setProducts(items)
          setProductLoadError(null)
        }
      })
      .catch((error) => {
        if (!cancelled) setProductLoadError(error.message)
      })
    return () => { cancelled = true }
  }, [])

  const index = useMemo(
    () => (products ?? [])
      .filter((p) => p.businessLine === category)
      .map((p) => ({ brand: p.brand, text: normalize(p.name) })),
    [products, category]
  )

  const visible = useMemo(() => {
    const q = normalize(deferredQuery)
    if (!q) return brands
    return brands.filter(
      (b) => normalize(b.name).includes(q) || index.some((p) => p.brand === b.slug && p.text.includes(q))
    )
  }, [deferredQuery, brands, index])

  const searching = deferredQuery.trim() !== ''
  const inputId = `brand-search-${category}`

  return (
    <section className={styles.section} aria-labelledby={`catalog-${category}`}>
      <Container>
        <Reveal as="h2" id={`catalog-${category}`} className={styles.title}>
          Nos <em>marques</em> {suffix}
        </Reveal>
        <Reveal as="p" delay={1} className={styles.intro}>
          {intro}
        </Reveal>

        <Reveal delay={2} className={styles.search}>
          <label htmlFor={inputId} className="sr-only">Rechercher une marque ou un produit</label>
          <LuSearch aria-hidden="true" />
          <input
            id={inputId}
            className={styles.input}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher une marque ou un produit"
            autoComplete="off"
          />
        </Reveal>
        {productLoadError && (
          <p className={styles.searchError} role="alert">
            La recherche dans les produits est indisponible. {productLoadError}
          </p>
        )}

        <p className="sr-only" aria-live="polite">
          {searching ? `${visible.length} marque${visible.length > 1 ? 's' : ''} trouvée${visible.length > 1 ? 's' : ''}` : ''}
        </p>

        {visible.length === 0 ? (
          <p className={styles.empty}>
            Aucune marque ne correspond à « {query} ». Essayez un autre nom, ou contactez un conseiller.
          </p>
        ) : (
          <ul className={styles.grid}>
            {visible.map((brand, i) => {
              const logo = getBrandLogo(brand.slug)
              const count = products?.filter((product) =>
                product.brand === brand.slug && product.businessLine === category,
              ).length
              const label = count === undefined ? 'Voir le catalogue' : `${count} produit${count === 1 ? '' : 's'}`
              return (
                <Reveal as="li" key={brand.slug} variant="scale" delay={i % 7}>
                  <Link to={`/marques/${brand.slug}`} className={styles.card} aria-label={`${brand.name}, ${label}`}>
                    <span className={styles.logo}>
                      {logo
                        ? <img src={logo} alt="" width="200" height="125" loading="lazy" decoding="async" />
                        : <span>{brand.name}</span>}
                    </span>
                    <span className={styles.count}>{label}</span>
                  </Link>
                </Reveal>
              )
            })}
          </ul>
        )}
      </Container>
    </section>
  )
}
