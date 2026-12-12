import { Fragment, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { LuArrowLeft, LuArrowRight } from 'react-icons/lu'
import Container from '../ui/Container.jsx'
import Button from '../ui/Button.jsx'
import useBrands from '../../hooks/useBrands.js'
import { getBrandLogo } from '../../utils/brandLogos.js'
import brandBlob from '../../assets/brand-blob.svg'
import styles from './BrandsGrid.module.css'
import useInView from '../../hooks/useInView.js'

// Disposition en « losange » sur grand écran : nombre de logos par ligne
const ROW_PATTERN = [5, 6, 7, 6, 5]
const BREAK_AFTER = new Set(
  ROW_PATTERN.map((_, i) => ROW_PATTERN.slice(0, i + 1).reduce((a, b) => a + b, 0))
)

export default function BrandsGrid({ showBackButton = false }) {
  const { brands } = useBrands({ featured: true })
  const gridRef = useRef(null)
  const [sectionRef, inView] = useInView({ threshold: 0.05 })

  useEffect(() => {
    const grid = gridRef.current
    if (!grid) return

    const setRows = () => {
      const items = [...grid.querySelectorAll(`.${styles.item}`)]
      let row = -1
      let rowTop = Number.NaN
      let column = 0

      items.forEach((item) => {
        const top = Math.round(item.getBoundingClientRect().top)
        if (!Number.isFinite(rowTop) || Math.abs(top - rowTop) > 2) {
          row += 1
          rowTop = top
          column = 0
        }

        item.style.setProperty('--enter-x', row % 2 === 0 ? '48px' : '-48px')
        item.style.setProperty('--reveal-delay', `${300 + row * 150 + column * 55}ms`)
        column += 1
      })
    }

    setRows()
    if ('ResizeObserver' in window) {
      const observer = new ResizeObserver(setRows)
      observer.observe(grid)
      return () => observer.disconnect()
    }

    window.addEventListener('resize', setRows)
    return () => window.removeEventListener('resize', setRows)
  }, [brands.length])

  return (
    <section ref={sectionRef} data-inview={inView} className={styles.section} aria-labelledby="brands-title">
      <img className={styles.blob} src={brandBlob} alt="" aria-hidden="true" />
      <Container className={styles.inner}>
        <h2 id="brands-title" className={styles.title}>
          Les <em>marques</em> que nous <em>distribuons.</em>
        </h2>
        <p className={styles.intro}>
          Équipements professionnels et produits alimentaires : les marques, italiennes pour la plupart,
          importées et distribuées à Madagascar par SMIE. Cliquer sur une marque pour voir ses produits.
        </p>

        <ul ref={gridRef} className={styles.grid}>
          {brands.map((brand, i) => {
            const logo = getBrandLogo(brand.slug)
            return (
              <Fragment key={brand.slug}>
                <li className={styles.item}>
                  <Link to={`/marques/${brand.slug}`} className={styles.card} aria-label={brand.name}>
                    {logo
                      ? <img src={logo} alt="" width="200" height="105" loading="lazy" decoding="async" />
                      : <span>{brand.name}</span>}
                  </Link>
                </li>
                {BREAK_AFTER.has(i + 1) && i + 1 < brands.length && (
                  <li className={styles.break} aria-hidden="true" />
                )}
              </Fragment>
            )
          })}
        </ul>

        <div className={`${styles.more} ${showBackButton ? styles.moreWithBack : ''}`}>
          {showBackButton && (
            <Button to="/produits" variant="dark" icon={<LuArrowLeft aria-hidden="true" />}>
              Retour aux produits
            </Button>
          )}
          <Button to="/produits" variant="dark" icon={<LuArrowRight aria-hidden="true" />}>
            Voir toutes nos marques
          </Button>
        </div>
      </Container>
    </section>
  )
}
