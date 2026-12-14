import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { LuCalendarDays, LuChevronLeft, LuChevronRight, LuNewspaper } from 'react-icons/lu'
import Container from '../components/ui/Container.jsx'
import Reveal from '../components/ui/Reveal.jsx'
import Seo from '../components/ui/Seo.jsx'
import ContactCta from '../components/sections/ContactCta.jsx'
import madagascarFlag from '../assets/actu/mada.png'
import italyFlag from '../assets/actu/italie.png'
import styles from './Actualites.module.css'

const API_BASE_URL = import.meta.env.VITE_API_URL ?? ''

function formatNewsDate(value) {
  if (!value) return ''
  const date = new Date(value.includes('T') ? value : `${value.replace(' ', 'T')}Z`)
            return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }).format(date)
}

function NewsPhotoGallery({ item }) {
  const photos = item.images?.length
    ? item.images
    : item.imageUrl ? [{ id: 'primary', url: item.imageUrl }] : []
  const [activeIndex, setActiveIndex] = useState(0)
  const [touchStartX, setTouchStartX] = useState(null)

  if (!photos.length) {
    return <div className={styles.imageFallback}><LuNewspaper aria-hidden="true" /><span>SMIE</span></div>
  }

  const activePhoto = photos[activeIndex % photos.length]
  const photoSrc = `${API_BASE_URL.replace(/\/$/, '')}${activePhoto.url}`

  return (
    <>
      <img
        className={styles.galleryMainImage}
        src={photoSrc}
        alt={`${item.title} — photo ${activeIndex + 1} sur ${photos.length}`}
        loading="lazy"
        onTouchStart={(event) => setTouchStartX(event.changedTouches[0].clientX)}
        onTouchEnd={(event) => {
          if (touchStartX === null || photos.length < 2) return
          const distance = event.changedTouches[0].clientX - touchStartX
          if (Math.abs(distance) > 40) setActiveIndex((index) => (index + (distance < 0 ? 1 : -1) + photos.length) % photos.length)
          setTouchStartX(null)
        }}
      />
      {photos.length > 1 && (
        <div className={styles.galleryControls} role="group" aria-label={`Photos de ${item.title}`}>
          <button
            className={styles.galleryArrow}
            type="button"
            aria-label="Photo précédente"
            onClick={() => setActiveIndex((index) => (index - 1 + photos.length) % photos.length)}
          >
            <LuChevronLeft aria-hidden="true" />
          </button>
          <div className={styles.galleryThumbnails}>
            {photos.map((photo, index) => (
              <button
                className={`${styles.galleryDot} ${index === activeIndex ? styles.galleryDotActive : ''}`}
                type="button"
                key={photo.id ?? photo.url}
                aria-label={`Afficher la photo ${index + 1}`}
                aria-pressed={index === activeIndex}
                onClick={() => setActiveIndex(index)}
              />
            ))}
          </div>
          <button
            className={styles.galleryArrow}
            type="button"
            aria-label="Photo suivante"
            onClick={() => setActiveIndex((index) => (index + 1) % photos.length)}
          >
            <LuChevronRight aria-hidden="true" />
          </button>
        </div>
      )}
    </>
  )
}

export default function Actualites() {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const timelineRef = useRef(null)
  const entryRefs = useRef(new Map())
  const [timelineLayout, setTimelineLayout] = useState({ positions: [], height: 0 })

  useLayoutEffect(() => {
    if (!items?.length) return undefined

    function measureTimeline() {
      const metrics = items.map((item) => {
        const entry = entryRefs.current.get(item.id)
        const card = entry?.querySelector('article')
        const title = card?.querySelector('h2')
        if (!entry || !card || !title) return { height: 0, titleOffset: 0 }
        return {
          height: card.offsetHeight,
          titleOffset: title.getBoundingClientRect().top - card.getBoundingClientRect().top,
        }
      })
      const positions = []
      const gap = 32
      metrics.forEach((metric, index) => {
        const afterPreviousTitle = index === 0 ? 0 : positions[index - 1] + metrics[index - 1].titleOffset
        const afterSameSideCard = index < 2 ? 0 : positions[index - 2] + metrics[index - 2].height + gap
        positions.push(Math.max(afterPreviousTitle, afterSameSideCard))
      })
      const height = Math.max(0, ...positions.map((top, index) => top + metrics[index].height))
      setTimelineLayout((current) => (
        current.height === height && current.positions.length === positions.length
          && current.positions.every((top, index) => top === positions[index])
          ? current
          : { positions, height }
      ))
    }

    measureTimeline()
    const observer = 'ResizeObserver' in window ? new ResizeObserver(measureTimeline) : null
    if (observer) {
      items.forEach((item) => {
        const card = entryRefs.current.get(item.id)?.querySelector('article')
        if (card) observer.observe(card)
      })
    } else {
      window.addEventListener('resize', measureTimeline)
    }
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', measureTimeline)
    }
  }, [items])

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
      <div className={styles.pageDecorations} aria-hidden="true">
        <img className={styles.madagascarFlag} src={madagascarFlag} alt="" />
        <img className={styles.italyFlag} src={italyFlag} alt="" />
      </div>
      <Seo
        title="Actualités | SMIE Madagascar"
        description="Nouveaux produits, événements et actualités de SMIE à Madagascar."
      />
      <section className={styles.intro}>
        <Container>
          <Reveal threshold={0.1} variant="left" className={styles.eyebrow}>La vie de SMIE</Reveal>
          <Reveal threshold={0.1} as="h1" variant="right" className={styles.title}>Nos <em>actualités</em></Reveal>
          <Reveal threshold={0.1} as="p" variant="left" className={styles.lead}>Nouveautés, événements et informations de nos équipes.</Reveal>
        </Container>
      </section>

      <section className={styles.newsSection} aria-label="Actualités SMIE">
        <Container className={styles.newsList} ref={timelineRef} style={{ height: timelineLayout.height || undefined }}>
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
            const alternate = index % 2 === 1
            const typeWords = (item.typeLabel || 'Actualité').split(/\s+/)
            return (
              <div
                className={`${styles.newsEntry} ${alternate ? styles.newsEntryRight : styles.newsEntryLeft}`}
                key={item.id}
                ref={(element) => {
                  if (element) entryRefs.current.set(item.id, element)
                  else entryRefs.current.delete(item.id)
                }}
                style={{ top: timelineLayout.positions[index] ?? 0 }}
              >
                {formatNewsDate(item.publishedAt ?? item.createdAt) && (
                  <time className={styles.newsDate} dateTime={item.publishedAt ?? item.createdAt}>
                    <LuCalendarDays aria-hidden="true" />
                    {formatNewsDate(item.publishedAt ?? item.createdAt)}
                  </time>
                )}
                <Reveal
                  as="article"
                  threshold={0.1}
                  variant={alternate ? 'right' : 'left'}
                  className={`${styles.newsCard} ${styles.newsCardCompact}`}
                >
                <div className={styles.cardInner}>
                  <div className={styles.imageFrame}>
                    <NewsPhotoGallery item={item} />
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
                </Reveal>
              </div>
            )
          })}
        </Container>
      </section>
      <ContactCta />
    </main>
  )
}
