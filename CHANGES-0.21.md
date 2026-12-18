# V0.21.0 — livraison cumulative, portée réelle

Cette archive est dérivée de V0.14.0. Elle conserve les 32 jeux actifs et les fonctionnalités économiques. Les numéros V0.15–V0.21 correspondent aux chantiers de la feuille de route, pas à sept versions intégralement achevées ou sept archives distinctes.

| Chantier | Livré dans cette archive | Non achevé |
|---|---|---|
| 0.15 Base | 55 clubs, 78 divisions, nouvelles équipes VCT et CS2, Malaisie ; sources dans real-data.ts | exhaustivité des rosters et du staff, logos locaux, historique complet |
| 0.16 Compétitions | VCT à 12 équipes dans les nouvelles carrières, lobbies collectifs pour clubs autonomes | formats officiels exacts de chaque ligue, Swiss, qualifications VCT complètes |
| 0.17 Match engine | mi-temps FPS et overtime simplifié CS2/Valorant, événements différenciés Dota 2 et Mobile Legends ; fatigue intégrée au calcul de force | moteurs détaillés propres aux 32 disciplines |
| 0.18 Mercato | clauses média pour signatures, renouvellements, propositions détaillées API et contrats futurs | prêts sortants, clauses de rachat, négociation des droits complète en plusieurs tours |
| 0.19 Team management | charge, récupération, progression, moral et fatigue liée au streaming | dynamique sociale approfondie et calendrier d'entraînement horaire |
| 0.20 Match Day | lecture 2D schématique pas à pas des événements persistants du match | animation réelle de cartes/terrain, positions individuelles, match live interactif |
| 0.21 Community | 10 plateformes, compteurs distincts par compte officiel, streaming individuel, partage des revenus nets, planning et historique de versements | comptes réels des joueurs sur toutes les plateformes, droits d'image et sponsoring individuel, communautés IA complètes |

## Guide

- Mon club → Réseaux & streaming : sélectionner une équipe et un joueur ; négocier une clause si aucun contrat média n'est actif ; régler les heures mensuelles dans la fourchette signée. Le choix de plateforme est exclusif au contrat simulé. **70 % / 30 % = 70 % au joueur, 30 % au club**. Le jeu calcule des revenus nets fictifs après plateforme, accumulés selon le planning de chaque jour et versés tous les 30 jours ou à l'échéance naturelle. Seule la part club est créditée ; la part joueur est suivie dans le contrat. Les nouveaux droits ne sont pas un revenu garanti dans les prévisions financières. Les anciennes clauses ne sont pas transférées vers un nouvel employeur. Pas d'intégration Twitch/YouTube réelle ; aucun compte ni identifiant externe nécessaire. Un départ anticipé ne liquide pas encore automatiquement les gains partiels non versés. Les renouvellements de clauses en cours de période ne disposent pas encore d'une ventilation par ancien taux.
- Effectifs ou Mercato → Négocier : activer la clause de streaming, choisir plateforme, part joueur, min/max heures ; valide aussi pour contrat futur. Les joueurs les plus réputés exigent une part plus importante. Les offres détaillées acceptent le champ `media` via API. Les prêteurs restent exclus du système de droits média.
- Sportif → Charge & récupération : programme collectif ou individuel, niveaux repos, normal, intense. La fatigue est comprise entre 0 et 100 ; une charge intense et un volume de streaming élevé la font monter. Les matchs enregistrent déjà leurs statistiques ; les performances tiennent compte de la fatigue.
- Calendrier → Détails → Match Day : naviguer entre les événements réels du match simulé. Les positions des marqueurs sont illustratives, pas des trajectoires individuelles.
- Création : sélectionner une organisation par région et pays. Les anciens effectifs ne sont pas remplacés ; pour disposer de toutes les nouvelles divisions d'un club, créer une nouvelle carrière. Les anciennes ligues en cours conservent leur nombre d'adversaires jusqu'au changement de split.

## Données de référence

Les compositions ne représentent pas un état exhaustif du mercato 2027. Les nationalités et règles d'éligibilité sont des approximations lorsque la source n'explicite pas la résidence sportive. Les attributs, âges, salaires et finances sont simulés. Les nouvelles divisions s'appuient notamment sur :
- VCT Americas Stage 2 2026 : https://www.vlr.gg/event/2977/vct-2026-americas-stage-2/group-stage
- VCT Pacific Stage 2 2026 : https://www.vlr.gg/event/2776/vct-2026-pacific-stage-2/group-stage
- VCT Pacific Stage 2, annonce des groupes : https://www.vlr.gg/679438/2026-pacific-stage-2-groups-drawn/
- NAVI CS2 : https://www.hltv.org/team/4608/natus-vincere (consulté le 27 novembre 2026)

Les dates de capture diffèrent entre les équipes et ne garantissent pas l'absence de doublons historiques lors du mercato. Le VCT simulé utilise une saison régulière générique, pas la reproduction exacte des deux groupes de six et des play-ins réels.

## Tests et installation

`npm test` après installation des dépendances ; `docker compose stop`, remplacer les fichiers du projet, puis `docker compose up --build -d`. Sauvegarder PostgreSQL avant remplacement. Aucun nouveau schéma Prisma. Le moteur est compilé et testé en TypeScript strict dans l'environnement de livraison ; le contrôleur web est vérifié avec déclarations de types Angular minimales, pas avec le vrai compilateur Angular. Le lancement Docker, la compilation NestJS et la validation réelle du template Angular ne sont pas vérifiés ici.
