import styles from './AdminCards.module.css'

export function AdminCard({ children, className = '', ...props }) {
  return (
    <article className={`${styles.card} ${className}`} {...props}>
      {children}
    </article>
  )
}

export function AdminCardGrid({ children, className = '', label }) {
  return (
    <section className={`${styles.grid} ${className}`} aria-label={label}>
      {children}
    </section>
  )
}

export function AdminCardActions({ children, className = '' }) {
  return <div className={`${styles.actions} ${className}`}>{children}</div>
}
