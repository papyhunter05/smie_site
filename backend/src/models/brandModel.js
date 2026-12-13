import { db } from '../config/database.js'
import { HttpError } from '../utils/httpError.js'
import { booleanInteger, optionalInteger, requiredText } from '../utils/validation.js'

const fields = `m.id_marque AS id, m.slug, m.nom AS name, m.is_alimentaire AS isAlimentaire,
  m.is_equipement AS isEquipement, m.description, m.featured, m.ordre AS orderIndex,
  (SELECT COUNT(*) FROM produits p WHERE p.id_marque = m.id_marque) AS productCount,
  CASE WHEN m.logo IS NULL THEN NULL ELSE '/api/marques/' || m.id_marque || '/logo' END AS logoUrl`

function mapBrand(row) {
  return row && { ...row, isAlimentaire: Boolean(row.isAlimentaire), isEquipement: Boolean(row.isEquipement), featured: Boolean(row.featured) }
}

export function listBrands({ businessLine, featured } = {}) {
  const line = businessLine
  const where = []; const params = []
  if (line === 'food') where.push('m.is_alimentaire = 1')
  else if (line === 'equipment') where.push('m.is_equipement = 1')
  else if (line) throw new HttpError(400, 'Secteur inconnu.')
  if (featured !== undefined) { where.push('m.featured = ?'); params.push(featured ? 1 : 0) }
  return db.prepare(`SELECT ${fields} FROM marques m ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY m.ordre, m.nom`).all(...params).map(mapBrand)
}

export function getBrand(idOrSlug) {
  const numeric = /^\d+$/.test(String(idOrSlug))
  const row = db.prepare(`SELECT ${fields} FROM marques m WHERE ${numeric ? 'm.id_marque = ?' : 'm.slug = ?'}`).get(numeric ? Number(idOrSlug) : idOrSlug)
  if (!row) throw new HttpError(404, 'Marque introuvable.')
  return mapBrand(row)
}

function brandFlags(input, current) {
  const flags = {
    isAlimentaire: input.isAlimentaire === undefined ? Number(current?.isAlimentaire ?? 0) : booleanInteger(input.isAlimentaire),
    isEquipement: input.isEquipement === undefined ? Number(current?.isEquipement ?? 0) : booleanInteger(input.isEquipement),
  }
  if (!flags.isAlimentaire && !flags.isEquipement) throw new HttpError(400, 'Une marque doit appartenir à au moins un secteur.')
  return flags
}

export function createBrand(input) {
  const flags = brandFlags(input)
  const result = db.prepare(`INSERT INTO marques (slug, nom, is_alimentaire, is_equipement, description, featured, ordre)
    VALUES (?, ?, ?, ?, ?, ?, ?)`).run(requiredText(input.slug, 'slug'), requiredText(input.name, 'name'), flags.isAlimentaire,
    flags.isEquipement, input.description ?? null, booleanInteger(input.featured), optionalInteger(input.orderIndex, 'orderIndex'))
  return getBrand(Number(result.lastInsertRowid))
}

export function updateBrand(id, input) {
  const current = getBrand(id)
  const flags = brandFlags(input, current)
  const incompatible = db.prepare(`SELECT COUNT(*) AS count FROM produits WHERE id_marque = ? AND type IS NOT NULL AND
    ((type IN ('chr', 'retail') AND ? = 0) OR (type NOT IN ('chr', 'retail') AND ? = 0))`).get(id, flags.isEquipement, flags.isAlimentaire).count
  if (incompatible) throw new HttpError(409, 'Cette marque possède des produits dont le type ne correspondrait plus à ses secteurs.')
  db.prepare(`UPDATE marques SET slug = ?, nom = ?, is_alimentaire = ?, is_equipement = ?, description = ?, featured = ?, ordre = ? WHERE id_marque = ?`)
    .run(input.slug === undefined ? current.slug : requiredText(input.slug, 'slug'), input.name === undefined ? current.name : requiredText(input.name, 'name'),
      flags.isAlimentaire, flags.isEquipement, input.description === undefined ? current.description : input.description,
      booleanInteger(input.featured, Number(current.featured)), optionalInteger(input.orderIndex, 'orderIndex', current.orderIndex), id)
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
