import Container from '../ui/Container.jsx'
import useInView from '../../hooks/useInView.js'
import { whyUs } from '../../data/whyUs.js'
import { useSiteContent } from '../../hooks/useSiteContent.js'
import { getYearsOfExperience } from '../../data/stats.js'
import photo from '../../assets/about/why-photo.webp'
import styles from './WhyChooseUs.module.css'
import RoundPhoto from '../ui/RoundPhoto.jsx'
import wave from '../../assets/about/blue-wave.svg'
import italyTower from '../../assets/actu/italie.png'

export default function WhyChooseUs() {
  const reasons = useSiteContent('whyUs', whyUs)
  // se déclenche un peu avant d'entrer à l'écran, pour que la vague soit déjà là
  const [ref, inView] = useInView({ threshold: 0.15 })

  return (
    <section ref={ref} data-inview={inView} className={styles.why} aria-labelledby="why-title">
      <img className={styles.wave} src={wave} alt="" aria-hidden="true" decoding="async" />  
      <img className={styles.italyTower} src={italyTower} alt="" aria-hidden="true" decoding="async" />
      <Container className={styles.inner}>
        <div className={styles.content}>
          <div className={styles.introPanel}>
            <h2 id="why-title" className={`${styles.title} reveal`}>
              <span>Pourquoi</span>
              <em>nous choisir ?</em>
            </h2>
            <ul className={styles.list}>
              {reasons.map((item, i) => (
                <li key={item.title} className={`${styles.item} reveal-left`} style={{ '--i': i + 1 }}>
                  <h3 className={styles.itemTitle}>
                    <span className={styles.dot} aria-hidden="true" />
                    {i === 0 ? `${getYearsOfExperience()} ans ${item.title}` : item.title}
                  </h3>
                  <p>{item.text}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className={styles.media}>
            <RoundPhoto
                className="reveal-scale"
                style={{ '--i': 2 }}
                src={photo}
                alt="Cannoli siciliens à la pistache, citrons et biscuits sur un plateau de pierre"
            />
        </div>
      </Container>
    </section>
  )
}
