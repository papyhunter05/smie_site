import { LuStar } from 'react-icons/lu'
import styles from './AdminFeaturedToggle.module.css'

export default function AdminFeaturedToggle({
  featured,
  name,
  activeLabel,
  inactiveLabel,
  onClick,
  disabled = false,
  variant = 'inline',
}) {
  const actionLabel = featured ? activeLabel : inactiveLabel

  return (
    <button
      className={`${styles.toggle} ${styles[variant]} ${featured ? styles.active : ''}`}
      type="button"
      aria-label={`${actionLabel} ${name}`}
      aria-pressed={featured}
      title={`${actionLabel} ${name}`}
      disabled={disabled}
      onClick={onClick}
    >
      <LuStar aria-hidden="true" />
    </button>
  )
}
