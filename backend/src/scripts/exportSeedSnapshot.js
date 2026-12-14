import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { db } from '../config/database.js'

const snapshotPath = fileURLToPath(new URL('../data/current-site-seed.json.gz', import.meta.url))
const queries = {
  brands: `SELECT id_marque, slug, nom, is_alimentaire, is_equipement, logo, logo_mime,
    description, featured, ordre FROM marques ORDER BY ordre, id_marque`,
  products: `SELECT id_produit, slug, nom, description, photo, photo_mime, type, id_marque,
    featured, ordre, created_at, updated_at FROM produits ORDER BY id_produit`,
  content: 'SELECT cle, valeur, updated_at FROM contenus ORDER BY cle',
  media: 'SELECT cle, fichier, mime_type, updated_at FROM medias ORDER BY cle',
  news: `SELECT id_actualite, type, titre, texte, created_at, published_at
    FROM actualites ORDER BY id_actualite`,
  newsImages: `SELECT id_image, id_actualite, image, image_mime, ordre, created_at
    FROM actualite_images ORDER BY id_actualite, ordre, id_image`,
}

const snapshot = Object.fromEntries(Object.entries(queries).map(([key, sql]) => [
  key,
  db.prepare(sql).all().map((row) => Object.fromEntries(Object.entries(row).map(([column, value]) => [
    column,
    ArrayBuffer.isView(value) ? Buffer.from(value).toString('base64') : value,
  ]))),
]))

mkdirSync(dirname(snapshotPath), { recursive: true })
writeFileSync(snapshotPath, gzipSync(Buffer.from(JSON.stringify(snapshot))))
console.log(`Instantané seed exporté : ${snapshotPath}`)
