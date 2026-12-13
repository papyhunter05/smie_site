import { db } from '../config/database.js'
import { newsTypes } from '../config/newsTypes.js'
import { HttpError } from '../utils/httpError.js'
import { requiredText } from '../utils/validation.js'

const typeLabels = new Map(newsTypes.map(({ value, label }) => [value, label]))
const fields = `id_actualite AS id, type, titre AS title, texte AS text,
  CASE WHEN image IS NULL THEN NULL ELSE '/api/actualites/' || id_actualite || '/image' END AS imageUrl,
  created_at AS createdAt`

function mapNews(row) {
  return row ? { ...row, typeLabel: typeLabels.get(row.type) ?? row.type } : null
}

export function listNews() {
  return db.prepare(`SELECT ${fields} FROM actualites ORDER BY created_at DESC, id_actualite DESC`).all().map(mapNews)
}

export function getNews(id) {
  const row = db.prepare(`SELECT ${fields} FROM actualites WHERE id_actualite = ?`).get(Number(id))
  if (!row) throw new HttpError(404, 'Actualité introuvable.')
  return mapNews(row)
}

function validateType(value) {
  const type = requiredText(value, 'type')
  if (!typeLabels.has(type)) throw new HttpError(400, 'Choisissez un type d’actualité valide.')
  return type
}

export function createNews(input) {
  const result = db.prepare('INSERT INTO actualites (type, titre, texte) VALUES (?, ?, ?)')
    .run(validateType(input.type), requiredText(input.title, 'title'), requiredText(input.text, 'text'))
  return getNews(result.lastInsertRowid)
}

export function updateNews(id, input) {
  const current = getNews(id)
  db.prepare('UPDATE actualites SET type = ?, titre = ?, texte = ? WHERE id_actualite = ?')
    .run(input.type === undefined ? current.type : validateType(input.type),
      input.title === undefined ? current.title : requiredText(input.title, 'title'),
      input.text === undefined ? current.text : requiredText(input.text, 'text'), Number(id))
  return getNews(id)
}

export function deleteNews(id) {
  getNews(id)
  db.prepare('DELETE FROM actualites WHERE id_actualite = ?').run(Number(id))
}

export function getNewsImage(id) {
  const row = db.prepare('SELECT image AS data, image_mime AS mimeType FROM actualites WHERE id_actualite = ?').get(Number(id))
  if (!row) throw new HttpError(404, 'Actualité introuvable.')
  if (!row.data) throw new HttpError(404, 'Cette actualité n’a pas d’image.')
  return row
}

export function setNewsImage(id, data, mimeType) {
  getNews(id)
  db.prepare('UPDATE actualites SET image = ?, image_mime = ? WHERE id_actualite = ?').run(data, mimeType, Number(id))
  return getNews(id)
}

export function deleteNewsImage(id) {
  getNews(id)
  db.prepare('UPDATE actualites SET image = NULL, image_mime = NULL WHERE id_actualite = ?').run(Number(id))
}
