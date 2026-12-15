import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { FaFacebook, FaLinkedin, FaInstagram, FaTiktok, FaDiscord } from 'react-icons/fa6'
import { LuMail, LuPhone, LuMenu, LuX } from 'react-icons/lu'
import Container from '../ui/Container.jsx'
import { company as defaultCompany } from '../../data/company.js'
import { useSiteContent } from '../../hooks/useSiteContent.js'
import logo from '../../assets/logo-smie.svg'
import styles from './Header.module.css'

const leftLinks = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/qui-sommes-nous', label: 'Qui sommes-nous' },
  { to: '/produits', label: 'Nos produits' },
]
const rightLinks = [
  { to: '/troppo-buono', label: 'Troppo Buono' },
  { to: '/contact', label: 'Contact' },
  { to: '/actualites', label: 'Actualité' },
]

function NavItems({ links }) {
  return (
    <ul className={styles.list}>
      {links.map(({ to, label, end }) => (
        <li key={to}>
          <NavLink
            to={to}
            end={end}
            className={({ isActive }) => (isActive ? `${styles.link} ${styles.active}` : styles.link)}
          >
            {label}
          </NavLink>
        </li>
      ))}
    </ul>
  )
}

export default function Header() {
  const company = useSiteContent('company', defaultCompany)
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const navRef = useRef(null)
  const logoHoldTimer = useRef(null)
  const logoHoldFrame = useRef(null)
  const logoHoldActivated = useRef(false)
  const hasMeasuredIndicator = useRef(false)
  const [logoHoldStage, setLogoHoldStage] = useState('')
  const [logoHoldStyle, setLogoHoldStyle] = useState(null)
  const [indicator, setIndicator] = useState({ x: 0, y: 0, width: 0, visible: false, animated: false })

  useLayoutEffect(() => {
    const nav = navRef.current
    if (!nav) return

    const updateIndicator = () => {
      const activeLink = nav.querySelector(`.${styles.active}`)
      if (!activeLink) {
        setIndicator((current) => ({ ...current, visible: false }))
        return
      }

      const navRect = nav.getBoundingClientRect()
      const linkRect = activeLink.getBoundingClientRect()
      setIndicator({
        x: linkRect.left - navRect.left,
        y: linkRect.bottom - navRect.top - 2,
        width: linkRect.width,
        visible: true,
        animated: hasMeasuredIndicator.current,
      })
      hasMeasuredIndicator.current = true
    }

    updateIndicator()
    const observer = 'ResizeObserver' in window ? new ResizeObserver(updateIndicator) : null
    observer?.observe(nav)
    window.addEventListener('resize', updateIndicator)
    return () => {
      observer?.disconnect()
      window.removeEventListener('resize', updateIndicator)
    }
  }, [pathname])

  // Ferme le menu quand on change de page
  useEffect(() => setOpen(false), [pathname])

  useEffect(() => () => {
    window.clearTimeout(logoHoldTimer.current)
    window.cancelAnimationFrame(logoHoldFrame.current)
  }, [])

  function cancelLogoHold() {
    window.clearTimeout(logoHoldTimer.current)
    window.cancelAnimationFrame(logoHoldFrame.current)
    logoHoldTimer.current = null
    logoHoldFrame.current = null
    setLogoHoldStage('')
    setLogoHoldStyle(null)
  }

  function startLogoHold(event) {
    if (event.pointerType === 'mouse' && event.button !== 0) return
    cancelLogoHold()
    logoHoldActivated.current = false
    const bounds = event.currentTarget.getBoundingClientRect()
    setLogoHoldStyle({
      '--hold-flag-width': `${bounds.width}px`,
    })
    setLogoHoldStage('start')
    logoHoldFrame.current = window.requestAnimationFrame(() => setLogoHoldStage('expanding'))
    logoHoldTimer.current = window.setTimeout(() => {
      logoHoldActivated.current = true
      navigate('/admin')
    }, 4000)
  }

  // Bloque le scroll du fond + touche Échap quand le menu mobile est ouvert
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
    <>
      <div className={styles.topbar}>
        <Container className={styles.topbarInner}>
          <div className={styles.contacts}>
            <a href={company.phoneHref}><LuPhone aria-hidden="true" /> {company.phone}</a>
            <a href={`mailto:${company.email}`}><LuMail aria-hidden="true" /> {company.email}</a>
          </div>
          <div className={styles.socials}>
            <a href={company.socials.facebook} aria-label="Facebook"><FaFacebook /></a>
            <a href={company.socials.linkedin} aria-label="LinkedIn"><FaLinkedin /></a>
            <a href={company.socials.discord} aria-label="Discord"><FaDiscord /></a>
            <a href={company.socials.instagram} aria-label="Instagram"><FaInstagram /></a>
            <a href={company.socials.tiktok} aria-label="TikTok"><FaTiktok /></a>
          </div>
        </Container>
      </div>

      <header className={styles.header}>
        <Container className={styles.bar}>
          <Link
            to="/"
            className={`${styles.logo} ${logoHoldStage ? styles[`logoHold${logoHoldStage === 'start' ? 'Start' : 'Expanding'}`] : ''}`}
            style={logoHoldStyle}
            aria-label="SMIE, retour à l'accueil"
            onPointerDown={startLogoHold}
            onPointerUp={cancelLogoHold}
            onPointerCancel={cancelLogoHold}
            onPointerLeave={cancelLogoHold}
            onContextMenu={(event) => event.preventDefault()}
            onClick={(event) => {
              if (logoHoldActivated.current) {
                event.preventDefault()
                logoHoldActivated.current = false
              }
            }}
          >
            <img src={logo} alt="" width="64" height="64" />
          </Link>

          <button
            type="button"
            className={styles.burger}
            aria-expanded={open}
            aria-controls="main-menu"
            aria-label={open ? 'Fermer le menu' : 'Ouvrir le menu'}
            onClick={() => setOpen((o) => !o)}
          >
            {open ? <LuX size={26} /> : <LuMenu size={26} />}
          </button>

          <nav ref={navRef} id="main-menu" className={`${styles.nav} ${open ? styles.open : ''}`} aria-label="Navigation principale">
            <NavItems links={leftLinks} />
            <div className={styles.spacer} aria-hidden="true" />
            <NavItems links={rightLinks} />
            <span
              className={`${styles.indicator} ${indicator.animated ? styles.indicatorAnimated : ''}`}
              aria-hidden="true"
              style={{
                '--indicator-x': `${indicator.x}px`,
                '--indicator-y': `${indicator.y}px`,
                '--indicator-width': `${indicator.width}px`,
                opacity: indicator.visible ? 1 : 0,
              }}
            />
          </nav>
        </Container>
      </header>
    </>
  )
}
