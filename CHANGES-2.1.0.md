# V2.1.0 — Imperial Neon

Cette version est construite sur V2.0.3. Les améliorations sont cumulatives, mais certains chantiers de la feuille de route restent partiels.

- V2.0.4 : associations documentées entre noms d'équipes de développement et organisations (LCK CL, LFL, Nexus, Brésil, Prime, Espagne). Affichage et recherche dans l'annuaire. Pas de trésorerie mutualisée ni de transferts intra-club IA automatiques.
- V2.0.5 : catalogue étendu à 12 ERL de LoL (Prime League, NLC et autres). Les tailles de ligue et le format du moteur sont inchangés. Certaines listes sont partielles.
- V2.0.6 : catalogue VCT 2026 des quatre régions et noms de participants CS2 au Major de Cologne, rattachés au circuit VRS simulé correspondant. Aucun joueur fictif n'est présenté comme joueur réel. Les noms ne prouvent pas les effectifs.
- V2.0.7 : outil de préparation d'un rapport de roster PandaScore, par ligue, avec pagination, validation des données, rejet des homonymes, conservation des valeurs inconnues et statut de vérification. Pas d'import automatique dans la BDD, pas d'écrasement de carrière. Le script historique de biographies demeure.
- V2.0.8 : composant Angular `ee-brand` autonome et fichiers de catalogue/affiliation/synchronisation distincts. Le découpage intégral de `App` en fonctionnalités n'est pas réalisé.
- V2.1.0 : palette Imperial Neon selon la charte, variables SCSS, navigation 244 px, topbar 72 px, composants/états, focus et motion réduite, mise à jour des couleurs du thème Empire. Les thèmes club et discipline restent disponibles. Les polices Inter et Space Grotesk sont déclarées avec fallbacks, non embarquées. Le logo officiel n'a pas pu être matérialisé : monogramme provisoire et commande d'installation de l'asset exact depuis le prototype HTML/PNG fournis à l'utilisateur.

## Validation

- Compilation TypeScript stricte du moteur, des tests et du script de prévisualisation : réussie (outil TypeScript global).
- 307 tests exécutés et réussis via Node sur le JS compilé : voir `validation/v210-regression.log`.
- 8 tests statiques UI réussis : `validation/v210-release-ui.log`.
- Installation de l'image PNG depuis un prototype HTML de test : comparaison exacte des octets de l'image incorporée réussie ; ce test ne contient pas le logo officiel.
- Registre npm non résolu (DNS), Docker absent : ni compilation Angular/SCSS/NestJS complète, ni démarrage Docker, ni appel PandaScore réel exécutés. Ne pas considérer les tests statiques comme validation intégrale de l'interface.

Aucun changement Prisma, aucune suppression de BDD. Les noms de clubs fictifs déjà présents en V2.0.3 ne sont pas renommés de force pour ne pas dénaturer l'histoire de la carrière. Le catalogue enrichi s'applique lors de la création de nouveaux adversaires et de nouvelles carrières. Les associations sont calculées à la lecture.
