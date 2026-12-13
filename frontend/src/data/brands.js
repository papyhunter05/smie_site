// Les secteurs sont déclarés sur chaque marque et déterminent les types de produits proposés.
const foodBrands = [
  ['allegrini', 'Allegrini'], ['fiorucci', 'Fiorucci'], ['bellenda', 'Bellenda'],
  ['ambrosio', 'Ambrosio'], ['master-martini', 'Master Martini'], ['brodies', 'Brodies'],
  ['lago', 'Lago'], ['aperol', 'Aperol'], ['olitalia', 'Olitalia'], ['elenka', 'Elenka'],
  ['peroni', 'Birra Peroni'], ['cantina-di-montalcino', 'Cantina di Montalcino'],
  ['staf-59', 'STAF 59'], ['sterilgarda', 'Sterilgarda'], ['mastroberardino', 'Mastroberardino'],
  ['arco', 'Arco'], ['s-pellegrino', 'S.Pellegrino'], ['oliveri', 'Oliveri'],
  ['barilla', 'Barilla'], ['martini', 'Martini'], ['la-guardiense', 'La Guardiense'],
  ['san-benedetto', 'San Benedetto'],
]
const equipmentBrands = [
  ['orved', 'Orved'], ['isa', 'ISA'], ['asit', 'ASIT Italia'], ['zanolli', 'Zanolli'],
  ['avancini', 'Avancini'], ['sirman', 'Sirman'], ['gaggia', 'Gaggia Milano'],
]

export const brands = [
  ...foodBrands.map(([slug, name]) => ({ slug, name, featured: true, isAlimentaire: true, isEquipement: false })),
  ...equipmentBrands.map(([slug, name]) => ({ slug, name, featured: true, isAlimentaire: false, isEquipement: true })),
]
