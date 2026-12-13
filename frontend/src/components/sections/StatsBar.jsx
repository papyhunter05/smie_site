import Container from '../ui/Container.jsx'
import useCountUp from '../../hooks/useCountUp.js'
import { getStats } from '../../data/stats.js'
import { company as defaultCompany } from '../../data/company.js'
import { useSiteContent } from '../../hooks/useSiteContent.js'
import blueLine from '../../assets/blue-line.svg'
import styles from './StatsBar.module.css'

function Stat({ value, label, pad = 0 }) {
  const ref = useCountUp(value, { pad })
  const final = String(value).padStart(pad, '0')
  return (
    <li className={styles.item}>
      <div className={styles.stat}>
        <span className="sr-only">{final}</span>
        <span ref={ref} className={styles.value} aria-hidden="true">{final}</span>
        <span className={styles.label}>{label}</span>
      </div>
    </li>
  )
}

export default function StatsBar() {
  const company = useSiteContent('company', defaultCompany)
  const stats = getStats(company)
  return (
    <section className={styles.bar} aria-label="SMIE en chiffres">
      <img className={`${styles.line} ${styles.lineTop}`} src={blueLine} alt="" aria-hidden="true" decoding="async" loading="lazy" />
      <img className={`${styles.line} ${styles.lineBottom}`} src={blueLine} alt="" aria-hidden="true" decoding="async" loading="lazy" />

      <Container className={styles.content}>
        <ul className={styles.list}>
          {stats.map((s) => <Stat key={s.label} {...s} />)}
        </ul>
      </Container>
    </section>
  )
}
