import { HttpError } from './httpError.js'

export function requireObject(value, label = 'Le corps') {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new HttpError(400, `${label} doit être un objet JSON.`)
  }
  return value
}

export function requiredText(value, field) {
  if (typeof value !== 'string' || !value.trim()) {
    throw new HttpError(400, `Le champ « ${field} » est obligatoire.`)
  }
  return value.trim()
}

export function optionalInteger(value, field, fallback = 0) {
  if (value === undefined || value === null || value === '') return fallback
  const number = Number(value)
  if (!Number.isInteger(number)) throw new HttpError(400, `Le champ « ${field} » doit être un entier.`)
  return number
}

export function booleanInteger(value, fallback = 0) {
  if (value === undefined) return fallback
  if (value === true || value === 1 || value === '1') return 1
  if (value === false || value === 0 || value === '0') return 0
  throw new HttpError(400, 'Une valeur booléenne est attendue.')
}
