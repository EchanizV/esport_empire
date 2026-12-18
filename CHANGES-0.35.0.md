# V0.35.0 — Career depth (version cumulative)

Base : V0.30.0. Les fonctionnalités existantes sont conservées. Les nouveautés sont enregistrées dans le JSON de carrière (`advanced`, facultatif) : aucune colonne PostgreSQL supplémentaire.

## V0.31 — Discussions individuelles
- Depuis la fiche d'un joueur sous contrat : fenêtre de conversation persistante, sujets libres, réponses locales selon le moral, le statut dans l'effectif, les contrats et le mercato.
- Encouragement : +3 de moral au maximum une fois tous les sept jours par joueur.
- Depuis Personnel : sélection d'un membre du staff disposant d'un identifiant, puis discussion sur la préparation, le recrutement et son contrat.
- Discussions par mandat, 100 messages conservés par interlocuteur. Pas d'IA générative, pas d'appel à un service externe ; les réponses sont simulées, y compris pour les joueurs réels.

## V0.32 — Ligues de développement
- Championnats indépendants de réserve et d'académie, six équipes, cinq journées hebdomadaires, classement à trois points par victoire, différence de manches en départage.
- Inscription automatique lorsqu'un groupe dispose du nombre de joueurs nécessaire ; forfait en cas d'effectif incomplet après inscription ; nouvelle saison si effectif complet.
- Les cinq adversaires sont des sélections fictives dont la force initiale dépend du groupe du club. Elles n'ont pas encore leur propre effectif de joueurs recrutables. Le modèle est indépendant des ligues professionnelles ; pas de revenu ou de trophée professionnel.
- Menu Académie : classement et résultats ; les anciennes rencontres amicales restent visibles. Les joueurs évoluent via le mécanisme de développement existant.

## V0.33 — Prolongations négociées
- Fiche d'un joueur sous contrat : proposition salariale, durée, buyout, prime de signature et prime de victoire (mécanisme de ligue existant).
- Contre-proposition salariale déterministe selon le salaire et le moral ; offre valable sept jours ; possibilité de la retirer ou de l'accepter explicitement.
- Clause facultative : prolongation unique de 1 à 12 mois si un seuil d'apparitions officielles est atteint avant la nouvelle échéance. Contrôle effectué avant libération du joueur. Pas de prime supplémentaire lors du déclenchement.
- Contrôles de trésorerie, plafond de salaires, budget de la division, directeur financier, changement de contrat, prêts, enchères et accords futurs. Le circuit historique de recrutement reste inchangé : ces nouvelles clauses concernent les prolongations, pas encore tous les types de recrutement.

## V0.34 — Relations interclubs
- Score de relation initial de 50/100 ; +6 après transfert interclubs conclu via une offre du marché, -2 après refus. Un dossier clos n'est compté qu'une fois.
- Indicateur de réputation de négociation : moyenne des relations du mandat. Visible depuis l'annuaire des clubs et la fiche d'effectif adverse.
- Le score influence légèrement le montant demandé pour une offre d'achat, dans une fourchette de +/-10 %. Ce système ne modélise pas encore les relations personnelles entre tous les dirigeants du monde.

## V0.35 — Simulations et replay
- Attribution d'événements pondérée par les caractéristiques sportives simulées. Compteurs d'événements attribués cohérents avec le journal du match.
- FPS : phase de manche, indicateur d'économie relatif, attribution des rounds. MOBA : phases early/mid/late, contrôle des objectifs. Les indicateurs ne sont pas des données officielles des jeux.
- Course, combat, stratégie : plusieurs phases de confrontation contribuent à l'issue de la manche. Battle Royale : déploiement, rotations, zone finale contribuent au placement ; phases du club et classement final visibles dans le replay du lobby.
- Replay 2D : phase et indicateurs supplémentaires, marqueurs uniques en BR. Les anciens journaux sans ces champs restent lisibles. Les statistiques historiques et le moteur de replay existant sont conservés ; ce n'est pas une simulation physique ni une reproduction complète des règles officielles de chaque titre.

## Installation
Conserver le dossier du projet, le fichier `.env` et le volume PostgreSQL. `docker compose stop`, remplacer les fichiers du projet, `docker compose up --build -d`. Ne pas utiliser `docker compose down -v`. Le ZIP ne contient aucune clé API. La synchronisation PandaScore est inchangée.

## Parcours de recette vers V1
Voir `RECETTE-V1.md` pour les scénarios manuels. Les tests moteur et les contrôles de code ne remplacent pas un test complet du navigateur et du conteneur Docker.

## Validation effectuée
- Compilation TypeScript stricte du moteur et de ses tests : OK.
- 226/226 tests réussis, dont 219 historiques et sept nouveaux (discussions joueurs/staff, championnat de développement, clause, relations, FPS et lobby BR).
- Contrôle TypeScript du contrôleur web avec déclarations Angular minimales et contrôle structurel HTML : OK. Le compilateur de templates Angular, NestJS complet, Docker/PostgreSQL en conditions réelles et PandaScore n'ont pas été exécutés dans cet environnement.
