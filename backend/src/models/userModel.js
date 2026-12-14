import { randomBytes, scryptSync, timingSafeEqual } from 'node:crypto'
import { db } from '../config/database.js'
import { HttpError } from '../utils/httpError.js'

const KEY_LENGTH = 64

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex')
  const hash = scryptSync(password, salt, KEY_LENGTH).toString('hex')
  return `scrypt:${salt}:${hash}`
}

function passwordMatches(password, stored) {
  const [algorithm, salt, hash] = String(stored ?? '').split(':')
  if (algorithm !== 'scrypt' || !salt || !hash) return false
  const expected = Buffer.from(hash, 'hex')
  const actual = scryptSync(password, salt, KEY_LENGTH)
  return expected.length === actual.length && timingSafeEqual(expected, actual)
}

function validUsername(value) {
  const username = String(value ?? '').trim()
  if (!/^[\p{L}\p{N}._ -]{3,64}$/u.test(username)) {
    throw new HttpError(400, 'L’identifiant doit contenir de 3 à 64 caractères (lettres, chiffres, espaces, point, tiret ou soulignement).')
  }
  return username
}

function validPassword(value) {
  if (typeof value !== 'string' || value.length < 8 || value.length > 256) {
    throw new HttpError(400, 'Le mot de passe doit contenir entre 8 et 256 caractères.')
  }
  return value
}

function publicUser(row) {
  return row && { id: row.id_user, username: row.username, role: row.role, createdAt: row.created_at, updatedAt: row.updated_at }
}

export function initializeDefaultAdmin() {
  if (db.prepare('SELECT COUNT(*) AS count FROM users').get().count > 0) return
  db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)').run('Smie admin', hashPassword('admin1234'))
}

export function findByUsername(username) {
  return db.prepare('SELECT * FROM users WHERE username = ? COLLATE NOCASE').get(String(username ?? '').trim())
}

export function findById(id) {
  return db.prepare('SELECT * FROM users WHERE id_user = ?').get(Number(id))
}

export function getPublicUser(id) { return publicUser(findById(id)) }

export function verifyPassword(password, storedHash) {
  return typeof password === 'string' && password.length <= 256 && passwordMatches(password, storedHash)
}

export function listUsers() {
  return db.prepare('SELECT id_user, username, role, created_at, updated_at FROM users ORDER BY username COLLATE NOCASE').all().map(publicUser)
}

export function createUser(input = {}) {
  const username = validUsername(input.username)
  const password = validPassword(input.password)
  try {
    const result = db.prepare('INSERT INTO users (username, password_hash) VALUES (?, ?)').run(username, hashPassword(password))
    return publicUser(findById(result.lastInsertRowid))
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE' || /UNIQUE constraint failed/i.test(error.message)) throw new HttpError(409, 'Cet identifiant est déjà utilisé.')
    throw error
  }
}

export function updateOwnAccount(id, input = {}) {
  const current = findById(id)
  if (!current || !verifyPassword(input.currentPassword, current.password_hash)) throw new HttpError(401, 'Mot de passe actuel incorrect.')
  const username = validUsername(input.username)
  const nextHash = input.newPassword ? hashPassword(validPassword(input.newPassword)) : current.password_hash
  try {
    db.prepare('UPDATE users SET username = ?, password_hash = ?, updated_at = CURRENT_TIMESTAMP WHERE id_user = ?').run(username, nextHash, Number(id))
  } catch (error) {
    if (error.code === 'SQLITE_CONSTRAINT_UNIQUE' || /UNIQUE constraint failed/i.test(error.message)) throw new HttpError(409, 'Cet identifiant est déjà utilisé.')
    throw error
  }
  return publicUser(findById(id))
}

export function deleteUser(id, requesterId) {
  const target = findById(id)
  if (!target) throw new HttpError(404, 'Compte introuvable.')
  if (Number(id) === Number(requesterId)) throw new HttpError(400, 'Vous ne pouvez pas supprimer le compte actuellement connecté.')
  if (db.prepare('SELECT COUNT(*) AS count FROM users').get().count <= 1) throw new HttpError(400, 'Le dernier compte administrateur ne peut pas être supprimé.')
  db.prepare('DELETE FROM users WHERE id_user = ?').run(Number(id))
}
