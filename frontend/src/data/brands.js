// slug = nom du fichier logo (src/assets/brands/<slug>.svg) et partie de l'URL
const rawBrands = [
  // Marques alimentaires & boissons
  { slug: 'allegrini', name: 'Allegrini', featured: true, categories: ['food'] },
  { slug: 'fiorucci', name: 'Fiorucci', featured: true, categories: ['food'] },
  { slug: 'bellenda', name: 'Bellenda', featured: true, categories: ['food'] },
  { slug: 'ambrosio', name: 'Ambrosio', featured: true, categories: ['food'] },
  { slug: 'master-martini', name: 'Master Martini', featured: true, categories: ['food'] },
  { slug: 'brodies', name: 'Brodies', featured: true, categories: ['food'] },
  { slug: 'lago', name: 'Lago', featured: true, categories: ['food'] },
  { slug: 'aperol', name: 'Aperol', featured: true, categories: ['food'] },
  { slug: 'olitalia', name: 'Olitalia', featured: true, categories: ['food'] },
  { slug: 'elenka', name: 'Elenka', featured: true, categories: ['food'] },
  { slug: 'peroni', name: 'Birra Peroni', featured: true, categories: ['food'] },
  { slug: 'cantina-di-montalcino', name: 'Cantina di Montalcino', featured: true, categories: ['food'] },
  { slug: 'staf-59', name: 'STAF 59', featured: true, categories: ['food'] },
  { slug: 'sterilgarda', name: 'Sterilgarda', featured: true, categories: ['food'] },
  { slug: 'mastroberardino', name: 'Mastroberardino', featured: true, categories: ['food'] },
  { slug: 'arco', name: 'Arco', featured: true, categories: ['food'] },
  { slug: 's-pellegrino', name: 'S.Pellegrino', featured: true, categories: ['food'] },
  { slug: 'oliveri', name: 'Oliveri', featured: true, categories: ['food'] },
  { slug: 'barilla', name: 'Barilla', featured: true, categories: ['food'] },
  { slug: 'martini', name: 'Martini', featured: true, categories: ['food'] },
  { slug: 'la-guardiense', name: 'La Guardiense', featured: true, categories: ['food'] },
  { slug: 'san-benedetto', name: 'San Benedetto', featured: true, categories: ['food'] },

  // Marques d'équipement professionnel
  { slug: 'orved', name: 'Orved', featured: true, categories: ['equipment'] },
  { slug: 'isa', name: 'ISA', featured: true, categories: ['equipment'] },
  { slug: 'asit', name: 'ASIT Italia', featured: true, categories: ['equipment'] },
  { slug: 'zanolli', name: 'Zanolli', featured: true, categories: ['equipment'] },
  { slug: 'avancini', name: 'Avancini', featured: true, categories: ['equipment'] },
  { slug: 'sirman', name: 'Sirman', featured: true, categories: ['equipment'] },
  { slug: 'gaggia', name: 'Gaggia Milano', featured: true, categories: ['equipment'] },
];

const defaults = { categories: ['food'] }
export const brands = rawBrands.map((b) => ({ ...defaults, ...b }))