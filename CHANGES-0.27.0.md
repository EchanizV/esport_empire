# V0.27.0 — Competitions & Match Replay (première itération)

## V0.24
Centre des compétitions dans Calendrier : classement de split par division, points BR, prévisions de phases finales et participants connus aux tournois. Les playoffs existants sont protégés contre les tableaux incomplets et la finale le même jour. Les formats existants restent condensés, sans reproduction complète des règlements officiels.

## V0.25
Team Spirit et The MongolZ : deux effectifs CS2 de cinq joueurs et dix identités publiques, d'après les fiches du Major de Singapour 2026 consultées le 27 novembre 2026. Le catalogue est un assemblage de snapshots historiques partiels, pas un flux temps réel. Les sources restent dans le code, non dans l'interface joueur. Ajout de Mongolie et Biélorussie au catalogue pays, noms fictifs et taux de change simulés. Pour la simulation commerciale, la Mongolie partage le marché CN et la Biélorussie le marché CIS. Les anciennes sauvegardes ne sont pas repeuplées automatiquement.

## V0.26
Profils pondérés distincts pour les 32 jeux actifs ; les attributs influencent la force des titulaires et les probabilités des événements. Les lobbies BR exploitent aussi les attributs. Les règles restent principalement mutualisées par famille, pas 32 moteurs de jeu complets. Les scrims conservent leur modèle existant.

## V0.27
Replay de rapports enregistrés (Calendrier > sélectionner une rencontre) : affichage de joueurs ou participants, terrain schématique selon la famille, lecture automatique/pause, curseur et navigation. Les positions sont illustratives, déterministes et non des déplacements simulés physiquement ; les résultats et le journal restent la référence. Les lobbies affichent les participants du classement, pas une chronologie d'élimination. Les anciens matchs sans journal ne disposent pas de replay.

## Validation
Moteur compilé en TypeScript strict ; contrôleur Angular vérifié avec déclarations minimales. Compilation des templates Angular, lancement Docker et test visuel non réalisés dans cet environnement. Aucun changement de schéma Prisma. Conserver une sauvegarde de la base avant toute mise à jour.

- Résultat final : 213/213 tests moteur réussis (209 historiques + 4 nouveaux). Migration depuis une carrière Team Liquid générée par le véritable moteur V0.23.0 après sept jours : joueurs, trésorerie et rapports conservés.
