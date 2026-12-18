# V2.0.0 — Interactive Match Centre

Mise à jour cumulative de la V1.9.0. Aucun changement de schéma Prisma. Les anciennes carrières conservent leurs calendriers et le mode de simulation automatique ; les nouveaux champs JSON sont initialisés à la première action/avance. Aucune nouvelle dépendance.

## V1.9.1 — Calendriers
- Profils de calendrier simulés par discipline/famille et niveau : cadence FPS, Battle Royale, pro et régional, durée suffisante pour les journées et playoffs. Le calendrier de matchs, les échéances de split et les accords futurs utilisent le profil.
- Présaison inchangée (62 jours). Le calendrier adapté est activé pour les nouvelles carrières avec présaison. Pour les anciennes carrières, activation manuelle avant le premier match du split (avant ou au jour de début du split).
- Dates non officielles : pas de synchronisation des calendriers des éditeurs.

## V1.9.2 — Commerce
- Contre-propositions sur les offres reçues (montant mensuel, durée 3 à 24 mois), trois tours au maximum, délai de réponse de deux jours. Aucun contrat signé sans confirmation explicite.

## V1.9.3 — IA
- Réserves de salaires prises en compte dans les recherches de transferts des clubs, selon leur stratégie. Les organisations formatrices investissent dans la progression de deux jeunes au maximum par mois si elles disposent d'un coach et des moyens nécessaires. La réputation évolue selon les résultats récents. Le reste de la gestion IA (salaires, mercato, faillites, vente des slots) est conservé.
- Pas de simulation séparée d'une académie IA complète.

## V1.9.4 — Performance
- Agrégation des salaires des clubs en un passage, calculs d'historique incrémentaux, historique mensuel limité à 36 entrées par club, 30 derniers matchs interactifs. Cache du cadre 2D et des adversaires dans Angular.
- Les sauvegardes restent des documents JSON : aucun benchmark de longévité ou compression générale revendiqué.

## V1.9.5 — Historique et rivalités
- Historique des confrontations depuis la mise à jour, par club/mandat/division. Signal de rivalité après trois confrontations et des victoires des deux côtés. Historique financier/sportif des adversaires dans leur fiche du marché mondial.

## V1.9.6 — Entraînements
- Programme hebdomadaire récurrent personnalisable par division : équilibré, mécaniques, macro, communication, repos. Entraînement conditionné à la présence d'un coach ; gains plafonnés. Paramètres enregistrés par mandat.

## V1.9.7–V2.0.0 — Centre des matchs
- Scrims > Match amical interactif : sélection de l'adversaire et BO1/BO3/BO5, validation des effectifs, trois approches tactiques (équilibré, agressif, prudent), actions générées à la demande (1, 3 ou 10), énergie individuelle et momentum, journal et positions 2D enregistrées dans la chronologie. Reprise déterministe après sauvegarde. Pas d'incidence officielle pour les amicaux.
- Option championnat interactif dans la même page : en avançant, pause la veille du prochain match de saison régulière admissible. Jouer la rencontre, puis avancer d'un jour pour inscrire le résultat dans les classements et les statistiques. L'effectif est vérifié à nouveau ; si la composition ou l'adversaire a changé, simulation automatique de secours. Les playoffs, coupes et lobbies Battle Royale restent automatiques.
- Modèles par famille, objectifs MOBA adaptés, rounds FPS, séquences offensives et phases sport/course/combat/stratégie. Positions schématiques générées au fil des actions, pas un moteur physique ni une reproduction exacte des jeux. Les statistiques interactives sont centrées sur les actions attribuées ; elles ne reconstruisent pas les KDA complets.

## Installation
1. Conserver `.env`, le projet actuel et les volumes de la base. Faire une sauvegarde PostgreSQL avant une mise à jour.
2. Remplacer les sources par le contenu de l'archive, sans sous-dossier supplémentaire.
3. `docker compose build app` puis, uniquement si succès, `docker compose up -d --force-recreate app`.
4. Vérifier `http://localhost:3000/api/version` (2.0.0), puis Ctrl+F5.
5. Vérifier `docker compose exec app npm test`, `docker compose exec app npm run test:integration`, `docker compose exec app npm audit --omit=dev --audit-level=high`.

## Recette manuelle prioritaire
- Ouvrir une sauvegarde existante, tester le bouton global de publication et une négociation contractuelle.
- Direction sportive : sélectionner une division avec coach, choisir le planning de sept jours, avancer, recharger.
- Scrims : démarrer un amical avec un roster complet, changer d'approche, jouer plusieurs séquences, recharger puis terminer.
- Activer le championnat interactif avant une journée de championnat, avancer de plusieurs jours, constater l'arrêt à J-1, terminer la rencontre puis enregistrer. Vérifier que le classement, le journal et l'historique ne comptent la rencontre qu'une fois.
- Finances > Sponsors : demander une offre, attendre la réponse, contre-proposer, attendre deux jours, confirmer ou refuser.
- Marché mondial : consulter l'historique après un mois simulé.

Limite de qualification : la compilation Angular/SCSS/NestJS complète et Docker ne peuvent pas être lancés ici ; npm ping retourne EAI_AGAIN. Les contrôles TypeScript du contrôleur web utilisent des déclarations de substitution Angular. Voir les journaux dans `validation/`.
Validation : 291 tests automatisés réussis (283 historiques et 8 nouveaux), 5 contrôles statiques réussis ; contrôle TypeScript web avec déclarations de substitution réussi.
