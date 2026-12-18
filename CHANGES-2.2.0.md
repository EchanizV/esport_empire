# V2.2.0 — Fan Experience

## V2.1.8 — Popularité individuelle
- Estimation initiale déterministe à partir du niveau sportif (valeurs fictives, même pour les joueurs réels).
- Image publique et croissance hebdomadaire, influencées par le moral et le streaming.
- Première arrivée d'un joueur pendant le mandat : conversion plafonnée à 5 000 supporters du club, dans le pays d'origine. Le même joueur ne peut déclencher le bonus deux fois.
- Audience individuelle affichée dans les profils et utilisée dans l'attractivité des collections personnalisées, sans supprimer le plafond global de demande.

## V2.1.9 — Ambassadeurs et partenaires personnels
- Proposer un accord individuel à un sponsor actif du club, ou à une marque indépendante présente sur le marché du joueur.
- Minimum 18 ans, seuil de popularité individuel (30 % du seuil commercial de la marque, minimum 1 000), image 45/100, compatibilité sectorielle.
- Trois jours avant réponse, validation manuelle, trois accords simultanés maximum, un par secteur. Un ambassadeur reverse 20 % au club ; un sponsor indépendant verse 100 % au joueur.
- Fin d'accord si le joueur quitte l'effectif, est prêté, change de division ou si un contrat commercial incompatible apparaît. Les montants ne sont pas des contrats réels.

## V2.2.0 — Supporters
- Nouvel espace Mon club > Supporters : implantation par pays, profils individuels, ambassadeurs, événements et adhésions.
- Trois formats d'événement : rencontre, watch party, journée communautaire. Capacité de 25 à 5 000 places, prix de 0 à 100 EUR, réservation 3 à 14 jours à l'avance.
- Coût calculé serveur, validation financière, recettes à la tenue de l'événement selon fréquentation plafonnée, annulation non remboursée, délai de 14 jours entre événements. Affichage dans le calendrier.
- Club de supporters facultatif : abonnement mensuel 1 à 15 EUR, conversion selon fanbase, fidélité et prix, prélèvement tous les 30 jours de jeu.

## Technique
- `packages/engine/fan-experience.ts` : modèle, paramètres et actions, aucun changement Prisma.
- `apps/web/src/styles/pages/_supporters.scss` : styles dédiés Imperial Neon.
- `apps/web/src/app.html` : écran et profils ; `main.ts` : méthodes de présentation.
- Pas de vrai système de paiement, pas de vente de billets individuels, ni simulation détaillée de salles ou calendriers des éditeurs.
- Les audiences initiales sont des estimations fictives, pas des statistiques vérifiées. Les contrats personnels restent simulés dans le mandat courant ; ils ne sont pas gérés par l'IA après un transfert.
- Le registre npm ne résout pas dans l'environnement de validation : Angular, SCSS et Docker complets restent à compiler localement.
