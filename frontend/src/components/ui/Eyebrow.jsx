import styles from './Eyebrow.module.css'

export default function Eyebrow({ tone = 'red', className = '', children }) {
  return (
    <p className={`${styles.eyebrow} ${styles[tone]} ${className}`}>
      <span className={styles.flag} aria-hidden="true" />
      {children}
    </p>
  )
}