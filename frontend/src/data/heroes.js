import heroSm from '../assets/hero/hero-800.webp'
import heroLg from '../assets/hero/hero-1600.webp'
import equipSm from '../assets/hero/equipment-800.webp'
import equipLg from '../assets/hero/equipment-1600.webp'

export const homeHero = {
  showroom: true,
  eyebrow: 'Produits italiens sélectionnés',
  titleLines: ['Le goût juste.', 'Le geste sûr.'],
  text: 'Produits alimentaires italiens, équipement professionnel de grandes marques italiennes : en stock à Madagascar, prêts à livrer à la grande distribution, aux hôtels, restaurants, bars, boulangeries, pâtisseries et glaciers.',
  image: {
    sm: heroSm, lg: heroLg,
    alt: 'Huile d’olive, spaghettis, sauce tomate et basilic : produits italiens distribués par SMIE',
  },
  tags: ['Italie', 'Madagascar'],
  showStamp: true,
}

export const categoryHeroes = {
  food: {
    eyebrow: 'Alimentaire',
    titleLines: ['Produits', 'alimentaires.'],
    subtitle: 'Pour l’hôtellerie, la restauration et la grande distribution',
    text: 'SMIE importe des produits alimentaires italiens de grandes marques : pâtes, huile d’olive, tomates et sauces, conserves, café et thé, vins, boissons, charcuterie et fromages, et tout ce qu’il faut pour la pâtisserie, la boulangerie et la glace, de la margarine aux caissettes. Elle propose aussi des pâtes fraîches, des sauces, des fromages frais et des bases glace liquides prêtes à l’emploi. Formats professionnels pour les hôtels, les restaurants, les bars, les pâtisseries, les glaciers et la grande distribution, tout en stock à Madagascar, avec un seul interlocuteur.',
    image: {
      sm: heroSm, lg: heroLg,
      alt: 'Huile d’olive, spaghettis, sauce tomate et basilic : produits alimentaires italiens',
    },
  },
  equipment: {
    eyebrow: 'Équipement',
    titleLines: ['Équipement', 'professionnel.'],
    subtitle: 'Machines et équipements professionnels italiens, en stock',
    text: 'Des machines italiennes pour les professionnels de la restauration, de la boulangerie, de la pâtisserie et de la grande distribution. SMIE vous accompagne de la visite technique au choix du matériel, puis assure la livraison, l’installation, la mise en service et la formation de vos équipes. Après la vente, notre équipe à Madagascar reste votre interlocuteur pour l’entretien, le dépannage et les pièces détachées.',
    features: [],
    /*
    features: [
      {
        title: 'Visite technique',
        text: 'Avant le devis, nous venons faire une visite technique : alimentation électrique (230V monophasé ou 400V triphasé), arrivée d’eau et accès du local. Nous en tenons compte dans le choix du modèle.',
      },
      {
        title: 'Installation et mise en service',
        text: 'Livraison, raccordement, réglages et mise en service, puis formation de votre personnel à l’utilisation des machines.',
      },
      {
        title: 'Assistance technique',
        text: 'Pendant la garantie, entretien et dépannage par nos techniciens. Ensuite, l’assistance continue : à distance par visioconférence, ou réparation par notre équipe.',
      },
      {
        title: 'Pièces détachées',
        text: 'Pièces d’origine des fabricants que nous distribuons, en stock à Antananarivo.',
      },
      {
        title: 'Garantie',
        text: 'Garantie d’un an sur les machines.',
      },
    ],
    */
    image: {
      sm: equipSm, lg: equipLg,
      alt: 'Machine à café, trancheur, four et vitrine réfrigérée : équipement professionnel italien',
    },
  },
}
