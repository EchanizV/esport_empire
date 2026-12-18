# Esport Empire 2.3.0 — Gérer les échéances

## Installation locale

1. Si vous avez déjà une partie, sauvegardez votre base PostgreSQL. Gardez le même nom de projet Docker Compose et le même volume empire_data. Conservez votre fichier .env. Le schéma Prisma reste inchangé.
2. Extrayez le dossier esport-empire. Sous Windows, démarrez Docker Desktop en mode Linux et ouvrez Lancer-Esport-Empire.cmd. En ligne de commande, lancez docker compose up -d --build dans le dossier contenant compose.yaml.
3. Ouvrez http://127.0.0.1:3000 et vérifiez la version 2.3.0. Si la liste est vide après une mise à jour, vérifiez le nom du projet et le volume avant de créer une partie.
4. Utilisez docker compose stop pour arrêter les services. La commande down -v supprime les sauvegardes du projet.

Il s’agit d’un jeu local sans authentification. Gardez le port limité à la machine locale.

## En partie

- Dupliquer crée une partie indépendante dans la même base. Repérez-la grâce au code court et à la date de modification. Une copie en jeu ne protège pas contre la perte du volume.
- Sur l’accueil, les échéances apparaissent lorsqu’un contrat joueur ou une offre commerciale, bancaire ou de financement arrive à son dernier jour utile dans les 30 jours. Cliquez pour ouvrir le profil ou la rubrique financière correspondante.
- Jusqu’à décision s’arrête le dernier jour utile. Pour laisser passer la date, utilisez +1 j. Les avances manuelles +1 j et +7 j peuvent laisser expirer des offres.
- Chaque avance indique les jours réellement écoulés, les variations de trésorerie et de supporters du club et le nombre de nouveaux messages.

## Développement

Les versions des dépendances sont verrouillées dans package-lock.json. Utilisez Node 22, npm ci, npx prisma generate, npm test et npm run build. Une fois le serveur et PostgreSQL en marche, npm run test:integration vérifie notamment que la copie évolue indépendamment de la source.
