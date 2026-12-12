import { db } from '../config/database.js'
import { HttpError } from '../utils/httpError.js'
import { requiredText } from '../utils/validation.js'

function decode(row) {
  if (!row) return null
  return { key: row.cle, value: JSON.parse(row.valeur), updatedAt: row.updated_at }
}
export function listContent() { return db.prepare('SELECT cle, valeur, updated_at FROM contenus ORDER BY cle').all().map(decode) }
export function getContent(key) {
  const row = db.prepare('SELECT cle, valeur, updated_at FROM contenus WHERE cle = ?').get(key)
  if (!row) throw new HttpError(404, 'Contenu introuvable.')
  return decode(row)
}
export function upsertContent(key, value) {
  requiredText(key, 'key')
  const json = JSON.stringify(value)
  if (json === undefined) throw new HttpError(400, 'Le contenu doit être une valeur JSON valide.')
  db.prepare(`INSERT INTO contenus (cle, valeur) VALUES (?, ?) ON CONFLICT(cle) DO UPDATE SET valeur = excluded.valeur, updated_at = CURRENT_TIMESTAMP`).run(key, json)
  return getContent(key)
}
export function deleteContent(key) {
  const result = db.prepare('DELETE FROM contenus WHERE cle = ?').run(key)
  if (!result.changes) throw new HttpError(404, 'Contenu introuvable.')
}
