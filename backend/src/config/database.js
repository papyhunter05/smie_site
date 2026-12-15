import { mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { DatabaseSync } from 'node:sqlite'

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..')
const databasePath = resolve(projectRoot, process.env.DATABASE_PATH || './data/smie.sqlite')
mkdirSync(dirname(databasePath), { recursive: true })

export const db = new DatabaseSync(databasePath)
db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;')

db.exec(`
  CREATE TABLE IF NOT EXISTS marques (
    id_marque INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    nom TEXT NOT NULL,
    is_alimentaire INTEGER NOT NULL DEFAULT 0 CHECK (is_alimentaire IN (0, 1)),
    is_equipement INTEGER NOT NULL DEFAULT 0 CHECK (is_equipement IN (0, 1)),
    logo BLOB,
    logo_mime TEXT,
    description TEXT,
    featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)),
    ordre INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS produits (
    id_produit INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    nom TEXT NOT NULL,
    description TEXT,
    photo BLOB,
    photo_mime TEXT,
    type TEXT,
    id_marque INTEGER REFERENCES marques(id_marque) ON DELETE SET NULL,
    featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)),
    ordre INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_produits_marque ON produits(id_marque);

  CREATE TABLE IF NOT EXISTS contenus (
    id_contenu INTEGER PRIMARY KEY AUTOINCREMENT,
    cle TEXT NOT NULL UNIQUE,
    valeur TEXT NOT NULL CHECK (json_valid(valeur)),
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS medias (
    cle TEXT PRIMARY KEY,
    fichier BLOB NOT NULL,
    mime_type TEXT NOT NULL,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS actualites (
    id_actualite INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    titre TEXT NOT NULL,
    texte TEXT NOT NULL,
    image BLOB,
    image_mime TEXT,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    published_at TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_actualites_created_at ON actualites(created_at DESC);

  CREATE TABLE IF NOT EXISTS actualite_images (
    id_image INTEGER PRIMARY KEY AUTOINCREMENT,
    id_actualite INTEGER NOT NULL REFERENCES actualites(id_actualite) ON DELETE CASCADE,
    image BLOB NOT NULL,
    image_mime TEXT NOT NULL,
    ordre INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
  CREATE INDEX IF NOT EXISTS idx_actualite_images_news ON actualite_images(id_actualite, ordre, id_image);

  CREATE TABLE IF NOT EXISTS users (
    id_user INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL COLLATE NOCASE UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'admin' CHECK (role = 'admin'),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );
`)

db.exec(`INSERT INTO actualite_images (id_actualite, image, image_mime, ordre)
  SELECT n.id_actualite, n.image, n.image_mime, 0 FROM actualites n
  WHERE n.image IS NOT NULL
    AND NOT EXISTS (SELECT 1 FROM actualite_images i WHERE i.id_actualite = n.id_actualite)`)

// Migrate the former categories/join-table model without discarding product or brand data.
function tableExists(name) {
  return Boolean(db.prepare("SELECT 1 FROM sqlite_master WHERE type = 'table' AND name = ?").get(name))
}
function columnsOf(table) { return db.prepare(`PRAGMA table_info(${table})`).all().map(({ name }) => name) }
function addColumn(table, name, definition) {
  if (!columnsOf(table).includes(name)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${name} ${definition}`)
}

addColumn('users', 'updated_at', 'TEXT')
db.exec('UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE updated_at IS NULL')
addColumn('marques', 'is_alimentaire', 'INTEGER NOT NULL DEFAULT 0 CHECK (is_alimentaire IN (0, 1))')
addColumn('actualites', 'published_at', 'TEXT')
db.exec(`UPDATE actualites
  SET published_at = strftime('%Y-%m-%dT%H:%M:%fZ', created_at)
  WHERE published_at IS NULL`)
addColumn('marques', 'is_equipement', 'INTEGER NOT NULL DEFAULT 0 CHECK (is_equipement IN (0, 1))')
addColumn('produits', 'type', 'TEXT')

if (tableExists('marque_categories') && tableExists('categories')) {
  db.exec(`UPDATE marques SET
    is_alimentaire = CASE WHEN id_marque IN (
      SELECT mc.id_marque FROM marque_categories mc JOIN categories c USING (id_categorie) WHERE c.slug = 'food'
    ) THEN 1 ELSE is_alimentaire END,
    is_equipement = CASE WHEN id_marque IN (
      SELECT mc.id_marque FROM marque_categories mc JOIN categories c USING (id_categorie) WHERE c.slug = 'equipment'
    ) THEN 1 ELSE is_equipement END`)
}
if (columnsOf('marques').includes('type')) {
  db.exec(`UPDATE marques SET
    is_alimentaire = CASE WHEN lower(COALESCE(type, '')) LIKE '%food%' OR lower(COALESCE(type, '')) LIKE '%aliment%' THEN 1 ELSE is_alimentaire END,
    is_equipement = CASE WHEN lower(COALESCE(type, '')) LIKE '%equipment%' OR lower(COALESCE(type, '')) LIKE '%equip%' THEN 1 ELSE is_equipement END`)
}

if (columnsOf('produits').includes('id_categorie')) {
  db.exec(`DROP INDEX IF EXISTS idx_produits_marque; DROP INDEX IF EXISTS idx_produits_categorie;
    PRAGMA foreign_keys = OFF;
    BEGIN IMMEDIATE;
    ALTER TABLE produits RENAME TO produits_legacy_categories;
    CREATE TABLE produits (
      id_produit INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT NOT NULL UNIQUE, nom TEXT NOT NULL,
      description TEXT, photo BLOB, photo_mime TEXT, type TEXT,
      id_marque INTEGER REFERENCES marques(id_marque) ON DELETE SET NULL,
      featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)), ordre INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    INSERT INTO produits (id_produit, slug, nom, description, photo, photo_mime, id_marque, featured, ordre, created_at, updated_at)
      SELECT id_produit, slug, nom, description, photo, photo_mime, id_marque, featured, ordre, created_at, updated_at
      FROM produits_legacy_categories;
    DROP TABLE produits_legacy_categories;
    CREATE INDEX idx_produits_marque ON produits(id_marque);
    COMMIT;
    PRAGMA foreign_keys = ON;`)
}
db.exec('CREATE INDEX IF NOT EXISTS idx_produits_marque ON produits(id_marque)')

if (tableExists('marque_categories')) db.exec('DROP TABLE marque_categories')
if (tableExists('categories')) db.exec('DROP TABLE categories')
if (columnsOf('marques').includes('type')) db.exec('ALTER TABLE marques DROP COLUMN type')

function migrateContent(key, transform) {
  const row = db.prepare('SELECT valeur FROM contenus WHERE cle = ?').get(key)
  if (!row) return
  const current = JSON.parse(row.valeur)
  const next = transform(current)
  if (JSON.stringify(current) !== JSON.stringify(next)) {
    db.prepare('UPDATE contenus SET valeur = ?, updated_at = CURRENT_TIMESTAMP WHERE cle = ?').run(JSON.stringify(next), key)
  }
}

// Convert legacy content records to single-source values. Safe to run at every startup.
migrateContent('company', (value) => {
  if (value.openingHours && value.locations) return value
  const oldHours = String(value.hours ?? '')
  const normalizedHours = oldHours.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const weekdays = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche']
  const parsedDays = normalizedHours.includes('du lundi au vendredi')
    ? weekdays.slice(0, 5)
    : normalizedHours.includes('tous les jours')
      ? weekdays
      : weekdays.filter((day) => normalizedHours.includes(day) && !normalizedHours.includes(`ferme le ${day}`))
  const hourMatches = [...oldHours.matchAll(/(\d{1,2})\s*(?:h|:)\s*(\d{2})?/gi)]
  const asTime = (match, fallback) => match ? `${String(match[1]).padStart(2, '0')}:${String(match[2] ?? '00').padStart(2, '0')}` : fallback
  const legacyAddress = Array.isArray(value.address) ? value.address : []
  const next = { ...value }
  next.openingHours = value.openingHours ?? {
    openDays: parsedDays.length ? parsedDays : weekdays.slice(0, 5),
    opensAt: asTime(hourMatches[0], '08:00'),
    closesAt: asTime(hourMatches[1], '17:30'),
  }
  next.locations = value.locations ?? [{
    id: 'morarano', type: 'showroom', name: 'Showroom \u00e0 Morarano Alarobia',
    address: legacyAddress, mapEmbedSrc: value.mapEmbedSrc ?? '',
  }]
  for (const key of ['hours', 'hoursShort', 'phoneHref', 'whatsappHref', 'directionsHref', 'address', 'mapEmbedSrc']) delete next[key]
  return next
})

migrateContent('company', (value) => {
  if (!Array.isArray(value.locations)) return value
  let changed = false
  const locations = value.locations.map((location) => {
    if (!location || typeof location !== 'object' || Array.isArray(location)) return location
    const next = { ...location }
    const defaultCoordinates = location.id === 'morarano'
      ? { latitude: '-18.87476', longitude: '47.513509' }
      : { latitude: '', longitude: '' }
    for (const key of ['latitude', 'longitude']) {
      if (!Object.hasOwn(next, key)) {
        next[key] = defaultCoordinates[key]
        changed = true
      }
    }
    return next
  })
  return changed ? { ...value, locations } : value
})

migrateContent('company', (value) => Object.hasOwn(value, 'stockReferences')
  ? value
  : { ...value, stockReferences: 494 })

migrateContent('trades', (value) => Array.isArray(value)
  ? value.map(({ brandCount, brands, ...trade }) => trade)
  : value)

migrateContent('whyUs', (value) => Array.isArray(value) ? value.map((item, index) => {
  if (index !== 0) return item
  const title = String(item.title ?? '').replace(/^\s*\d+\s*ans\s*/i, '') || 'd\u2019exp\u00e9rience'
  let text = String(item.text ?? '').replace(/^Depuis\s+\d{4},?\s*/i, '')
  if (text) text = text[0].toLocaleUpperCase('fr') + text.slice(1)
  return { ...item, title, text }
}) : value)

migrateContent('categoryHeroes', (value) => {
  if (!value?.equipment?.text) return value
  const next = {
    ...value,
    equipment: {
      ...value.equipment,
      text: value.equipment.text.replace(/en showroom de Morarano Alarobia/gi, 'dans notre showroom'),
    },
  }
  if (value.equipment?.text?.startsWith('Un équipement professionnel doit tourner tous les jours.')) {
    next.equipment = {
      ...next.equipment,
      subtitle: 'Machines et équipements professionnels italiens, en stock',
      text: 'Des machines italiennes pour les professionnels de la restauration, de la boulangerie, de la pâtisserie et de la grande distribution. SMIE vous accompagne de la visite technique au choix du matériel, puis assure la livraison, l’installation, la mise en service et la formation de vos équipes. Après la vente, notre équipe à Madagascar reste votre interlocuteur pour l’entretien, le dépannage et les pièces détachées.',
    }
  }
  if (Array.isArray(value.equipment?.features) && value.equipment.features.length > 0) {
    next.equipment = { ...next.equipment, features: [] }
  }
  if (value.food?.eyebrow === 'Alimentaire' && value.food?.titleLines?.[0] === 'Équipement'
    && value.food?.text?.startsWith('SMIE distribue des équipements professionnels italiens conçus pour un usage quotidien')) {
    next.food = {
      ...value.food,
      titleLines: ['Produits', 'alimentaires.'],
      subtitle: 'Pour l’hôtellerie, la restauration et la grande distribution',
      text: 'SMIE importe des produits alimentaires italiens de grandes marques : pâtes, huile d’olive, tomates et sauces, conserves, café et thé, vins, boissons, charcuterie et fromages, et tout ce qu’il faut pour la pâtisserie, la boulangerie et la glace, de la margarine aux caissettes. Elle propose aussi des pâtes fraîches, des sauces, des fromages frais et des bases glace liquides prêtes à l’emploi. Formats professionnels pour les hôtels, les restaurants, les bars, les pâtisseries, les glaciers et la grande distribution, tout en stock à Madagascar, avec un seul interlocuteur.',
    }
  }
  return next
})

db.prepare('DELETE FROM contenus WHERE cle = ?').run('stats')

function dropLegacyColumn(table, column) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all()
  if (columns.some(({ name }) => name === column)) {
    db.exec(`ALTER TABLE ${table} DROP COLUMN ${column}`)
  }
}

dropLegacyColumn('produits', 'reference')

const storedStats = db.prepare('SELECT valeur FROM contenus WHERE cle = ?').get('stats')
if (storedStats) {
  const stats = JSON.parse(storedStats.valeur)
  if (Array.isArray(stats)) {
    const filteredStats = stats.filter((item) => !item || typeof item.label !== 'string'
      || !item.label.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().includes('reference'))
    if (filteredStats.length !== stats.length) {
      db.prepare('UPDATE contenus SET valeur = ?, updated_at = CURRENT_TIMESTAMP WHERE cle = ?')
        .run(JSON.stringify(filteredStats), 'stats')
    }
  }
}

const storedTrades = db.prepare('SELECT valeur FROM contenus WHERE cle = ?').get('trades')
if (storedTrades) {
  const trades = JSON.parse(storedTrades.valeur)
  if (Array.isArray(trades)) {
    let removedReferenceCounts = false
    const filteredTrades = trades.map((trade) => {
      if (!trade || typeof trade !== 'object' || Array.isArray(trade) || !Object.hasOwn(trade, 'references')) {
        return trade
      }
      removedReferenceCounts = true
      return Object.fromEntries(Object.entries(trade).filter(([key]) => key !== 'references'))
    })
    if (removedReferenceCounts) {
      db.prepare('UPDATE contenus SET valeur = ?, updated_at = CURRENT_TIMESTAMP WHERE cle = ?')
        .run(JSON.stringify(filteredTrades), 'trades')
    }
  }
}

db.prepare('DELETE FROM contenus WHERE cle = ?').run('catalogStats')
