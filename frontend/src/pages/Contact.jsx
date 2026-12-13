import { useEffect, useRef, useState } from 'react'
import { FaWhatsapp } from 'react-icons/fa6'
import { LuMail, LuMapPin, LuPhone } from 'react-icons/lu'
import { useLocation } from 'react-router-dom'
import Container from '../components/ui/Container.jsx'
import Seo from '../components/ui/Seo.jsx'
import { company as defaultCompany } from '../data/company.js'
import { useSiteContent } from '../hooks/useSiteContent.js'
import plant from '../assets/plant-2.svg'
import styles from './Contact.module.css'

function getCoordinatePair(location) {
  const latitude = Number(location.latitude)
  const longitude = Number(location.longitude)
  const hasValues = String(location.latitude ?? '').trim() !== ''
    && String(location.longitude ?? '').trim() !== ''
  return hasValues && Number.isFinite(latitude) && latitude >= -90 && latitude <= 90
    && Number.isFinite(longitude) && longitude >= -180 && longitude <= 180
    ? `${latitude},${longitude}`
    : ''
}

export default function Contact() {
  const company = useSiteContent('company', defaultCompany)
  const pageLocation = useLocation()
  const mapSectionRef = useRef(null)
  const directionsRequested = new URLSearchParams(pageLocation.search).get('directions') === '1'
  const [locationResult, setLocationResult] = useState({ key: '', origin: '', error: '' })

  function handleSubmit(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const subject = String(formData.get('subject') ?? '')
    const body = [
      `Nom : ${formData.get('lastName')}`,
      `Prénom : ${formData.get('firstName')}`,
      '',
      String(formData.get('message') ?? ''),
    ].join('\n')
    const composeUrl = new URL('https://mail.google.com/mail/')
    composeUrl.searchParams.set('view', 'cm')
    composeUrl.searchParams.set('fs', '1')
    composeUrl.searchParams.set('to', company.email)
    composeUrl.searchParams.set('su', subject)
    composeUrl.searchParams.set('body', body)
    window.location.assign(composeUrl.toString())
  }

  const location = company.primaryLocation
  const destination = getCoordinatePair(location)
  const routeKey = `${pageLocation.key}:${pageLocation.search}`
  const currentLocationResult = locationResult.key === routeKey ? locationResult : null
  const routeOrigin = directionsRequested ? currentLocationResult?.origin ?? '' : ''
  const routeError = directionsRequested
    ? currentLocationResult?.error || (!destination
      ? 'Les coordonnées du showroom ne sont pas renseignées.'
      : !navigator.geolocation
        ? 'La géolocalisation n’est pas disponible dans ce navigateur.'
        : '')
    : ''
  const locating = directionsRequested && !routeOrigin && !routeError

  useEffect(() => {
    if (!directionsRequested || !destination || !navigator.geolocation) return undefined

    let active = true
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        if (!active) return
        setLocationResult({ key: routeKey, origin: `${coords.latitude},${coords.longitude}`, error: '' })
      },
      (error) => {
        if (!active) return
        setLocationResult({
          key: routeKey,
          origin: '',
          error: error.code === 1
            ? 'Autorisez la localisation dans votre navigateur pour afficher l’itinéraire depuis votre position.'
            : 'Votre position n’a pas pu être déterminée. Vérifiez les autorisations de localisation et réessayez.',
        })
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    )
    return () => { active = false }
  }, [destination, directionsRequested, routeKey])

  useEffect(() => {
    if (!directionsRequested) return
    const timer = window.setTimeout(() => {
      mapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 100)
    return () => window.clearTimeout(timer)
  }, [directionsRequested])

  const routeMapSrc = routeOrigin && destination
    ? `https://maps.google.com/maps?saddr=${encodeURIComponent(routeOrigin)}&daddr=${encodeURIComponent(destination)}&output=embed`
    : company.locationMapEmbedSrc

  return (
    <main className={styles.page}>
      <Seo
        title="Contact | SMIE Madagascar"
        description="Contactez SMIE à Madagascar pour vos produits, équipements professionnels et projets."
      />
      <section className={styles.contactSection}>
        <Container>
          <div className={styles.layout}>
            <div className={styles.formColumn}>
              <p className={styles.eyebrow}><span className={styles.flag} aria-hidden="true" /> Contact</p>
              <h1 className={styles.title}>Contactez-<em>Nous</em></h1>
              <p className={styles.intro}>
                Un produit, un équipement, un projet d’ouverture : contactez un conseiller sur WhatsApp
                ou par email, ou appelez-nous. Nous répondons du lundi au vendredi.
              </p>

              <form className={styles.form} onSubmit={handleSubmit}>
                <div className={styles.nameFields}>
                  <label className={styles.field}>
                    <span>Nom <b aria-hidden="true">*</b></span>
                    <input name="lastName" autoComplete="family-name" placeholder="Ex : RAKOTONIAINA" required />
                  </label>
                  <label className={styles.field}>
                    <span>Prénom <b aria-hidden="true">*</b></span>
                    <input name="firstName" autoComplete="given-name" placeholder="Ex : Herinavalona" required />
                  </label>
                </div>
                <label className={styles.field}>
                  <span>Objet <b aria-hidden="true">*</b></span>
                  <input
                    name="subject"
                    defaultValue={new URLSearchParams(pageLocation.search).get('subject') ?? ''}
                    required
                  />
                </label>
                <label className={styles.field}>
                  <span>Votre message <b aria-hidden="true">*</b></span>
                  <textarea name="message" rows="6" required />
                </label>
                <div className={styles.submitRow}>
                  <p className={styles.submitNote}>Gmail s’ouvrira avec votre message prérempli.</p>
                  <button className={styles.submitButton} type="submit"><LuMail aria-hidden="true" /> Envoyer</button>
                </div>
              </form>
            </div>

            <aside className={styles.contactCard} aria-label="Coordonnées de SMIE">
              <img className={styles.plant} src={plant} alt="" aria-hidden="true" />
              <div className={styles.contactActions}>
                <a className={`${styles.action} ${styles.whatsapp}`} href={company.whatsappHref} target="_blank" rel="noopener noreferrer">
                  <FaWhatsapp aria-hidden="true" />
                  <span>WhatsApp</span>
                  <small>{company.phone}</small>
                </a>
                <a className={`${styles.action} ${styles.phone}`} href={company.phoneHref}>
                  <LuPhone aria-hidden="true" />
                  <span>Téléphone</span>
                  <small>{company.phone}</small>
                </a>
              </div>
              <div className={styles.location}>
                <LuMapPin aria-hidden="true" />
                <p>
                  <strong>{location.name} :</strong> équipements et produits exposés, {company.hoursShort}.{' '}
                  <a href={company.directionsHref}>Itinéraire</a>
                </p>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      <section id="map" ref={mapSectionRef} className={styles.mapSection} aria-label="Localisation du showroom SMIE">
        {directionsRequested && (locating || routeError) && (
          <p className={styles.routeStatus} role={routeError ? 'alert' : 'status'}>
            {routeError || 'Recherche de votre position pour calculer l’itinéraire…'}
            {routeError && company.googleDirectionsHref && (
              <> <a href={company.googleDirectionsHref} target="_blank" rel="noopener noreferrer">Ouvrir Google Maps</a></>
            )}
          </p>
        )}
        {routeMapSrc
          ? <iframe
              className={styles.map}
              title={`Carte : ${location.name}`}
              src={routeMapSrc}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          : <p className={styles.mapFallback}>La localisation du showroom sera bientôt disponible.</p>}
      </section>
    </main>
  )
}
