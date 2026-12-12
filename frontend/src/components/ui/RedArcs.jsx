import redLine from '../../assets/hero/red-line.svg'
import styles from './RedArcs.module.css'

export default function RedArcs() {
  return (
    <div className={styles.arcs} aria-hidden="true">
      <img className={`${styles.line} ${styles.a}`} src={redLine} alt="" decoding="async" loading="lazy" />
      <img className={`${styles.line} ${styles.b}`} src={redLine} alt="" decoding="async" loading="lazy" />
    </div>
  )
}