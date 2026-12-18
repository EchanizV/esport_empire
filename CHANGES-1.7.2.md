# V1.7.2 — Recruitment Inbox & UI

- Effectifs > Joueurs en attente : candidatures spontanées de toute l’organisation, avec équipe visée, salaire, classement et actions (discussion/essai, contrat, refus).
- Compteur recalculé après changement d'état, y compris signature, expiration et refus ; aucun compteur persisté ni migration PostgreSQL.
- Badges rouges sur les menus et groupes repliés lorsqu’un dossier nécessite une réponse : courrier non lu, candidatures, négociations, sponsors, etc. Les dossiers sportifs sont comptés pour la division active sauf candidatures spontanées et contrats futurs (organisation entière).
- La négociation détaillée des candidats s’ouvre dans un dialogue natif centré, accessible au clavier, défilement interne, pied fixe, fermeture par Escape, croix ou clic extérieur. Une erreur de soumission garde le dialogue ouvert. Les rapports d'essais individuels et collectifs permettent d'y accéder directement, ainsi que les contre-offres, candidatures et propositions d'agents.
- Composant de styles SCSS commun pour les cases à cocher : états normal, coché, indéterminé, survol, focus et désactivé ; alignement des 20 contrôles statiques du template ; accent du thème actif ; cartes d'engagements contractuels.

## Validation
- 247/247 tests Node exécutés avec ts-node transpile-only disponible dans l'environnement (245 historiques et 2 nouveaux tests de projection des dossiers).
- TypeScript contrôlé avec déclarations Angular de substitution ; ce contrôle n'est pas une compilation Angular.
- Chromium : fixture HTML représentative avec règles SCSS compatibles avec le nesting CSS, contrôlée à 390×844, 768×768 et 1440×900. Modalité native, défilement interne, bouton visible, sélection et désactivation des cases, fermeture Escape réussis. Ce test n'exécute pas le composant Angular.
- Compilation Angular/Dart Sass, lancement Docker et test en jeu à confirmer localement.
