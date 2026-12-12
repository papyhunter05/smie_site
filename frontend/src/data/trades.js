import foodSm from '../assets/trades/food-700.webp'
import foodLg from '../assets/trades/food-1400.webp'
import equipSm from '../assets/trades/equipment-700.webp'
import equipLg from '../assets/trades/equipment-1400.webp'

export const trades = [
  {
    id: 'food',
    title: 'Produits',
    accent: 'alimentaires',
    brandCount: 23,
    text: 'Formats professionnels, de grandes marques italiennes, en stock.',
    brands: ['master-martini', 'allegrini', 'martini', 'brodies', 'fiorucci', 'sirman', 'lago', 'olitalia'],
    image: {
      sm: foodSm, lg: foodLg,
      alt: 'Huile d’olive, café, préparations de pâtisserie et apéritif : produits alimentaires italiens',
    },
    cta: { label: 'Voir les produits alimentaires', to: '/produits/alimentaire' },
  },
  {
    id: 'equipment',
    title: 'Équipements',
    accent: 'professionnels',
    brandCount: 13,
    text: 'En stock, installé et suivi par notre équipe à Madagascar.',
    brands: ['master-martini', 'allegrini', 'martini', 'brodies', 'fiorucci', 'sirman', 'lago', 'olitalia'],
    image: {
      sm: equipSm, lg: equipLg,
      alt: 'Machine à café, trancheur, four, vitrine réfrigérée et sorbetière : équipement professionnel',
    },
    cta: { label: 'Voir les équipements professionnels', to: '/produits/equipement' },
  },
]