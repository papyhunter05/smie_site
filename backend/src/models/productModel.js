import { db } from '../config/database.js'
import { productTypes } from '../config/productTypes.js'
import { HttpError } from '../utils/httpError.js'
import { booleanInteger, optionalInteger, requiredText } from '../utils/validation.js'

const fields = `p.id_produit AS id, p.slug, p.nom AS name, p.description, p.type,
  p.featured, p.ordre AS orderIndex, p.id_marque AS brandId, m.slug AS brand,
  CASE WHEN p.type IN ('chr', 'retail') THEN 'equipment'
    WHEN p.type IS NOT NULL THEN 'food'
    WHEN m.is_alimentaire = 1 THEN 'food'
    WHEN m.is_equipement = 1 THEN 'equipment' ELSE NULL END AS businessLine,
  CASE WHEN p.photo IS NULL THEN NULL ELSE '/api/produits/' || p.id_produit || '/photo' END AS imageUrl,
  p.created_at AS createdAt, p.updated_at AS updatedAt`
const typeByValue = new Map(productTypes.map((item) => [item.value, item]))

function mapProduct(row) {
  return { ...row, featured: Boolean(row.featured), typeLabel: typeByValue.get(row.type)?.label ?? null }
}
function queryProducts(where, params) {
  return db.prepare(`SELECT ${fields} FROM produits p LEFT JOIN marques m ON m.id_marque = p.id_marque ${where} ORDER BY p.ordre, p.nom`).all(...params).map(mapProduct)
}

export function listProductTypes() { return productTypes }

export function listProducts({ type, brand, search, featured } = {}) {
  const where = []; const params = []
  if (type) { where.push('p.type = ?'); params.push(type) }
  if (brand) { where.push('m.slug = ?'); params.push(brand) }
  if (search) { where.push('(p.nom LIKE ? OR p.slug LIKE ?)'); params.push(`%${search}%`, `%${search}%`) }
  if (featured !== undefined) { where.push('p.featured = ?'); params.push(featured ? 1 : 0) }
  return queryProducts(where.length ? `WHERE ${where.join(' AND ')}` : '', params)
}

export function getProduct(idOrSlug) {
  const numeric = /^\d+$/.test(String(idOrSlug))
  const row = db.prepare(`SELECT ${fields} FROM produits p LEFT JOIN marques m ON m.id_marque = p.id_marque WHERE ${numeric ? 'p.id_produit = ?' : 'p.slug = ?'}`).get(numeric ? Number(idOrSlug) : idOrSlug)
  if (!row) throw new HttpError(404, 'Produit introuvable.')
  return mapProduct(row)
}

function resolveBrand(slug) {
  if (!slug) throw new HttpError(400, 'Une marque doit être sélectionnée.')
  const row = db.prepare('SELECT id_marque AS id, is_alimentaire AS isFood, is_equipement AS isEquipment FROM marques WHERE slug = ?').get(requiredText(slug, 'brand'))
  if (!row) throw new HttpError(400, `Marque « ${slug} » inconnue.`)
  return row
}
function validateType(type, brand) {
  const definition = typeByValue.get(type)
  if (!definition) throw new HttpError(400, 'Sélectionnez un type de produit valide.')
  const compatible = definition.businessLine === 'food' ? brand.isFood : brand.isEquipment
  if (!compatible) throw new HttpError(400, 'Ce type ne correspond pas aux secteurs de la marque sélectionnée.')
}

export function createProduct(input) {
  const brand = resolveBrand(input.brand)
  const type = requiredText(input.type, 'type')
  validateType(type, brand)
  const result = db.prepare(`INSERT INTO produits (slug, nom, description, type, id_marque, featured, ordre)
    VALUES (?, ?, ?, ?, ?, ?, ?)`).run(requiredText(input.slug, 'slug'), requiredText(input.name, 'name'),
    input.description ?? null, type, brand.id, booleanInteger(input.featured), optionalInteger(input.orderIndex, 'orderIndex'))
  return getProduct(Number(result.lastInsertRowid))
}

export function updateProduct(id, input) {
  const current = getProduct(id)
  const brand = resolveBrand(input.brand === undefined ? current.brand : input.brand)
  const type = input.type === undefined ? current.type : input.type
  if (type != null) validateType(type, brand)
  else if (input.type !== undefined) throw new HttpError(400, 'Sélectionnez un type de produit valide.')
  db.prepare(`UPDATE produits SET slug = ?, nom = ?, description = ?, type = ?, id_marque = ?, featured = ?, ordre = ?, updated_at = CURRENT_TIMESTAMP WHERE id_produit = ?`)
    .run(input.slug === undefined ? current.slug : requiredText(input.slug, 'slug'), input.name === undefined ? current.name : requiredText(input.name, 'name'),
      input.description === undefined ? current.description : input.description, type, brand.id,
      booleanInteger(input.featured, Number(current.featured)), optionalInteger(input.orderIndex, 'orderIndex', current.orderIndex), id)
  return getProduct(id)
}

export function updateProductFeatured(id, featured) {
  getProduct(id)
  db.prepare('UPDATE produits SET featured = ?, updated_at = CURRENT_TIMESTAMP WHERE id_produit = ?').run(booleanInteger(featured), id)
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
