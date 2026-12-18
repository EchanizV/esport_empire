# Qualification Esport Empire — 1.0.0-rc.1

## Décision
**Candidate à la V1, pas V1 stable.** Le moteur a réussi les tests exécutables dans cet environnement. Les conditions de sortie de `RECETTE-V1.md` exigent encore la compilation réelle, le démarrage avec PostgreSQL, les parcours navigateur et l'audit des dépendances. Aucun audit ne garantit l'absence absolue de vulnérabilité.

## Résultats effectivement obtenus
| Vérification | Résultat |
|---|---|
| Suite historique | 226/226 (Node 22.16, ts-node transpile-only) |
| Nouveaux tests sécurité / atomicité | 3/3 |
| TypeScript strict | Moteur, tests et scripts de recette : OK (tsc global) |
| Catalogue actif | 32/32 : 85 jours, clôture du split, finances finies et identifiants uniques |
| Endurance propriétaire | LoL 1095 jours ; CS2, Valorant et Apex Legends 365 jours chacun |
| Migration | États Team Liquid produits par les moteurs 0.27.2 et 0.30.0 au jour 8 ; contrats, trésorerie et effectifs contrôlés, puis avance d'un jour |
| Sécurité des requêtes | Tests unitaires de la règle Host/Origin et du validateur JSON/version ; pas un test réseau réel |
| Intégrité archive de départ | OK |
| Dépendances | installation interrompue : résolution DNS du registre npm EAI_AGAIN ; `npm audit` ENOLOCK |
| Build Angular/NestJS | non validé : `ng: not found` (dépendances absentes) |
| Docker, PostgreSQL, navigateur E2E | non exécutés : Docker et PostgreSQL indisponibles, application non compilée |
| PandaScore réel | non exécuté ; aucune clé dans l'archive |

Le test de continuité propriétaire utilise volontairement une fixture contrôlée (10 M€, effectif local, contrats longs) : il vérifie le moteur, pas la difficulté du jeu. Résultats LoL : jour 1096, 23 victoires / 94 défaites, 4 252 joueurs, état JSON 12 548 485 octets. L'état peut grossir fortement avec le temps : surveiller la latence et la taille des sauvegardes. Une carrière de dirigeant CS2 sans gestion a perdu son mandat au jour 85 ; un scénario distinct propriétaire passe. Ce n'est pas une validation de l'équilibrage économique ni une panne de calendrier. Les sauvegardes de migration ont été fabriquées avec les vraies anciennes sources, pas extraites de la base personnelle de l'utilisateur.

## Durcissement inclus
- Filtrage Host local, Origin concordante et Sec-Fetch-Site ; accès distant non supporté.
- Refus des POST API non JSON ; limite existante de 256 ko conservée.
- Validation du corps et de la version des actions ; rejet des clés `__proto__`, `constructor`, `prototype`, profondeur excessive et nombres non finis.
- En-têtes anti-cadrage, nosniff, no-referrer, cache désactivé sur l'API ; suppression de X-Powered-By ; Express en mode production.
- Serveur de développement Angular lié à 127.0.0.1. Port Docker déjà lié à 127.0.0.1, base non publiée. Pas de migration de schéma.
- Nouveaux tests reproductibles `release.test.ts`, `catalog-smoke.ts`, `endurance.ts` et `integration.ts`.

L'API n'a pas d'authentification multi-utilisateur ; ne pas exposer le service sur Internet ou le réseau local. Les protections sont destinées au modèle mono-utilisateur local et ne protègent pas contre un programme local malveillant. Les identifiants PostgreSQL de développement ne sont pas adaptés à un déploiement public. Le scan statique ciblé n'a pas repéré d'usage direct de `eval`, `innerHTML`, `bypassSecurityTrust`, `$queryRawUnsafe` ou `$executeRawUnsafe` dans les fichiers inspectés ; ce constat ne constitue pas un pentest. La chaîne de dépendances reste à auditer et le verrou npm à générer/conserver après une installation réussie.

## Procédure de qualification locale (Windows + Docker Desktop)
1. Depuis le répertoire du projet, arrêter seulement l'application : `docker compose stop app`.
2. Sauvegarder la base via `docker compose exec db pg_dump -U empire -d empire -Fc -f /tmp/empire-before-v1.dump`, puis `docker compose cp db:/tmp/empire-before-v1.dump ./empire-before-v1.dump`. Si la base n'est pas démarrée, `docker compose up -d db` d'abord. Conserver le dump hors du projet si possible ; ne pas publier les sauvegardes.
3. Remplacer les sources par cette archive, conserver `.env` et le nom du projet Docker Compose. Ne pas supprimer le volume.
4. `docker compose up --build -d` ; consulter `docker compose logs --tail=100 app` et vérifier http://localhost:3000.
5. `docker compose exec app npm test` ; `docker compose exec app npm run test:integration` (crée puis supprime uniquement une carrière de test, vérifie les autres IDs, la concurrence et les refus HTTP).
6. `docker compose exec app npm audit --omit=dev --audit-level=high` ; analyser les avis avant toute mise à jour automatique. Conserver le lockfile produit par npm install pour figer la résolution future, p. ex. `docker compose cp app:/app/package-lock.json ./package-lock.json`. Ne pas utiliser `npm audit fix --force` aveuglément.
7. Recette manuelle navigateur suivant `RECETTE-V1.md` : création, anciennes sauvegardes, gestion d'effectif, messagerie, recrutement, transferts, finances, replays, console navigateur. Synchroniser PandaScore si une clé renouvelée est configurée.
8. Facultatif : `docker compose exec app npm run test:catalog`, `docker compose exec app npm run test:endurance -- 0 1095`. Ces scénarios moteur ne touchent pas la BDD.

Passer à 1.0.0 stable seulement après réussite des étapes bloquantes, traitement des vulnérabilités pertinentes et validation des parcours réels. Ne jamais utiliser `docker compose down -v` pour cette mise à jour.
