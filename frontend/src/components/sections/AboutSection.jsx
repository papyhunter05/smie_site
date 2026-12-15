import Container from '../ui/Container.jsx'
import photo from '../../assets/about/about-photo.webp'
import { about as defaultAbout } from '../../data/about.js'
import { useSiteContent } from '../../hooks/useSiteContent.js'
import siteAssetUrl from '../../utils/siteAssetUrl.js'
import styles from './AboutSection.module.css'
import RoundPhoto from '../ui/RoundPhoto.jsx'
import useInView from '../../hooks/useInView.js'

const fallbackAbout = {
  ...defaultAbout,
  image: { ...defaultAbout.image, src: photo },
}

export default function AboutSection({ titleAs = 'h2' }) {
  const content = useSiteContent('about', fallbackAbout)
  const [ref, inView] = useInView({ threshold: 0.15 })
  const Title = titleAs
  const Subtitle = titleAs === 'h1' ? 'h2' : 'h3'

  return (
    <section ref={ref} data-inview={inView} className={styles.about} aria-labelledby="about-title">
      <Container className={styles.inner}>
        <div className={styles.media}>
            <RoundPhoto
                className="reveal-scale"
                src={siteAssetUrl(content.image.src)}
                alt={content.image.alt}
            />
        </div>

        <div className={styles.text}>
          <div className={styles.introPanel}>
            <Title id="about-title" className={`${styles.title} reveal`} style={{ '--i': 1 }}>
              {content.title}<em>{content.titleHighlight}</em>
            </Title>
            <Subtitle className={`${styles.subtitle} reveal`} style={{ '--i': 2 }}>
              {content.subtitle}
            </Subtitle>
            {content.paragraphs.map((paragraph, index) => (
              <p className="reveal" style={{ '--i': index + 3 }} key={`${index}-${paragraph.slice(0, 24)}`}>
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </Container>
    </section>
  )
}
