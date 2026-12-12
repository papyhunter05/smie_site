import styles from './AdminStats.module.css'

export default function AdminStats({ label, items }) {
  return (
    <section className={styles.grid} aria-label={label}>
      {items.map(({ key, label: itemLabel, value, icon, tone = 'blue', fill = false }) => (
        <article className={styles.card} key={key}>
          <span className={`${styles.icon} ${styles[`icon${tone[0].toUpperCase()}${tone.slice(1)}`]} ${fill ? styles.iconFill : ''}`}>
            {icon}
          </span>
          <div>
            <strong className={styles.value}>{value}</strong>
            <span className={styles.label}>{itemLabel}</span>
          </div>
        </article>
      ))}
    </section>
  )
}
