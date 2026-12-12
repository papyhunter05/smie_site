import RedArcs from './RedArcs.jsx'
import styles from './RoundPhoto.module.css'

export default function RoundPhoto({ src, alt, className = '', style }) {
  return (
    <div className={`${styles.wrap} ${className}`} style={style}>
      <img className={styles.photo} src={src} alt={alt} width="800" height="776" loading="lazy" decoding="async" />
      <RedArcs />
    </div>
  )
}