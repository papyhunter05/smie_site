import { db } from '../config/database.js'
import { newsTypes } from '../config/newsTypes.js'
import { HttpError } from '../utils/httpError.js'
import { requiredText } from '../utils/validation.js'

const typeLabels = new Map(newsTypes.map(({ value, label }) => [value, label]))
const fields = `id_actualite AS id, type, titre AS title, texte AS text,
  (SELECT COUNT(*) FROM actualite_images i WHERE i.id_actualite = actualites.id_actualite) AS imageCount,
  created_at AS createdAt, published_at AS publishedAt`

function listImages(id) {
  return db.prepare(`SELECT id_image AS id, ordre AS orderIndex,
    '/api/actualites/' || id_actualite || '/images/' || id_image AS url
    FROM actualite_images WHERE id_actualite = ? ORDER BY ordre, id_image`).all(Number(id))
}

function mapNews(row) {
  if (!row) return null
  const images = listImages(row.id)
  return { ...row, images, imageUrl: images[0]?.url ?? null, typeLabel: typeLabels.get(row.type) ?? row.type }
}

export function listNews() {
  return db.prepare(`SELECT ${fields} FROM actualites ORDER BY published_at DESC, id_actualite DESC`).all().map(mapNews)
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

function validatePublishedAt(value) {
  const date = new Date(requiredText(value, 'publishedAt'))
  if (Number.isNaN(date.getTime())) throw new HttpError(400, 'La date de publication est invalide.')
  return date.toISOString()
}

export function createNews(input) {
  const result = db.prepare('INSERT INTO actualites (type, titre, texte, published_at) VALUES (?, ?, ?, ?)')
    .run(validateType(input.type), requiredText(input.title, 'title'), requiredText(input.text, 'text'),
      input.publishedAt === undefined ? new Date().toISOString() : validatePublishedAt(input.publishedAt))
  return getNews(result.lastInsertRowid)
}

export function updateNews(id, input) {
  const current = getNews(id)
  db.prepare('UPDATE actualites SET type = ?, titre = ?, texte = ?, published_at = ? WHERE id_actualite = ?')
    .run(input.type === undefined ? current.type : validateType(input.type),
      input.title === undefined ? current.title : requiredText(input.title, 'title'),
      input.text === undefined ? current.text : requiredText(input.text, 'text'),
      input.publishedAt === undefined ? current.publishedAt : validatePublishedAt(input.publishedAt), Number(id))
  return getNews(id)
}

export function deleteNews(id) {
  getNews(id)
  db.prepare('DELETE FROM actualites WHERE id_actualite = ?').run(Number(id))
}

export function getNewsImage(id) {
  getNews(id)
  const row = db.prepare('SELECT image AS data, image_mime AS mimeType FROM actualite_images WHERE id_actualite = ? ORDER BY ordre, id_image LIMIT 1').get(Number(id))
  if (!row) throw new HttpError(404, 'Cette actualité n’a pas d’image.')
  return row
}

export function getNewsImageById(id, imageId) {
  getNews(id)
  const row = db.prepare('SELECT image AS data, image_mime AS mimeType FROM actualite_images WHERE id_actualite = ? AND id_image = ?')
    .get(Number(id), Number(imageId))
  if (!row) throw new HttpError(404, 'Image introuvable.')
  return row
}

export function addNewsImage(id, data, mimeType) {
  getNews(id)
  const count = db.prepare('SELECT COUNT(*) AS count FROM actualite_images WHERE id_actualite = ?').get(Number(id)).count
  if (count >= 5) throw new HttpError(400, 'Une actualité ne peut pas avoir plus de 5 photos.')
  db.prepare('INSERT INTO actualite_images (id_actualite, image, image_mime, ordre) VALUES (?, ?, ?, ?)')
    .run(Number(id), data, mimeType, count)
  return getNews(id)
}

export function setNewsImage(id, data, mimeType) {
  getNews(id)
  const first = db.prepare('SELECT id_image AS id FROM actualite_images WHERE id_actualite = ? ORDER BY ordre, id_image LIMIT 1').get(Number(id))
  if (!first) return addNewsImage(id, data, mimeType)
  db.prepare('UPDATE actualite_images SET image = ?, image_mime = ? WHERE id_image = ?').run(data, mimeType, first.id)
  return getNews(id)
}

export function deleteNewsImage(id) {
  getNews(id)
  db.prepare('DELETE FROM actualite_images WHERE id_actualite = ?').run(Number(id))
}

export function deleteNewsImageById(id, imageId) {
  getNews(id)
  const result = db.prepare('DELETE FROM actualite_images WHERE id_actualite = ? AND id_image = ?').run(Number(id), Number(imageId))
  if (!result.changes) throw new HttpError(404, 'Image introuvable.')
}
