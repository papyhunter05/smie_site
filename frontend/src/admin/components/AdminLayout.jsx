import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import {
  LuLayoutDashboard, LuTag, LuPackage, LuType, LuNewspaper, LuUsers,
  LuMenu, LuX, LuExternalLink, LuLogOut,
} from 'react-icons/lu'
import { useAuth } from '../auth/auth-context.js'
import logo from '../../assets/logo-smie.svg'
import plant from '../../assets/plant-2.svg'
import styles from './AdminLayout.module.css'

const NAV = [
  { to: '/admin', label: 'Tableau de bord', Icon: LuLayoutDashboard, end: true },
  { to: '/admin/marques', label: 'Marques', Icon: LuTag },
  { to: '/admin/produits', label: 'Produits', Icon: LuPackage },
  { to: '/admin/textes', label: 'Textes du site', Icon: LuType },
  { to: '/admin/actualites', label: 'Actualités', Icon: LuNewspaper },
  { to: '/admin/comptes', label: 'Comptes admin', Icon: LuUsers },
]

export default function AdminLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { logout } = useAuth()

  useEffect(() => setOpen(false), [pathname])

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : ''
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  return (
    <div className={styles.shell}>
      <img className={styles.backgroundPlant} src={plant} alt="" aria-hidden="true" />
      <header className={styles.topbar}>
        <button
          type="button" className={styles.burger}
          aria-expanded={open} aria-controls="sidebar"
          aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <LuX size={24} /> : <LuMenu size={24} />}
        </button>
        <span className={styles.topbarTitle}><img className={styles.topbarLogo} src={logo} alt="" /> Administration</span>
      </header>

      <aside id="sidebar" className={`${styles.sidebar} ${open ? styles.open : ''}`}>
        <div className={styles.brand}>
          <img className={styles.brandLogo} src={logo} alt="Logo SMIE" />
          <span className={styles.brandSub}>Administration</span>
        </div>

        <nav aria-label="Navigation de l’administration" className={styles.nav}>
          <ul>
            {NAV.map(({ to, label, Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to} end={end}
                  className={({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)}
                >
                  <Icon aria-hidden="true" /> {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className={styles.sidebarFooter}>
          <a className={styles.footerLink} href="/" target="_blank" rel="noopener noreferrer">
            <LuExternalLink aria-hidden="true" /> Voir le site
          </a>
          <button type="button" className={styles.footerLink} onClick={logout}>
            <LuLogOut aria-hidden="true" /> Se déconnecter
          </button>
        </div>
      </aside>

      {open && <button type="button" className={styles.overlay} aria-label="Fermer le menu" onClick={() => setOpen(false)} />}

      <main className={styles.main}>
        <div className={styles.content}>
          <Outlet />
        </div>
      </main>
    </div>
  )
}
