# V1.7.10 — Publications quotidiennes groupées

- Réseaux & streaming : bouton unique pour publier sur les dix plateformes officielles.
- Une publication par plateforme et par jour de carrière, au lieu d'une par semaine.
- Compteur des plateformes publiées et bouton désactivé une fois la journée terminée.
- Si une ancienne sauvegarde comporte déjà une publication aujourd'hui, le bouton ne publie que sur les plateformes restantes.
- Action serveur unique, validation de la division, protection anti-doublon au niveau du moteur et maintien des statistiques d'audience, vues, publications et marketing.
- Pas de publication automatique en avançant dans le calendrier ; l'utilisateur déclenche chaque journée de communication.
- Aucune migration PostgreSQL ni réinitialisation de sauvegarde.

## Validation
Compilation TypeScript des sources et tests du moteur : réussie. Sept tests ciblés réussis (trois nouveaux et quatre historiques). Voir `validation/v1710-regression.log`. La compilation Angular/SCSS complète et Docker ne sont pas vérifiés ici. La suite intégrale n'a pas été relancée.
