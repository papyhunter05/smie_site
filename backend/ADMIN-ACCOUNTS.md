# Comptes administrateurs

Au premier démarrage, si la table `users` est vide, le backend crée le compte initial `Smie admin` avec le mot de passe `admin1234`. Le mot de passe est stocké sous forme d’empreinte scrypt. Une fois un compte créé, il n’est pas réinitialisé aux démarrages suivants ; gérer les accès dans l’interface, sous **Comptes admin**.

Les nouveaux mots de passe doivent compter au moins 8 caractères. Un administrateur peut modifier son identifiant et son mot de passe en fournissant son mot de passe actuel, créer d’autres comptes administrateurs ou supprimer un autre compte. Il est impossible de supprimer le compte connecté ou le dernier compte.

Les comptes sont stockés dans `users` de la base SQLite. L’authentification conserve des jetons valables 8 heures ; la suppression d’un compte invalide ses jetons dès la requête suivante.
