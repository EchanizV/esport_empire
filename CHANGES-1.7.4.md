# V1.7.4 — Espace recrutement

- Trois onglets : Détection (campagnes), Tryouts (vivier, invitations individuelles, compositions, essais actifs et historiques), Entretiens (dernières évaluations, conversations, offres et réunions).
- Le vivier réunit les candidatures spontanées, les candidatures de campagne et les candidats retenus pour une composition ; il déduplique par joueur et filtre les agents libres déjà évalués ou en essai. Les rapports terminés restent disponibles dans Entretiens, même après signature.
- Compteurs d'onglets et compteur de navigation calculés à partir de la carrière active. Les candidats nouveaux et en attente ne sont pas additionnés deux fois dans le compteur parent.
- Les actions depuis les campagnes, les fiches joueurs, les mails de rapport et les négociations dirigent vers l'onglet pertinent. La modale de contrat reste indépendante des onglets.
- SCSS dédié à la navigation et aux cartes du vivier ; responsive.
- Aucune migration PostgreSQL ni modification du format de sauvegarde. Les invitations individuelles utilisent le mécanisme existant : l'essai est lancé si le candidat accepte selon la simulation, sans file d'attente de réponse distincte.

## Validation
9 tests ciblés réussis (3 nouveaux), dont transition réelle d'un tryout collectif de 5 joueurs vers les entretiens et rechargement de carrière. Contrôle TypeScript du contrôleur avec déclarations Angular de substitution réussi. Structure HTML et rendu HTML représentatif avec la cascade des styles : Chromium 390, 768 et 1440 px, aucun débordement constaté.
La compilation Angular/Dart Sass, la suite historique complète et le lancement Docker ne sont pas vérifiés dans cet environnement.
