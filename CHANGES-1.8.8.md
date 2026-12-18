# V1.8.8 — Publication quotidienne : contrôle de déploiement

Le ZIP V1.8.7 contenait déjà le bouton global (action `social-post-all`) et le Community Manager, contrairement à l'interface ancienne montrée dans la capture du joueur. Impossible de déterminer sans accéder à son ordinateur si le problème vient d'un répertoire de build incorrect, d'un ancien conteneur ou du cache navigateur.

- Conservation de la publication globale quotidienne (dix plateformes, uniquement les comptes qui n'ont pas encore publié au jour courant). Aucun changement du moteur de publication ni des données sauvegardées.
- Libellé de fréquence quotidienne explicite pour la gestion manuelle.
- Identifiant commun frontend/backend, endpoint `GET /api/version`, version dans le catalogue et avertissement en cas de versions différentes si le serveur fournit son identifiant.
- Empreintes de contenu Angular (`outputHashing: all`) et HTML servi avec `Cache-Control: no-store` pour réduire les problèmes de ressources obsolètes.
- Deux tests de contrat sur les sources du template et la configuration de version/cache, exécutables avec `npm run test:release-ui`.

## Installation Windows CMD
Depuis le dossier contenant `compose.yaml`, remplacer les fichiers du projet (pas créer un sous-dossier `esport-empire` supplémentaire), conserver `.env` et le volume PostgreSQL.

```
findstr /C:"Publier sur toutes les plateformes" apps\web\src\app.html
docker compose up --build -d --force-recreate app
docker compose exec app node -p "require('./package.json').version"
curl.exe http://localhost:3000/api/version
```

Résultat attendu : `1.8.8` et `{"version":"1.8.8","socialPublishing":"daily-all"}`. Ouvrir http://localhost:3000 et Ctrl+F5. Si nécessaire, vérifier le dossier courant et `docker compose ps`, essayer une fenêtre privée, puis reconstruire sans cache (`docker compose build --no-cache app`, suivi de `docker compose up -d --force-recreate app`). Ne pas utiliser `down -v`.

## Validation
7 tests existants de publication et Community Manager réexécutés sur le moteur transpilé de V1.8.7 (sources de ces modules inchangées), 2 nouveaux tests de contrat de sources réussis, contrôle TypeScript du contrôleur web avec déclarations Angular de substitution réussi. Compilation Angular/NestJS complète, exécution Docker et diagnostic du poste utilisateur non vérifiés.
