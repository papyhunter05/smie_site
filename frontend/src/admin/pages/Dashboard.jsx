import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { LuTag, LuPackage, LuType, LuImage, LuNewspaper } from 'react-icons/lu'
import { api, asList } from '../api/client.js'
import PageHeader from '../components/PageHeader.jsx'
import styles from './Dashboard.module.css'

const SECTIONS = [
  { label: 'Marques', path: '/api/marques', to: '/admin/marques', Icon: LuTag },
  { label: 'Produits', path: '/api/produits', to: '/admin/produits', Icon: LuPackage },
  { label: 'Textes du site', path: '/api/contenus', to: '/admin/textes', Icon: LuType },
  { label: 'Médias', path: '/api/media', to: '/admin/medias', Icon: LuImage },
  { label: 'Actualités', path: '/api/actualites', to: '/admin/actualites', Icon: LuNewspaper },
]

function ApiStatus() {
  const { isPending, isError } = useQuery({
    queryKey: ['health'],
    queryFn: ({ signal }) => api('/api/health', { signal }),
    retry: 0,
    refetchInterval: 30_000,
  })
  const state = isPending ? 'checking' : isError ? 'down' : 'up'
  const label = { checking: 'Vérification du serveur…', down: 'Serveur injoignable', up: 'Serveur connecté' }[state]
  return (
    <p className={`${styles.status} ${styles[state]}`} role="status">
      <span className={styles.dot} aria-hidden="true" /> {label}
    </p>
  )
}

function StatCard({ label, path, to, Icon }) {
  const { data, isPending, isError } = useQuery({
    queryKey: [path],
    queryFn: ({ signal }) => api(path, { signal }),
    select: (d) => asList(d).length,
  })
  return (
    <Link to={to} className={styles.card}>
      <span className={styles.icon}><Icon aria-hidden="true" /></span>
      <span className={styles.value}>{isPending ? '…' : isError ? '!' : data}</span>
      <span className={styles.label}>{label}</span>
    </Link>
  )
}

export default function Dashboard() {
  return (
    <>
      <PageHeader title="Tableau de bord" description="Vue d’ensemble du contenu du site." actions={<ApiStatus />} />
      <div className={styles.grid}>
        {SECTIONS.map((s) => <StatCard key={s.path} {...s} />)}
      </div>
    </>
  )
}
