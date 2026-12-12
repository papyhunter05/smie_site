import { db } from '../config/database.js'
import { HttpError } from '../utils/httpError.js'
import { requiredText } from '../utils/validation.js'

export function listMedia() {
  return db.prepare('SELECT cle AS key, mime_type AS mimeType, length(fichier) AS size, updated_at AS updatedAt FROM medias ORDER BY cle').all()
}
export function getMedia(key) {
  const row = db.prepare('SELECT cle AS key, fichier AS data, mime_type AS mimeType, updated_at AS updatedAt FROM medias WHERE cle = ?').get(key)
  if (!row) throw new HttpError(404, 'Fichier média introuvable.')
  return row
}
export function putMedia(key, data, mimeType) {
  requiredText(key, 'key')
  db.prepare(`INSERT INTO medias (cle, fichier, mime_type) VALUES (?, ?, ?)
    ON CONFLICT(cle) DO UPDATE SET fichier = excluded.fichier, mime_type = excluded.mime_type, updated_at = CURRENT_TIMESTAMP`).run(key, data, mimeType)
  return { key, mimeType, url: `/api/media/${encodeURIComponent(key)}` }
}
export function deleteMedia(key) {
  const result = db.prepare('DELETE FROM medias WHERE cle = ?').run(key)
  if (!result.changes) throw new HttpError(404, 'Fichier média introuvable.')
}
