# Démo Vercel + Render

Cette configuration déploie le frontend Vite sur Vercel et l’API Node.js sur Render Free. L’API conserve SQLite en fichier local ; Render peut le réinitialiser lors d’une veille, d’un redémarrage ou d’un redéploiement. Le seed restaure l’instantané actuel du site : 30 marques, 7 produits, 3 actualités avec leurs photos, ainsi que les textes, logos et médias. Les changements faits pendant la démo seront à recréer après une réinitialisation.

## Render

1. Importer le dépôt dans Render avec le Blueprint `render.yaml` à la racine.
2. Renseigner `FRONTEND_ORIGINS` avec l’origine Vercel, par exemple `https://nom-du-projet.vercel.app` (sans slash final). Ajouter les autres domaines frontend séparés par des virgules si nécessaire.
3. Après le premier déploiement, vérifier `https://<service>.onrender.com/api/health`.

Le Blueprint utilise le dépôt entier comme racine afin que `npm run seed` puisse lire l’instantané du dossier `backend/src/data`. Il lance le seed à chaque démarrage ; les insertions sont idempotentes et ne remplacent pas les données déjà présentes. Pour actualiser l’instantané à partir de la base locale, lancer `cd backend && npm run seed:export`, puis pousser le nouveau fichier `backend/src/data/current-site-seed.json.gz`.

## Vercel

1. Importer le même dépôt comme projet séparé et définir **Root Directory** sur `frontend`.
2. Garder le preset Vite, la commande `npm run build` et le dossier de sortie `dist`.
3. Ajouter `VITE_API_URL` avec l’URL Render complète, par exemple `https://<service>.onrender.com` (sans slash final), puis déployer.
4. Copier l’origine Vercel créée dans `FRONTEND_ORIGINS` sur Render et redéployer l’API si demandé.

Le fichier `frontend/vercel.json` renvoie les chemins React, dont `/admin`, vers l’application Vite pour permettre l’accès direct et le rechargement des routes.

## Accès admin de démonstration

Le premier démarrage crée `Smie admin` avec le mot de passe `admin1234`. Ces identifiants sont codés comme compte initial dans cette version ; ne pas utiliser cette configuration pour une mise en production.
