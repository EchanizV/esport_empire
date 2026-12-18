# V1.8.9 — Correctif compilation Angular NG5002

- Deux interpolations du calendrier dans `apps/web/src/app.html` utilisaient `s.day<d.splitStart`, interprété comme une balise par le compilateur Angular. Elles utilisent désormais `d.splitStart > s.day`, ainsi que la condition d'affichage du diagnostic.
- Test de régression statique sur toutes les interpolations du template et vérification des deux conditions corrigées.
- Version commune 1.8.9, publication quotidienne globale conservée.
- Aucun changement des données, du schéma Prisma ni des sauvegardes.

## Installation
Remplacer les fichiers dans le dossier contenant `compose.yaml` et `package.json`, conserver `.env`. Vérifier `node -p "require('./package.json').version"` (1.8.9), puis `docker compose build app` et, seulement en cas de succès, `docker compose up -d --force-recreate app`. Vérifier `http://localhost:3000/api/version`.

## Validation
`node --test scripts/release-ui.test.mjs` : tests statiques. La compilation Angular complète et Docker ne sont pas exécutables dans cet environnement (dépendances absentes et registre npm inaccessible).
