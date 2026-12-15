import { brands } from './brands.js'
import { company, FOUNDING_YEAR } from './company.js'

export function getYearsOfExperience(year = new Date().getFullYear()) {
  return Math.max(0, year - FOUNDING_YEAR)
}

export function getStats(companyValue = company) {
  const showrooms = (companyValue.locations ?? []).filter((location) => location.type === 'showroom')
  const showroomLabel = showrooms.length === 1 ? showrooms[0].name : 'Showrooms'
  return [
    { value: getYearsOfExperience(), label: "Années d'expérience à Madagascar" },
    { value: brands.length, label: 'Marques distribuées' },
    { value: showrooms.length, pad: 2, label: showroomLabel },
    { value: companyValue.stockReferences ?? 494, label: 'Références en stock' },
  ]
}
