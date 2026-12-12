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
  CREATE TABLE IF NOT EXISTS categories (
    id_categorie INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    nom TEXT NOT NULL,
    ordre INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS marques (
    id_marque INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    nom TEXT NOT NULL,
    type TEXT,
    logo BLOB,
    logo_mime TEXT,
    description TEXT,
    featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)),
    ordre INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS marque_categories (
    id_marque INTEGER NOT NULL REFERENCES marques(id_marque) ON DELETE CASCADE,
    id_categorie INTEGER NOT NULL REFERENCES categories(id_categorie) ON DELETE CASCADE,
    PRIMARY KEY (id_marque, id_categorie)
  );

  CREATE TABLE IF NOT EXISTS produits (
    id_produit INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    nom TEXT NOT NULL,
    description TEXT,
    photo BLOB,
    photo_mime TEXT,
    id_categorie INTEGER REFERENCES categories(id_categorie) ON DELETE SET NULL,
    id_marque INTEGER REFERENCES marques(id_marque) ON DELETE SET NULL,
    featured INTEGER NOT NULL DEFAULT 0 CHECK (featured IN (0, 1)),
    ordre INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  );

  CREATE INDEX IF NOT EXISTS idx_produits_marque ON produits(id_marque);
  CREATE INDEX IF NOT EXISTS idx_produits_categorie ON produits(id_categorie);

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
`)

function dropLegacyColumn(table, column) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all()
  if (columns.some(({ name }) => name === column)) {
    db.exec(`ALTER TABLE ${table} DROP COLUMN ${column}`)
  }
}

dropLegacyColumn('marque_categories', 'nombre_references')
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
