import { useEffect, useRef } from 'react'
import { LuCheck, LuTriangleAlert, LuX } from 'react-icons/lu'
import styles from './AdminToast.module.css'

export default function AdminToast({ type = 'success', message, event, onDismiss }) {
  const dismissRef = useRef(onDismiss)

  useEffect(() => { dismissRef.current = onDismiss }, [onDismiss])

  useEffect(() => {
    if (!message) return undefined
    const timeout = window.setTimeout(() => dismissRef.current?.(), 4000)
    return () => window.clearTimeout(timeout)
  }, [event, message])

  if (!message) return null
  const isError = type === 'error'
  const Icon = isError ? LuTriangleAlert : LuCheck

  return (
    <div className={`${styles.toast} ${isError ? styles.error : styles.success}`} role={isError ? 'alert' : 'status'}>
      <Icon className={styles.icon} aria-hidden="true" />
      <p>{message}</p>
      <button type="button" aria-label="Fermer la notification" onClick={onDismiss}>
        <LuX aria-hidden="true" />
      </button>
    </div>
  )
}
