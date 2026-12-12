import { db } from '../config/database.js'
import { HttpError } from '../utils/httpError.js'
import { booleanInteger, optionalInteger, requiredText } from '../utils/validation.js'
import { transaction } from '../utils/transaction.js'

const fields = `m.id_marque AS id, m.slug, m.nom AS name, m.type, m.description,
  m.featured, m.ordre AS orderIndex,
  (SELECT COUNT(*) FROM produits p WHERE p.id_marque = m.id_marque) AS productCount,
  CASE WHEN m.logo IS NULL THEN NULL ELSE '/api/marques/' || m.id_marque || '/logo' END AS logoUrl`

function mapBrand(row) {
  if (!row) return null
  const categories = db.prepare(`SELECT c.id_categorie AS id, c.slug, c.nom AS name
    FROM marque_categories mc JOIN categories c USING (id_categorie)
    WHERE mc.id_marque = ? ORDER BY c.ordre, c.nom`).all(row.id)
  return {
    ...row,
    featured: Boolean(row.featured),
    categories: categories.map(({ slug }) => slug),
  }
}

export function listBrands({ category, featured } = {}) {
  let sql = `SELECT ${fields} FROM marques m`
  const where = []
  const params = []
  if (category) {
    sql += ' JOIN marque_categories mc_filter ON mc_filter.id_marque = m.id_marque JOIN categories c_filter ON c_filter.id_categorie = mc_filter.id_categorie'
    where.push('c_filter.slug = ?'); params.push(category)
  }
  if (featured !== undefined) { where.push('m.featured = ?'); params.push(featured ? 1 : 0) }
  if (where.length) sql += ` WHERE ${where.join(' AND ')}`
  sql += ' ORDER BY m.ordre, m.nom'
  return db.prepare(sql).all(...params).map(mapBrand)
}

export function getBrand(idOrSlug) {
  const numeric = /^\d+$/.test(String(idOrSlug))
  const row = db.prepare(`SELECT ${fields} FROM marques m WHERE ${numeric ? 'm.id_marque = ?' : 'm.slug = ?'}`).get(numeric ? Number(idOrSlug) : idOrSlug)
  if (!row) throw new HttpError(404, 'Marque introuvable.')
  return mapBrand(row)
}

function syncCategories(brandId, input) {
  if (input.categories === undefined) return
  if (!Array.isArray(input.categories)) throw new HttpError(400, '« categories » doit être une liste de slugs.')
  const findCategory = db.prepare('SELECT id_categorie FROM categories WHERE slug = ?')
  const relations = []
  for (const slug of input.categories) {
    const category = findCategory.get(requiredText(slug, 'categories'))
    if (!category) throw new HttpError(400, `Catégorie « ${slug} » inconnue.`)
    relations.push(category.id_categorie)
  }
  transaction(() => {
    db.prepare('DELETE FROM marque_categories WHERE id_marque = ?').run(brandId)
    const insert = db.prepare('INSERT INTO marque_categories (id_marque, id_categorie) VALUES (?, ?)')
    for (const categoryId of relations) insert.run(brandId, categoryId)
  })
}

export function createBrand(input) {
  const result = db.prepare(`INSERT INTO marques (slug, nom, type, description, featured, ordre)
    VALUES (?, ?, ?, ?, ?, ?)`).run(requiredText(input.slug, 'slug'), requiredText(input.name, 'name'), input.type ?? null,
    input.description ?? null, booleanInteger(input.featured), optionalInteger(input.orderIndex, 'orderIndex'))
  const id = Number(result.lastInsertRowid)
  syncCategories(id, input)
  return getBrand(id)
}

export function updateBrand(id, input) {
  const current = getBrand(id)
  db.prepare(`UPDATE marques SET slug = ?, nom = ?, type = ?, description = ?, featured = ?, ordre = ? WHERE id_marque = ?`)
    .run(input.slug === undefined ? current.slug : requiredText(input.slug, 'slug'), input.name === undefined ? current.name : requiredText(input.name, 'name'), input.type === undefined ? current.type : input.type,
      input.description === undefined ? current.description : input.description, booleanInteger(input.featured, Number(current.featured)), optionalInteger(input.orderIndex, 'orderIndex', current.orderIndex), id)
  syncCategories(id, input)
  return getBrand(id)
}

export function deleteBrand(id) { getBrand(id); db.prepare('DELETE FROM marques WHERE id_marque = ?').run(id) }

export function getBrandLogo(id) {
  const row = db.prepare('SELECT logo AS data, logo_mime AS mimeType FROM marques WHERE id_marque = ?').get(id)
  if (!row) throw new HttpError(404, 'Marque introuvable.')
  if (!row.data) throw new HttpError(404, 'Cette marque n’a pas de logo.')
  return row
}

export function setBrandLogo(id, data, mimeType) {
  getBrand(id)
  db.prepare('UPDATE marques SET logo = ?, logo_mime = ? WHERE id_marque = ?').run(data, mimeType, id)
}

export function removeBrandLogo(id) {
  getBrand(id)
  db.prepare('UPDATE marques SET logo = NULL, logo_mime = NULL WHERE id_marque = ?').run(id)
}
