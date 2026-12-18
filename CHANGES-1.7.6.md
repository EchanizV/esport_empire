# V1.7.6 — Présaison et agenda de recrutement

- Les nouvelles carrières créées par l'API commencent le 30/09/2026. Premier split simulé le 01/12/2026 (jour 63), premières rencontres selon la cadence de chaque ligue. Les sauvegardes existantes conservent leurs dates et leur progression. Ce calendrier commun est une convention de simulation, non un calendrier officiel des éditeurs.
- Les matchs de ligue principale et de développement sont retardés jusqu'au début du split ; la gestion, les finances, les entraînements, les scrims et tryouts restent actifs. Les inscriptions aux qualifications peuvent être préparées, mais la date effective est reportée après la présaison.
- Les invitations individuelles ont une date, une réponse le lendemain (acceptation, refus, proposition d'une autre date), une confirmation de la contre-date et une annulation. Les coûts sont prélevés au début de l'essai, après contrôle du coach, du joueur et du budget. Les essais collectifs gardent leur fonctionnement existant et ne peuvent pas prendre un candidat ayant déjà une invitation individuelle ouverte.
- L'onglet Calendrier de Détections & essais centralise les dates des invitations, les fins d'essai, les clôtures de détection et les réponses contractuelles attendues.
- Comparateur des derniers rapports par poste, note, cohésion et salaire de référence ; accès à l'entretien et à la négociation.
- Nouveaux sujets d'entretien : ambitions, formation, disponibilité, langue et intégration, conditions de travail. Réponses simulées à règles, avec effets sur la confiance.
- Recommandations hebdomadaires simulées du coach et d'un joueur sous contrat (si présents), transmises par la messagerie et examinables dans Tryouts. Les recommandations retenues rejoignent le vivier.
- Les nouveaux champs sont conservés dans le JSON de carrière. Aucun changement de schéma SQL. Le système de recommandations est activé lors du chargement des anciennes carrières via l'API.

## Validation
Les journaux `validation/v176-targeted.log`, `validation/v176-regression.log` et `validation/v176-ui-typescript.log` documentent les contrôles. Le contrôle TypeScript du contrôleur Angular utilise des déclarations de substitution ; il ne valide pas les templates Angular ni la compilation Sass complète. Docker et le registre npm ne sont pas disponibles ici. Les tests exécutés avec ts-node utilisent le moteur réel.

Résultat de la campagne complète : **257/257 tests réussis** (voir le journal).
