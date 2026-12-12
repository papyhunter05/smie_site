import { db } from '../config/database.js'
import { HttpError } from '../utils/httpError.js'
import { booleanInteger, optionalInteger, requiredText } from '../utils/validation.js'

const fields = `p.id_produit AS id, p.slug, p.nom AS name, p.description,
  p.featured, p.ordre AS orderIndex, p.id_marque AS brandId, m.slug AS brand,
  p.id_categorie AS categoryId, c.slug AS category,
  CASE WHEN p.photo IS NULL THEN NULL ELSE '/api/produits/' || p.id_produit || '/photo' END AS imageUrl,
  p.created_at AS createdAt, p.updated_at AS updatedAt`

export function listProducts({ category, brand, search, featured } = {}) {
  const where = []; const params = []
  if (category) { where.push('c.slug = ?'); params.push(category) }
  if (brand) { where.push('m.slug = ?'); params.push(brand) }
  if (search) { where.push('(p.nom LIKE ? OR p.slug LIKE ?)'); params.push(`%${search}%`, `%${search}%`) }
  if (featured !== undefined) { where.push('p.featured = ?'); params.push(featured ? 1 : 0) }
  return db.prepare(`SELECT ${fields} FROM produits p LEFT JOIN marques m ON m.id_marque = p.id_marque LEFT JOIN categories c ON c.id_categorie = p.id_categorie ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY p.ordre, p.nom`).all(...params).map((row) => ({ ...row, featured: Boolean(row.featured) }))
}

export function getProduct(idOrSlug) {
  const numeric = /^\d+$/.test(String(idOrSlug))
  const row = db.prepare(`SELECT ${fields} FROM produits p LEFT JOIN marques m ON m.id_marque = p.id_marque LEFT JOIN categories c ON c.id_categorie = p.id_categorie WHERE ${numeric ? 'p.id_produit = ?' : 'p.slug = ?'}`).get(numeric ? Number(idOrSlug) : idOrSlug)
  if (!row) throw new HttpError(404, 'Produit introuvable.')
  return { ...row, featured: Boolean(row.featured) }
}

function categoryId(slug) {
  if (slug == null || slug === '') return null
  const row = db.prepare('SELECT id_categorie FROM categories WHERE slug = ?').get(requiredText(slug, 'category'))
  if (!row) throw new HttpError(400, `Catégorie « ${slug} » inconnue.`)
  return row.id_categorie
}
function brandId(slug) {
  if (slug == null || slug === '') return null
  const row = db.prepare('SELECT id_marque FROM marques WHERE slug = ?').get(requiredText(slug, 'brand'))
  if (!row) throw new HttpError(400, `Marque « ${slug} » inconnue.`)
  return row.id_marque
}

export function createProduct(input) {
  const result = db.prepare(`INSERT INTO produits (slug, nom, description, id_marque, id_categorie, featured, ordre)
    VALUES (?, ?, ?, ?, ?, ?, ?)`).run(requiredText(input.slug, 'slug'), requiredText(input.name, 'name'),
    input.description ?? null, brandId(input.brand), categoryId(input.category), booleanInteger(input.featured), optionalInteger(input.orderIndex, 'orderIndex'))
  return getProduct(Number(result.lastInsertRowid))
}

export function updateProduct(id, input) {
  const current = getProduct(id)
  db.prepare(`UPDATE produits SET slug = ?, nom = ?, description = ?, id_marque = ?, id_categorie = ?, featured = ?, ordre = ?, updated_at = CURRENT_TIMESTAMP WHERE id_produit = ?`)
    .run(input.slug === undefined ? current.slug : requiredText(input.slug, 'slug'), input.name === undefined ? current.name : requiredText(input.name, 'name'),
      input.description === undefined ? current.description : input.description, input.brand === undefined ? current.brandId : brandId(input.brand), input.category === undefined ? current.category : categoryId(input.category),
      booleanInteger(input.featured, Number(current.featured)), optionalInteger(input.orderIndex, 'orderIndex', current.orderIndex), id)
  return getProduct(id)
}

export function deleteProduct(id) { getProduct(id); db.prepare('DELETE FROM produits WHERE id_produit = ?').run(id) }

export function getProductPhoto(id) {
  const row = db.prepare('SELECT photo AS data, photo_mime AS mimeType FROM produits WHERE id_produit = ?').get(id)
  if (!row) throw new HttpError(404, 'Produit introuvable.')
  if (!row.data) throw new HttpError(404, 'Ce produit n’a pas de photo.')
  return row
}
export function setProductPhoto(id, data, mimeType) {
  getProduct(id)
  db.prepare('UPDATE produits SET photo = ?, photo_mime = ?, updated_at = CURRENT_TIMESTAMP WHERE id_produit = ?').run(data, mimeType, id)
}
export function removeProductPhoto(id) {
  getProduct(id)
  db.prepare('UPDATE produits SET photo = NULL, photo_mime = NULL, updated_at = CURRENT_TIMESTAMP WHERE id_produit = ?').run(id)
}
