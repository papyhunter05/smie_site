import { readFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { db } from '../config/database.js'
import { brands } from '../../../frontend/src/data/brands.js'
import { company } from '../../../frontend/src/data/company.js'
import { stats } from '../../../frontend/src/data/stats.js'
import { about } from '../../../frontend/src/data/about.js'
import { whyUs } from '../../../frontend/src/data/whyUs.js'
import { howWeWork } from '../../../frontend/src/data/howWeWork.js'
import { transaction } from '../utils/transaction.js'

const asset = (path) => fileURLToPath(new URL(`../../../frontend/src/assets/${path}`, import.meta.url))
const media = db.prepare(`INSERT OR IGNORE INTO medias (cle, fichier, mime_type) VALUES (?, ?, ?)`)
const putMedia = (key, path, mime) => {
  const absolutePath = asset(path)
  if (existsSync(absolutePath)) media.run(key, readFileSync(absolutePath), mime)
}

transaction(() => {
  const insertCategory = db.prepare('INSERT OR IGNORE INTO categories (slug, nom, ordre) VALUES (?, ?, ?)')
  insertCategory.run('food', 'Alimentaire', 1)
  insertCategory.run('equipment', 'Équipement', 2)

  const categoryIds = Object.fromEntries(db.prepare('SELECT slug, id_categorie FROM categories').all().map(({ slug, id_categorie }) => [slug, id_categorie]))
  const insertBrand = db.prepare(`INSERT OR IGNORE INTO marques (slug, nom, type, description, featured, ordre)
    VALUES (?, ?, ?, ?, ?, ?)`)
  const insertBrandCategory = db.prepare(`INSERT OR IGNORE INTO marque_categories
    (id_marque, id_categorie) VALUES (?, ?)`)
  const setLogo = db.prepare('UPDATE marques SET logo = ?, logo_mime = ? WHERE slug = ? AND logo IS NULL')

  brands.forEach((brand, index) => {
    insertBrand.run(brand.slug, brand.name, brand.categories.join(','), null, Number(brand.featured), index)
    const id = db.prepare('SELECT id_marque FROM marques WHERE slug = ?').get(brand.slug).id_marque
    for (const category of brand.categories) insertBrandCategory.run(id, categoryIds[category])
    const logoPath = asset(`brands/${brand.slug}.png`)
    if (existsSync(logoPath)) setLogo.run(readFileSync(logoPath), 'image/png', brand.slug)
  })

  for (const [key, path] of [
    ['about-main', 'about/about-photo.webp'],
    ['hero-home-sm', 'hero/hero-800.webp'], ['hero-home-lg', 'hero/hero-1600.webp'],
    ['hero-equipment-sm', 'hero/equipment-800.webp'], ['hero-equipment-lg', 'hero/equipment-1600.webp'],
    ['trade-food-sm', 'trades/food-700.webp'], ['trade-food-lg', 'trades/food-1400.webp'],
    ['trade-equipment-sm', 'trades/equipment-700.webp'], ['trade-equipment-lg', 'trades/equipment-1400.webp'],
  ]) putMedia(key, path, 'image/webp')

  const insertContent = db.prepare('INSERT OR IGNORE INTO contenus (cle, valeur) VALUES (?, ?)')
  const contents = {
    about,
    company,
    stats,
    whyUs,
    howWeWork,
    homeHero: {
      showroom: true,
      eyebrow: 'Produits italiens sélectionnés',
      titleLines: ['Le goût juste.', 'Le geste sûr.'],
      text: 'Produits alimentaires italiens, équipement professionnel de grandes marques italiennes : en stock à Madagascar, prêts à livrer à la grande distribution, aux hôtels, restaurants, bars, boulangeries, pâtisseries et glaciers.',
      image: { sm: '/api/media/hero-home-sm', lg: '/api/media/hero-home-lg', alt: 'Produits italiens distribués par SMIE' },
      tags: ['Italie', 'Madagascar'], showStamp: true,
    },
    categoryHeroes: {
      food: {
        eyebrow: 'Alimentaire', titleLines: ['Produits', 'alimentaires.'],
        subtitle: 'Pour l’hôtellerie, la restauration et la grande distribution',
        text: 'SMIE importe des produits alimentaires italiens de grandes marques : pâtes, huile d’olive, tomates et sauces, conserves, café et thé, vins, boissons, charcuterie et fromages, et tout ce qu’il faut pour la pâtisserie, la boulangerie et la glace. Formats professionnels en stock à Madagascar, avec un seul interlocuteur.',
        image: { sm: '/api/media/hero-home-sm', lg: '/api/media/hero-home-lg', alt: 'Produits alimentaires italiens' },
      },
      equipment: {
        eyebrow: 'Équipement', titleLines: ['Équipement', 'professionnel.'],
        text: 'Un équipement professionnel doit tourner tous les jours. Vous pouvez voir nos équipements en showroom de Morarano Alarobia avant de choisir. Notre équipe à Madagascar les installe, les met en service et reste votre interlocuteur après la vente : entretien, dépannage et pièces.',
        features: [
          { title: 'Visite technique', text: 'Avant le devis, nous venons faire une visite technique : alimentation électrique (230V monophasé ou 400V triphasé), arrivée d’eau et accès du local. Nous en tenons compte dans le choix du modèle.' },
          { title: 'Installation et mise en service', text: 'Livraison, raccordement, réglages et mise en service, puis formation de votre personnel à l’utilisation des machines.' },
          { title: 'Assistance technique', text: 'Pendant la garantie, entretien et dépannage par nos techniciens. Ensuite, l’assistance continue : à distance par visioconférence, ou réparation par notre équipe.' },
          { title: 'Pièces détachées', text: 'Pièces d’origine des fabricants que nous distribuons, en stock à Antananarivo.' },
          { title: 'Garantie', text: 'Garantie d’un an sur les machines.' },
        ],
        image: { sm: '/api/media/hero-equipment-sm', lg: '/api/media/hero-equipment-lg', alt: 'Équipement professionnel italien' },
      },
    },
    trades: [
      { id: 'food', title: 'Produits', accent: 'alimentaires', brandCount: 23, text: 'Formats professionnels, de grandes marques italiennes, en stock.', brands: ['master-martini', 'allegrini', 'martini', 'brodies', 'fiorucci', 'sirman', 'lago', 'olitalia'], image: { sm: '/api/media/trade-food-sm', lg: '/api/media/trade-food-lg', alt: 'Produits alimentaires italiens' }, cta: { label: 'Voir les produits alimentaires', to: '/produits/alimentaire' } },
      { id: 'equipment', title: 'Équipements', accent: 'professionnels', brandCount: 13, text: 'En stock, installé et suivi par notre équipe à Madagascar.', brands: ['master-martini', 'allegrini', 'martini', 'brodies', 'fiorucci', 'sirman', 'lago', 'olitalia'], image: { sm: '/api/media/trade-equipment-sm', lg: '/api/media/trade-equipment-lg', alt: 'Équipements professionnels italiens' }, cta: { label: 'Voir les équipements professionnels', to: '/produits/equipement' } },
    ],
  }
  for (const [key, value] of Object.entries(contents)) insertContent.run(key, JSON.stringify(value))
})

console.log(`Initialisation terminée : ${brands.length} marques, 2 catégories et contenus du site. Aucun produit ajouté.`)
