import { LuLayoutGrid, LuList } from 'react-icons/lu'
import styles from './AdminViewToggle.module.css'

const views = [
  { value: 'list', label: 'Affichage en liste', icon: LuList },
  { value: 'grid', label: 'Affichage en grille', icon: LuLayoutGrid },
]

export default function AdminViewToggle({ value, onChange }) {
  return (
    <div className={styles.toggle} role="group" aria-label="Mode d’affichage">
      {views.map(({ value: view, label, icon: Icon }) => (
        <button
          className={value === view ? styles.active : ''}
          key={view}
          type="button"
          aria-label={label}
          aria-pressed={value === view}
          title={label}
          onClick={() => onChange(view)}
        >
          <Icon aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}
