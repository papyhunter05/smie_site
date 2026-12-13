import { useEffect, useState } from 'react'
import { LuNewspaper } from 'react-icons/lu'
import Container from '../components/ui/Container.jsx'
import Reveal from '../components/ui/Reveal.jsx'
import Seo from '../components/ui/Seo.jsx'
import ContactCta from '../components/sections/ContactCta.jsx'
import chefHat from '../assets/actu/photo1.webp'
import bottle from '../assets/actu/photo2.webp'
import styles from './Actualites.module.css'

const API_BASE_URL = import.meta.env.VITE_API_URL ?? ''

export default function Actualites() {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    fetch(`${API_BASE_URL.replace(/\/$/, '')}/api/actualites`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) throw new Error('Les actualités sont momentanément indisponibles.')
        return response.json()
      })
      .then((payload) => setItems(Array.isArray(payload.data) ? payload.data : []))
      .catch((fetchError) => {
        if (fetchError.name !== 'AbortError') {
          setError(fetchError.message)
          setItems([])
        }
      })
    return () => controller.abort()
  }, [])

  return (
    <main className={styles.page}>
      <Seo
        title="Actualités | SMIE Madagascar"
        description="Nouveaux produits, événements et actualités de SMIE à Madagascar."
      />
      <section className={styles.intro}>
        <Container>
          <Reveal variant="left" className={styles.eyebrow}>La vie de SMIE</Reveal>
          <Reveal as="h1" variant="right" className={styles.title}>Nos <em>actualités</em></Reveal>
          <Reveal as="p" variant="left" className={styles.lead}>Nouveautés, événements et informations de nos équipes.</Reveal>
        </Container>
      </section>

      <section className={styles.newsSection} aria-label="Actualités SMIE">
        <Container className={styles.newsList}>
          {items === null ? (
            <p className={styles.state}>Chargement des actualités…</p>
          ) : error ? (
            <p className={styles.state} role="alert">{error}</p>
          ) : items.length === 0 ? (
            <div className={styles.emptyState}>
              <LuNewspaper aria-hidden="true" />
              <h2>Aucune actualité pour le moment</h2>
              <p>Retrouvez bientôt ici les nouveautés de SMIE.</p>
            </div>
          ) : items.map((item, index) => {
            const imageUrl = item.imageUrl ? `${API_BASE_URL.replace(/\/$/, '')}${item.imageUrl}` : ''
            const alternate = index % 2 === 1
            const typeWords = (item.typeLabel || 'Actualité').split(/\s+/)
            return (
              <Reveal
                as="article"
                variant={alternate ? 'right' : 'left'}
                className={`${styles.newsCard} ${alternate ? styles.alternate : ''}`}
                key={item.id}
              >
                <div className={styles.cardInner}>
                  <div className={styles.imageFrame}>
                    {imageUrl
                      ? <img src={imageUrl} alt="" loading="lazy" />
                      : <div className={styles.imageFallback}><LuNewspaper aria-hidden="true" /><span>SMIE</span></div>}
                  </div>
                  <div className={styles.copy}>
                    <div className={styles.typeBlock}>
                      <p className={styles.type}>
                        {typeWords.length > 1
                          ? <><span>{typeWords.slice(0, -1).join(' ')}</span><em>{typeWords.at(-1)}</em></>
                          : <span>{typeWords[0]}</span>}
                      </p>
                    </div>
                    <div className={styles.story}>
                      <h2>{item.title}</h2>
                      <p className={styles.text}>{item.text}</p>
                    </div>
                  </div>
                </div>
                <img
                  className={`${styles.decoration} ${alternate ? styles.bottleDecoration : ''}`}
                  src={alternate ? bottle : chefHat}
                  alt=""
                  aria-hidden="true"
                />
              </Reveal>
            )
          })}
        </Container>
      </section>
      <ContactCta />
    </main>
  )
}
