# V1.9.0 — Competition & Club Editor

Base : V1.8.9, avec conservation du correctif Angular et de la publication quotidienne globale.

## Compétitions personnalisées
- Championnat simple (2, 4, 6 ou 8 équipes), championnat aller-retour (mêmes effectifs) ou coupe à élimination directe (2, 4 ou 8 équipes).
- BO1/BO3/BO5, délai de début de 1 à 90 jours, intervalle de 3/7/14 jours. Les adversaires sont les clubs actifs existants de la discipline. Recherche par nom/ligue, sélection par bouton avec état visible et accessible.
- Modification du nom, du format et du calendrier avant le premier match. Les participants ne sont pas modifiables après création ; annuler et recréer si nécessaire.
- Classements, résultats et tableau de coupe conservés dans l'état de carrière. Le prochain match de coupe apparaît au calendrier une fois le tableau du tour connu. Double forfait : aucun des deux clubs n'avance ; le prochain adversaire valide bénéficie d'une exemption si nécessaire. Les appariements initiaux suivent l'ordre de sélection, sans tirage aléatoire.
- Un tournoi actif maximum par division ; 50 compétitions au total par sauvegarde. Aucun changement de classement officiel, pas de lobbies BR ni de nouvelles ligues officielles. Aucun droit de participation ou prix financier ajouté.
- Les anciennes compétitions sans champ `format` continuent en championnat simple.

## Éditeur de sauvegarde
- Modification du nom, de la réputation, de la trésorerie simulée (0 à 100 M EUR) et de la stratégie des clubs concurrents (formation, performance, rentabilité).
- Les noms modifiés sont répercutés dans les adversaires de la division et dans les compétitions personnalisées en cours. Les anciens résultats restent historiques.
- Pas de création de club concurrent autonome, ni d'édition de la structure complète des ligues à ce stade. Aucune modification du schéma PostgreSQL, et aucune écriture directe dans la base de données des joueurs réels.

## Validation
- Voir `validation/v190-targeted.log`, `validation/v190-regression.log`, `validation/v190-release-ui.log` et `validation/v190-*-typescript.log`.
- Le contrôleur web est contrôlé avec des déclarations Angular de substitution ; ce n'est pas une compilation Angular réelle. Le registre npm n'est pas accessible (résolution DNS impossible). Docker et le rendu effectif du frontend ne sont pas validés ici.

## Installation
Conserver `.env` et les volumes PostgreSQL. Remplacer les fichiers, exécuter `docker compose build app`, puis uniquement si le build réussit `docker compose up -d --force-recreate app`. Vérifier `http://localhost:3000/api/version` (1.9.0). Si le build échoue, l'ancien conteneur peut continuer à servir l'ancienne interface.
