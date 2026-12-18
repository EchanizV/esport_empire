# V0.27.1 — Biographies et sauvegardes

- Sélecteurs de postes uniques (détections, agences, ladder, académie). Les compositions d'équipe conservent leurs postes répétés lorsque requis.
- Suppression individuelle depuis le menu Continuer une partie, confirmation navigateur, DELETE /api/careers/:id. Les autres carrières et le référentiel restent intacts. Application locale sans authentification : ne pas exposer sur Internet.
- Table RealPlayerBiography additive, lue au chargement, à la création et après chaque action. Pas de modification destructive du schéma Career. Les contrats et équipes restent ceux de la carrière.
- Âge affiché calculé sur le calendrier de la carrière, à partir de la date de naissance exacte ; inconnu si non documenté. Faker : 1996-05-07 (https://liquipedia.net/leagueoflegends/Faker). Pour ne pas bloquer les compétitions existantes, le moteur conserve son âge simulé de secours uniquement pour ses règles internes si la date réelle manque. Les âges de secours ne sont pas des données réelles.
- Script de synchronisation ciblant les joueurs du catalogue historique existant, pas un import exhaustif de tous les joueurs PandaScore. Correspondance discipline + pseudo normalisé + nationalité, et nom connu lorsqu'il est disponible. Les cas non résolus, ambigus, contradictoires ou non couverts sont signalés et ne remplacent pas les données existantes. L'API est une source documentaire et pas une garantie d'exactitude absolue. Les données de carrière (équipe, rôle, statistiques, finances) restent simulées ou issues du catalogue historique ; pas d'import des statistiques historiques dans cette version.

## Installation Docker
1. Arrêter les conteneurs (`docker compose stop`), sauvegarder les données PostgreSQL, remplacer les fichiers du projet sans supprimer le volume. Ne pas utiliser `docker compose down -v`.
2. Dans `.env` à la racine, ajouter `PANDASCORE_TOKEN=<nouvelle clé>` (ne pas commiter ce fichier). Le token transmis dans la conversation doit être renouvelé. Ne jamais le placer dans le navigateur ou dans un ZIP.
3. `docker compose up --build -d` ; le démarrage exécute `prisma db push` et ajoute la table.
4. `docker compose exec app npm run sync:players` ; consulter le rapport final et les avertissements. La synchronisation peut prendre plusieurs minutes selon le quota. Relancer si nécessaire. Recharger la carrière pour voir les biographies. Sans clé, le jeu fonctionne avec les données locales.
5. Ouvrir http://localhost:3000 ; tester la fiche Faker et la suppression d'une carrière jetable.

Documentation API : https://developers.pandascore.co/reference/get_players ; https://developers.pandascore.co/docs/about-players-age ; https://developers.pandascore.co/docs/filtering-and-sorting.
