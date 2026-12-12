import styles from './AdminCategoryBackdrop.module.css'

export default function AdminCategoryBackdrop({ images = [], className = '' }) {
  const availableImages = images.filter(Boolean)
  if (availableImages.length === 0) return null

  return (
    <div className={`${styles.backdrop} ${className}`} aria-hidden="true">
      {availableImages.map((image, index) => (
        <img src={image} alt="" key={`${image}-${index}`} />
      ))}
    </div>
  )
}
