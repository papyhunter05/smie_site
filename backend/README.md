# Backend SMIE

API REST construite avec Express et SQLite. Le frontend utilise l’API pour l’administration des marques, produits, catégories, contenus et médias. Le site public lit également les contenus et médias enregistrés.

## Prérequis et démarrage

- Node.js 22.13 ou plus récent (`node:sqlite` est fourni par Node).
- Depuis ce dossier : `npm install`
- Copier `.env.example` vers `.env` et adapter les valeurs si besoin.
- Charger les données existantes du site : `npm run seed`
- Développement : `npm run dev` ; démarrage normal : `npm start`

La base est créée dans `backend/data/smie.sqlite`. Le script de seed est idempotent : il ajoute les données manquantes sans écraser les modifications ultérieures. Il importe les marques et contenus déjà présents dans `frontend/src/data`, et copie les logos et images actuels dans la base. La liste de produits reste vide, conformément à la demande : aucun produit n’est inventé.

## Organisation MVC

- `src/models` : requêtes SQLite et règles d’accès aux données.
- `src/controllers` : validation des requêtes HTTP et construction des réponses.
- `src/routes` : correspondance entre URL, méthode HTTP et contrôleur.
- `src/middleware` : traitement des images, erreurs et CORS.
- `src/config/database.js` : ouverture SQLite et création du schéma.
- `src/scripts/seed.js` : import initial des données actuelles.

Le backend ne contient pas de vues HTML. Dans cette architecture, le front React est la vue qui sera raccordée à l’API dans une étape séparée.

## Modèle de données

- `categories` : catégories comme `food` et `equipment`.
- `marques` : nom, slug, type, description, visibilité, ordre et logo BLOB.
- `marque_categories` : relation plusieurs-à-plusieurs entre marques et catégories.
- `produits` : nom, slug, description, catégorie, marque, photo BLOB, visibilité et ordre.
- `contenus` : objets JSON administrables par clé pour les données de site (coordonnées, héros, textes, statistiques, étapes, etc.).
- `medias` : images BLOB utilisées par les héros et les cartes éditoriales.

Les clés étrangères sont activées. Supprimer une marque conserve ses produits en mettant leur marque à `NULL`; supprimer une catégorie détache les produits et supprime ses associations de marque.

## Routes

Toutes les routes sont préfixées par `/api` et répondent en JSON, sauf les routes de fichiers image.

| Ressource | Routes |
| --- | --- |
| Santé | `GET /api/health` |
| Catégories | `GET, POST /api/categories`, `GET, PUT, DELETE /api/categories/:id` |
| Marques | `GET, POST /api/marques`, `GET, PUT, DELETE /api/marques/:id` |
| Logo marque | `GET, PUT, DELETE /api/marques/:id/logo` |
| Produits | `GET, POST /api/produits`, `GET, PUT, DELETE /api/produits/:id` |
| Photo produit | `GET, PUT, DELETE /api/produits/:id/photo` |
| Contenus | `GET /api/contenus`, `GET, PUT, DELETE /api/contenus/:key` |
| Médias | `GET /api/media`, `GET, PUT, DELETE /api/media/:key` |

Filtres catalogue : `GET /api/marques?category=food&featured=true` et `GET /api/produits?category=food&brand=olitalia&search=huile`.

Pour créer/modifier une marque, envoyer du JSON : `{"slug":"olitalia","name":"Olitalia","type":"food","categories":["food"],"featured":true}`. Les produits utilisent les slugs `brand` et `category`, par exemple `{"slug":"huile-olive","name":"Huile d’olive","brand":"olitalia","category":"food"}`.

Pour envoyer une image, faire `PUT /api/marques/1/logo`, `PUT /api/produits/1/photo` ou `PUT /api/media/cle-du-media` avec le fichier binaire directement dans le corps et son vrai type MIME (`image/png`, `image/jpeg`, `image/webp`, etc.). La taille maximale est configurée par `MAX_IMAGE_SIZE_MB`.

Les contenus sont écrits avec `PUT /api/contenus/company`, avec un objet JSON dans le corps. Les médias renvoient des URLs (`/api/media/:key`) que les contenus peuvent référencer.

## Sécurité et limites de cette première étape

Les routes d’écriture n’ont pas encore d’authentification. Elles sont conçues pour le développement local et ne doivent pas être exposées publiquement avant l’ajout d’une authentification et de rôles administrateur. Le CORS autorise uniquement les origines listées dans `FRONTEND_ORIGINS`.

## Authentification et s�curit�

Configurer `ADMIN_USERNAME`, `ADMIN_PASSWORD` et `AUTH_SECRET` dans le fichier `.env` (ne jamais committer ce fichier). `AUTH_SECRET` doit �tre une valeur al�atoire d'au moins 32 caract�res. Exemple pour en g�n�rer une : `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`. Remplacer les valeurs d'exemple avant tout d�ploiement.

La connexion se fait avec `POST /api/auth/login` et un corps JSON `{"username":"...","password":"..."}`. La r�ponse contient un jeton Bearer valable 8 heures. Ajouter `Authorization: Bearer <token>` � chaque requ�te d'�criture (`POST`, `PUT`, `DELETE`), y compris pour les logos, photos et m�dias. Les routes de lecture restent publiques pour permettre l'affichage du catalogue. Le CORS autorise uniquement les origines list�es dans `FRONTEND_ORIGINS`.
