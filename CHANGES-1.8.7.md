# V1.8.7 — Club Experience (cumul V1.8.1 à V1.8.7)

- V1.8.1 Personnel > Responsabilités : délégation facultative du scouting (shortlist hebdomadaire, priorité aux rôles manquants) et du démarchage commercial (appel d’offres au maximum tous les 30 jours). Le personnel doit être en poste. Le coach et le community manager conservent leurs automatismes. Aucun contrat joueur ou sponsor n’est conclu sans confirmation ; aucune dépense de scouting n’est déclenchée par la shortlist.
- V1.8.2 Conférences de presse : centre médiatique, entretien hebdomadaire avec trois réponses à choix. Réponse unique avec effet sur l’audience et, selon la réponse, sur le moral. Les conférences d’après-match existantes sont conservées.
- V1.8.3 Fil médiatique simulé : bilan sportif et rumeurs liées aux offres réellement présentes dans la carrière ; l'approche n'est pas présentée comme une signature. Les actualités sont limitées au mandat courant et plafonnées à 100 entrées. Pas de connexion à des réseaux sociaux ou journalistes réels.
- V1.8.4 Vestiaire : liste de duos, score de relation, ateliers avec coach (un par duo et par semaine, bonus plafonné) et influence des ateliers sur la force du collectif dans la simulation des rencontres classiques. Ne constitue pas un moteur psychologique ni un modèle de synergie spécifique à chaque rôle.
- V1.8.5 Recrutement : temps plein, temps partiel et horaires aménagés pour les études (tiers 3 et 4). La flexibilité influence l'intérêt, est conservée pendant la contre-proposition et la signature, et ralentit une partie de la progression individuelle en plan intense. Salaire mensuel négocié, minimum moteur inchangé à 500 €. Aucun changement unilatéral des contrats existants. Pas de calendrier réel des cours, ni de modélisation juridique des contrats, ni de signature future avec horaires aménagés à ce stade.
- V1.8.6 Messagerie : recherche textuelle, catégories, archivage/restauration sans destruction, badges des entretiens presse en attente et raccourcis depuis l'accueil. Les autres compteurs restent liés aux dossiers à traiter, pas à l’état de lecture d’un mail.
- V1.8.7 Accueil : six widgets activables/désactivables, réglages stockés dans la sauvegarde, accès direct aux décisions et dernier article. Présaison toujours affichée si active. Pas de déplacement libre des widgets.

## Installation
Conserver `.env` et le volume PostgreSQL. Remplacer les fichiers, `docker compose up --build -d`, puis actualiser le navigateur (Ctrl+F5). Aucun changement du schéma PostgreSQL, aucune nouvelle dépendance. Les nouveaux champs JSON sont facultatifs, les sauvegardes historiques n'ont pas besoin de migration destructive.

## Validation
Voir les journaux `validation/v187-*.log`. Contrôle TypeScript du moteur et du contrôleur web avec déclarations de substitution pour Angular. Compilation Angular/Dart Sass, exécution Docker et synchronisation PandaScore non vérifiées ici.

279 tests sur 279 réussis sur les sources finales (272 historiques, 7 nouveaux). Tests Node sur le TypeScript transpilé avec tsc.
