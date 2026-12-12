import { useState } from 'react'
import { LuImage } from 'react-icons/lu'
import styles from './AdminImage.module.css'

export default function AdminImage({ src, alt, className = '', fit = 'contain' }) {
  const [failedSrc, setFailedSrc] = useState('')

  return (
    <div className={`${styles.media} ${className}`}>
      {src && failedSrc !== src
        ? (
          <img
            className={fit === 'cover' ? styles.cover : styles.contain}
            src={src}
            alt={alt}
            onError={() => setFailedSrc(src)}
          />
        )
        : <LuImage aria-hidden="true" />}
    </div>
  )
}
