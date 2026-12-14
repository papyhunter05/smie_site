# Démo Vercel + Render

Cette configuration déploie le frontend Vite sur Vercel et l’API Node.js sur Render Free. L’API conserve SQLite en fichier local ; Render peut le réinitialiser lors d’une veille, d’un redémarrage ou d’un redéploiement. Le backend relance le seed au démarrage afin de restaurer les marques, les médias et les textes par défaut. Les produits et actualités ajoutés pour la démo seront à recréer après une réinitialisation.

## Render

1. Importer le dépôt dans Render avec le Blueprint `render.yaml` à la racine.
2. Renseigner `FRONTEND_ORIGINS` avec l’origine Vercel, par exemple `https://nom-du-projet.vercel.app` (sans slash final). Ajouter les autres domaines frontend séparés par des virgules si nécessaire.
3. Après le premier déploiement, vérifier `https://<service>.onrender.com/api/health`.

Le Blueprint utilise le dépôt entier comme racine afin que `npm run seed` puisse lire les images du dossier `frontend`. Il lance le seed à chaque démarrage ; les insertions sont idempotentes.

## Vercel

1. Importer le même dépôt comme projet séparé et définir **Root Directory** sur `frontend`.
2. Garder le preset Vite, la commande `npm run build` et le dossier de sortie `dist`.
3. Ajouter `VITE_API_URL` avec l’URL Render complète, par exemple `https://<service>.onrender.com` (sans slash final), puis déployer.
4. Copier l’origine Vercel créée dans `FRONTEND_ORIGINS` sur Render et redéployer l’API si demandé.

Le fichier `frontend/vercel.json` renvoie les chemins React, dont `/admin`, vers l’application Vite pour permettre l’accès direct et le rechargement des routes.

## Accès admin de démonstration

Le premier démarrage crée `Smie admin` avec le mot de passe `admin1234`. Ces identifiants sont codés comme compte initial dans cette version ; ne pas utiliser cette configuration pour une mise en production.
