import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { gunzipSync } from 'node:zlib'
import { db } from '../config/database.js'
import { transaction } from '../utils/transaction.js'

const snapshotPath = fileURLToPath(new URL('../data/current-site-seed.json.gz', import.meta.url))
const snapshot = JSON.parse(gunzipSync(readFileSync(snapshotPath)).toString('utf8'))
const blob = (value) => value == null ? null : Buffer.from(value, 'base64')

transaction(() => {
  const insertBrand = db.prepare(`INSERT OR IGNORE INTO marques
    (id_marque, slug, nom, is_alimentaire, is_equipement, logo, logo_mime, description, featured, ordre)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
  for (const row of snapshot.brands) insertBrand.run(
    row.id_marque, row.slug, row.nom, row.is_alimentaire, row.is_equipement,
    blob(row.logo), row.logo_mime, row.description, row.featured, row.ordre,
  )

  const insertProduct = db.prepare(`INSERT OR IGNORE INTO produits
    (id_produit, slug, nom, description, photo, photo_mime, type, id_marque, featured, ordre, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`)
  for (const row of snapshot.products) insertProduct.run(
    row.id_produit, row.slug, row.nom, row.description, blob(row.photo), row.photo_mime,
    row.type, row.id_marque, row.featured, row.ordre, row.created_at, row.updated_at,
  )

  const insertContent = db.prepare('INSERT OR IGNORE INTO contenus (cle, valeur, updated_at) VALUES (?, ?, ?)')
  for (const row of snapshot.content) insertContent.run(row.cle, row.valeur, row.updated_at)

  const insertMedia = db.prepare('INSERT OR IGNORE INTO medias (cle, fichier, mime_type, updated_at) VALUES (?, ?, ?, ?)')
  for (const row of snapshot.media) insertMedia.run(row.cle, blob(row.fichier), row.mime_type, row.updated_at)

  const insertNews = db.prepare(`INSERT OR IGNORE INTO actualites
    (id_actualite, type, titre, texte, created_at, published_at) VALUES (?, ?, ?, ?, ?, ?)`)
  for (const row of snapshot.news) insertNews.run(
    row.id_actualite, row.type, row.titre, row.texte, row.created_at, row.published_at,
  )

  const insertNewsImage = db.prepare(`INSERT OR IGNORE INTO actualite_images
    (id_image, id_actualite, image, image_mime, ordre, created_at) VALUES (?, ?, ?, ?, ?, ?)`)
  for (const row of snapshot.newsImages) insertNewsImage.run(
    row.id_image, row.id_actualite, blob(row.image), row.image_mime, row.ordre, row.created_at,
  )
})

console.log(`Seed terminé : ${snapshot.brands.length} marques, ${snapshot.products.length} produits, ${snapshot.news.length} actualités et leurs médias.`)
