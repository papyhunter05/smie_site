export const FOUNDING_YEAR = 1994

export const company = {
  name: 'SMIE Sarl',
  stockReferences: 494,
  email: 'commercial@smie.mg',
  phone: '+261 32 07 179 52',
  openingHours: {
    openDays: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi'],
    opensAt: '08:00',
    closesAt: '17:30',
  },
  locations: [
    {
      id: 'morarano',
      type: 'showroom',
      name: 'Showroom à Morarano Alarobia',
      address: ['Immeuble STTA, Morarano Alarobia', '101 Antananarivo, Madagascar'],
      latitude: '-18.87476',
      longitude: '47.513509',
      mapEmbedSrc: '',
    },
  ],
  legal: 'NIF 1000003122 · STAT 46101 11 1994 0 1000 · RCS Antananarivo 2008 B 00465',
  socials: { facebook: '#', linkedin: '#', instagram: '#', tiktok: '#', discord: '#' },
}

const WEEKDAYS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']
function displayDays(days) {
  if (days.length === 5 && days.every((day, index) => day === WEEKDAYS[index])) return 'du lundi au vendredi'
  if (days.length === 7 && days.every((day, index) => day === WEEKDAYS[index])) return 'tous les jours'
  return days.length ? days.map((day) => `le ${day}`).join(' et ') : ''
}
function displayTime(value) {
  const [hour = '00', minute = '00'] = String(value ?? '').split(':')
  return `${Number(hour)} h ${minute.padStart(2, '0')}`
}
function deriveSchedule(schedule, legacyFull = '', legacyShort = '') {
  if (!schedule?.opensAt || !schedule?.closesAt || !Array.isArray(schedule.openDays)) {
    return { hours: legacyFull, hoursShort: legacyShort }
  }
  const daysText = displayDays(schedule.openDays)
  const openRange = `de ${displayTime(schedule.opensAt)} à ${displayTime(schedule.closesAt)}`
  const closedDays = WEEKDAYS.filter((day) => !schedule.openDays.includes(day))
  const closedText = closedDays.length ? ` Fermé ${closedDays.map((day) => `le ${day}`).join(' et ')}.` : ''
  return {
    hoursShort: `${daysText} ${openRange}`.trim(),
    hours: `${daysText ? daysText[0].toUpperCase() + daysText.slice(1) : ''}, ${openRange}.${closedText}`.trim(),
  }
}
function phoneDigits(value = '') {
  return String(value).replace(/\D/g, '')
}

export function getCompanyView(value = company) {
  const locations = Array.isArray(value.locations) ? value.locations : [{
    id: 'morarano', type: 'showroom', name: 'Showroom à Morarano Alarobia',
    address: Array.isArray(value.address) ? value.address : [], mapEmbedSrc: value.mapEmbedSrc ?? '',
  }]
  const primaryLocation = locations[0] ?? { id: 'main', type: 'showroom', name: 'SMIE', address: [] }
  const schedule = deriveSchedule(value.openingHours, value.hours, value.hoursShort)
  const digits = phoneDigits(value.phone)
  const latitude = Number(primaryLocation.latitude)
  const longitude = Number(primaryLocation.longitude)
  const hasCoordinateValues = String(primaryLocation.latitude ?? '').trim() !== ''
    && String(primaryLocation.longitude ?? '').trim() !== ''
  const hasCoordinates = hasCoordinateValues && Number.isFinite(latitude) && latitude >= -90 && latitude <= 90
    && Number.isFinite(longitude) && longitude >= -180 && longitude <= 180
  const mapQuery = hasCoordinates
    ? `${latitude},${longitude}`
    : primaryLocation.address?.join(', ') ?? ''
  const mapsQuery = encodeURIComponent(mapQuery)
  const storedMapEmbedSrc = primaryLocation.mapEmbedSrc || value.mapEmbedSrc || ''
  const locationMapEmbedSrc = hasCoordinates
    ? `https://maps.google.com/maps?q=${mapsQuery}&z=16&output=embed`
    : storedMapEmbedSrc || (mapsQuery ? `https://maps.google.com/maps?q=${mapsQuery}&z=16&output=embed` : '')
  const googleDirectionsHref = mapsQuery
    ? `https://www.google.com/maps/dir/?api=1&destination=${mapsQuery}&travelmode=driving`
    : ''
  return {
    ...value,
    address: primaryLocation.address ?? [],
    hours: schedule.hours,
    hoursShort: schedule.hoursShort,
    phoneHref: digits ? `tel:+${digits}` : '',
    whatsappHref: digits ? `https://wa.me/${digits}` : '',
    directionsHref: mapsQuery ? '/contact?directions=1#map' : '/contact#map',
    googleDirectionsHref,
    mapEmbedSrc: storedMapEmbedSrc,
    locationMapEmbedSrc,
    primaryLocation,
  }
}
