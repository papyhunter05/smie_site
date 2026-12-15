import { Link } from 'react-router-dom'
import styles from './Button.module.css'

export default function Button({ to, href, variant = 'green', icon, endIcon, className = '', children, ...props }) {
  const cls = `${styles.btn} ${styles[variant]} ${className}`
  const content = (
    <>
      {icon}
      <span>{children}</span>
      {endIcon}
    </>
  )
  if (to) return <Link to={to} className={cls} {...props}>{content}</Link>
  if (href) return <a href={href} className={cls} {...props}>{content}</a>
  return <button type="button" className={cls} {...props}>{content}</button>
}
