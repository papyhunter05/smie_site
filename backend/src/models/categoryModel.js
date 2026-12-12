import { db } from '../config/database.js'
import { HttpError } from '../utils/httpError.js'
import { optionalInteger, requiredText } from '../utils/validation.js'

export function listCategories() {
  return db.prepare('SELECT id_categorie AS id, slug, nom AS name, ordre AS orderIndex FROM categories ORDER BY ordre, nom').all()
}

export function getCategory(id) {
  const category = db.prepare('SELECT id_categorie AS id, slug, nom AS name, ordre AS orderIndex FROM categories WHERE id_categorie = ?').get(id)
  if (!category) throw new HttpError(404, 'Catégorie introuvable.')
  return category
}

export function createCategory(input) {
  const result = db.prepare('INSERT INTO categories (slug, nom, ordre) VALUES (?, ?, ?)')
    .run(requiredText(input.slug, 'slug'), requiredText(input.name, 'name'), optionalInteger(input.orderIndex, 'orderIndex'))
  return getCategory(Number(result.lastInsertRowid))
}

export function updateCategory(id, input) {
  const current = getCategory(id)
  db.prepare('UPDATE categories SET slug = ?, nom = ?, ordre = ? WHERE id_categorie = ?')
    .run(input.slug === undefined ? current.slug : requiredText(input.slug, 'slug'), input.name === undefined ? current.name : requiredText(input.name, 'name'), optionalInteger(input.orderIndex, 'orderIndex', current.orderIndex), id)
  return getCategory(id)
}

export function deleteCategory(id) {
  getCategory(id)
  db.prepare('DELETE FROM categories WHERE id_categorie = ?').run(id)
}
