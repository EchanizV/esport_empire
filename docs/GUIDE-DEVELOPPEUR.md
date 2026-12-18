# Guide développeur — Esport Empire 2.0.2

Ce guide concerne les sources réellement présentes dans cette version. Il n'y a pas de changement de règles du jeu ni de migration PostgreSQL dans cette mise à jour de lisibilité.

## 1. Architecture générale

```text
esport-empire/
├── apps/
│   ├── web/src/                 # Angular : interface et présentation
│   │   ├── main.ts              # Composant principal App et interactions
│   │   ├── app.html             # Template principal : menus, pages et fenêtres
│   │   ├── styles.scss          # Point d'entrée SCSS, ordre des imports important
│   │   ├── styles/              # Design system et styles par page
│   │   └── ui/                  # Composants et fonctions d'interface
│   └── api/src/
│       ├── main.ts              # Contrôleur NestJS, accès Prisma, démarrage
│       └── local-security.ts    # Validation des requêtes locales
├── packages/engine/             # Simulation et règles métier (TypeScript)
├── prisma/schema.prisma         # Schéma PostgreSQL (Prisma)
├── scripts/                     # Synchronisation PandaScore et tests
├── validation/                  # Journaux de validation, dont ceux des anciennes versions
├── angular.json                 # Configuration de compilation Angular
├── compose.yaml                 # Services Docker app et db
└── package.json                 # Versions, dépendances et commandes npm
```

### Flux d'une action de jeu

1. Une action dans `app.html`, par exemple `(click)="act('advance',{days:1})"`, appelle une méthode de `App` dans `main.ts`.
2. `App.act(type, fields)` envoie un POST à `/api/careers/:id/actions` avec le type d'action, ses paramètres et la version de la sauvegarde.
3. Le contrôleur `Api.action` valide la requête et charge la carrière. Il appelle `apply(state, action)` dans `packages/engine/engine.ts`.
4. `applyInternal` distribue l'action aux modules métier. `apply` effectue les contrôles complémentaires et retourne le nouvel état.
5. Prisma met à jour la carrière dans PostgreSQL avec un contrôle de version. Angular reçoit l'état actualisé.

Évite de déplacer les règles de validation dans le HTML : le moteur reste l'autorité sur les règles du jeu. Ne modifie pas directement le JSON de la carrière depuis la console du navigateur pour contourner les règles.

## 2. Où modifier quoi ?

Tous les chemins de moteur de cette table sont relatifs à `packages/engine/`.

| Fonction | Fichiers à ouvrir | Repères utiles |
| --- | --- | --- |
| Création de carrière, état, calendrier et actions | `engine.ts` | `State`, `createCareer`, `migrate`, `apply`, `applyInternal` |
| Disciplines disponibles | `engine.ts`, `game-model.ts` | `disciplines`, `enabledGameIds` ; conserver les identifiants historiques |
| Salaires des jeunes, SoloQ, génération | `talent.ts` | `rookieSalary`, `starterTalent`, `expandLadder` |
| Pays, ligues, éligibilité | `ecosystem.ts`, `geography.ts`, `world.ts` | `leagueOf`, `isLocal`, `lineup` |
| Détections, essais et offres de contrat | `recruitment.ts`, `group-trials.ts`, `recruitment-planning.ts` | `recruitmentAction`, `groupAction`, `planningAction` |
| Engagements de projet | `project-terms.ts` | `projectOptions`, `projectCost`, `validateProject` |
| Mercato, enchères, agences, prêts | `transfer-market.ts`, `world.ts`, `loans.ts` | actions et validations de chaque module |
| Équipe première, réserve, académie, discussions | `club-life.ts`, `advanced.ts`, `management.ts`, `locker-room.ts` | `squadLevel`, `clubLifeAction`, `advancedAction` |
| Coûts du merchandising | `merchandising.ts` | `merchandiseCatalog`, `equipmentTerms`, `merchandiseQuote` |
| Prestige commercial | `sponsor-prestige.ts`, `treasury.ts` | `prestigeBands`, `namesByBand`, `sponsorRequiredFans`, `sponsorBudget` |
| Sponsors, banques, naming | `treasury.ts`, `commercial-data.ts`, `real-sponsors.ts` | `sponsorConflictReasons`, `treasuryAction`, `brandCatalog` |
| Prévisions et investissements | `finance.ts`, `funding.ts`, `director-wealth.ts`, `career-options.ts` | `financePolicy`, `financeForecast`, `enforceInvestment`, `statuses` |
| Réseaux sociaux, streaming, communication | `community.ts`, `marketing.ts`, `club-experience.ts` | `communityAction`, `tickCommunity`, `experienceAction` |
| Staff, délégation, cohésion | `staff.ts`, `club-experience.ts`, `locker-room.ts` | `staffAction`, `tickExperience` |
| Compétitions, matchs, classement | `season.ts`, `sport.ts`, `competition-view.ts`, `custom-competitions.ts` | simulation automatique et compétitions personnalisées |
| V2 : matchs interactifs, entraînement, rivalités | `next-generation.ts`, `replay.ts`, `match-analysis.ts` | `generationAction`, `prepareOfficial`, `calendarProfile`, `replayFrame` |
| Données réelles | `real-data.ts`, `real-identities.ts`, `biography.ts`, `real-media.ts` | conserver les identités réelles distinctes des données simulées |

### Modifier une page Angular

`apps/web/src/app.html` contient encore le template principal. Dans ton IDE, utilise la recherche exacte (Ctrl+F), le repli de blocs HTML et l'Outline du fichier TypeScript associé. Quelques exemples de recherches :

| Écran | Recherche dans `app.html` |
| --- | --- |
| Accueil | `tab==='Accueil'` |
| Effectifs et mercato | `tab==='Effectifs'||tab==='Mercato'` |
| SoloQ | `tab==='SoloQ / Ranked'` |
| Recrutement | `tab==='Détections & essais'` |
| Sponsors | `financeTab==='sponsors'` |
| Messagerie | `tab==='Messagerie'` |
| Réseaux sociaux | `tab==='Réseaux & streaming'` |
| Scrims et direction sportive | `tab==='Direction sportive'||tab==='Scrims'` |
| Éditeur de données | `tab==='Éditeur de données'` |

Depuis V2.1.2, le filtre du marché interclubs est isolé dans `apps/web/src/ui/transfer-offers.ts`.

Les propriétés et méthodes référencées dans le template se trouvent principalement dans `apps/web/src/main.ts`. Par exemple `sponsorConflicts`, `startLive`, `socialRemaining` et `act`. Ne renomme pas une propriété de template sans rechercher ses usages HTML et ses tests.

### Modifier le style

Les chemins suivants sont relatifs à `apps/web/src/styles/` :

| Élément graphique | Fichier SCSS |
| --- | --- |
| Variables de thème et tokens | `abstracts/_tokens.scss` |
| Base et typographie | `base/_foundation.scss` |
| Layout et navigation | `layout/_shell.scss`, `layout/_navigation.scss` |
| Refonte globale et responsive | `layout/_modern.scss`, `layout/_responsive.scss` |
| Champs, sélecteurs, checkbox | `components/_forms.scss` |
| Fenêtres modales de contrat | `components/_dialogs.scss`, `components/_recruit-contract.scss` |
| Compteurs rouges | `components/_action-badges.scss` |
| Accueil | `pages/_dashboard.scss` |
| Effectifs et recrutement | `pages/_roster-market.scss`, `pages/_recruitment.scss` |
| Finances | `pages/_finance.scss` |
| Matchs et replay | `pages/_match-centre.scss`, `components/_replay.scss`, `pages/_generation.scss` |
| Messagerie | `pages/_inbox.scss`, `components/_conversations.scss` |

Le fichier `apps/web/src/styles.scss` détermine l'ordre de chargement des modules. Ne le trie pas alphabétiquement : des modules plus récents corrigent des styles plus anciens. Les thèmes dynamiques sont aussi définis dans `apps/web/src/ui/theme.ts`.

## 3. Conventions de code

- TypeScript : 4 espaces ; HTML, SCSS, JSON et YAML : 2 espaces.
- UTF-8, fins de ligne LF, une fin de ligne en fin de fichier.
- Préférer des noms explicites, des fonctions courtes, des types précis. Ajouter des commentaires expliquant le **pourquoi**, pas chaque ligne.
- Une action de jeu doit conserver la validation côté moteur ; utiliser des tests pour ses cas normaux et ses cas refusés.
- Ne pas renommer les types d'action, les clés de sauvegarde ou les identifiants de catalogue sans migration compatible.
- Ne pas inclure `.env`, `node_modules`, `dist`, des données personnelles ou une clé PandaScore dans Git ou une archive.

### VS Code / Cursor

Ouvre le dossier `esport-empire` (celui qui contient `package.json`) avec **Fichier → Ouvrir un dossier**. Les extensions Angular Language Service, EditorConfig et Prettier sont proposées par `.vscode/extensions.json`.

Le formatage sur sauvegarde est volontairement désactivé : cela évite qu'un simple changement provoque un diff géant. Sélectionne « Formater le document avec… » pour choisir le formatteur, ou `Shift+Alt+F` sous Windows. TypeScript et HTML disposent de formateurs natifs dans VS Code.

Une configuration Prettier est incluse pour les modifications futures. Prettier n'est pas ajouté aux dépendances de l'application ; si tu installes l'extension ou le CLI de ton côté, commence par reformater un seul fichier, vérifie son diff, puis lance les tests. Le template Angular utilise une sensibilité stricte aux espaces. La V2.0.2 a été reformatée avec les outils disponibles hors ligne ; elle n'est pas déclarée conforme à une exécution complète de Prettier.

## 4. Tester après une modification

Dans le dossier racine, avec Docker Desktop démarré :

```sh
docker compose build app
docker compose up -d --force-recreate app
```

Une fois le conteneur lancé, ouvre http://localhost:3000 et vérifie http://localhost:3000/api/version.

```sh
docker compose exec app npm test
docker compose exec app npm run test:styles
docker compose exec app npm run test:integration
```

- `npm test` exécute les tests moteur, les utilitaires d'interface et les contrôles statiques du template.
- `test:styles` compile les fichiers SCSS.
- `test:integration` vérifie les échanges API et la persistance via une carrière temporaire.
- `check:release` enchaîne les tests, la compilation complète et l'audit npm ; il nécessite les dépendances et un accès réseau pour l'audit.

Pour le développement natif avec rechargement automatique, `npm run dev` lance API et Angular via `concurrently`. Il faut d'abord `npm install`, `npx prisma generate`, une base PostgreSQL accessible à l'hôte via `DATABASE_URL`, puis `npm run db:setup`. Le `compose.yaml` d'origine ne publie pas le port PostgreSQL sur l'hôte : si tu choisis ce mode, configure une base locale ou un override Compose ne publiant PostgreSQL que sur `127.0.0.1`. Ne mélange pas l'API native et celle du conteneur sur le même port.

## 5. Données et versions

- `prisma/schema.prisma` contient `Career`, `RealPlayerBiography` et `RealLeagueMedia`.
- L'état de carrière est stocké en JSON. Les nouvelles propriétés du moteur doivent être initialisées et migrées sans effacer les anciennes.
- Le numéro de version de livraison figure à la fois dans `package.json` et `packages/engine/release-version.ts`.
- Les scripts `sync:players` et `sync:leagues` nécessitent une clé PandaScore stockée dans `.env`, jamais dans le frontend.
- Conserve le volume Docker `empire_data` et tes sauvegardes. N'utilise pas `docker compose down -v` pour une mise à jour.

## 6. Refactorisation future

Le formatage n'est pas une réécriture. `App` et `app.html` restent des fichiers volumineux, mais leurs blocs sont maintenant lisibles et repliables. La prochaine étape de maintenance serait de sortir progressivement les pages (recrutement, sponsoring, effectifs, matchs, messagerie) dans des composants Angular autonomes, puis d'extraire un service API et des types d'actions. Chaque extraction devra être validée par une vraie compilation Angular et des tests de parcours utilisateur.

### Catalogue de clubs (V2.0.3)

Les noms vérifiés sont dans `packages/engine/club-catalog.ts`. Les listes de noms et les effectifs documentés (`real-data.ts`) sont indépendants : ne jamais déclarer réels les joueurs fictifs d'un club réel. `ecosystem.ts` conserve les identifiants de ligue et leurs règles. `world.ts` crée les clubs et corrige les anciens noms génériques sans changer les identifiants des sauvegardes. Ajouter une équipe documentée à la bonne ligue plutôt que réutiliser son nom dans une autre région.


### Croissance commerciale (V2.1.7)

Le module `packages/engine/commercial-growth.ts` contient `manufacturingPackages` (remises, unités offertes, royalties et contrepartie en cash), `grantAction` / `creditRecruitmentGrant` (subvention à la signature directe) et `tickCommercialGrowth` (progression hebdomadaire). `merchandiseQuote` dans `merchandising.ts` calcule le prix d'achat et `tickMerchandise` distribue la demande quotidienne entre les lots. Les renouvellements et négociations sont dans `treasury.ts`. Les nouveaux champs JSON sont facultatifs dans les anciennes sauvegardes. Modifier ces paramètres avec les tests `commercial-growth.test.ts` et `merchandise-prestige.test.ts`, puis exécuter `npm test` et `npm run build`.

## V2.2.0 — Popularité et communauté

`packages/engine/fan-experience.ts` centralise `fanPolicy`, `eventCatalog`, les seuils ambassadeurs (`ambassadorRequirement`), le devis événement (`eventQuote`), les mutations validées (`fanAction`) et le cycle quotidien (`tickFanExperience`). Les audiences individuelles sont optionnelles sur `Player.publicAudience` ; les accords, événements et adhésions sont propres au club dans `Treasury.fanExperience`. Les nouvelles données sont initialisées sans migration de schéma. Les actions sont validées dans le moteur, jamais uniquement dans le formulaire.

Les contrôles Angular du menu Supporters se trouvent dans `apps/web/src/main.ts` et `app.html`, les styles dans `styles/pages/_supporters.scss`. Voir `fan-experience.test.ts` pour les exemples de scénarios.

## V2.2.1 — Composants de fonctionnalités

Les vues finances, marché mondial, calendrier, supporters, éditeur de données, opportunités, contrats futurs et fenêtres de chat se trouvent maintenant dans `apps/web/src/features/<fonctionnalité>/`. Chaque dossier contient un composant TypeScript standalone et un template HTML. Le composant reçoit `vm: App` (le contrôleur existant) : `vm.act(...)`, `vm.money(...)` et les formulaires `[(ngModel)]="vm.champ"` utilisent donc la même instance de carrière. Les variables locales de template (`s`, `p`, `d`, etc.) ne portent pas ce préfixe. Les styles SCSS existants restent partagés. Ne déplacez pas un template `#ref` ou un dialogue associé à un `ViewChild` sans déplacer également son consommateur.

Le contrôle `strictTemplates` doit rester activé ; valider avec `npm run build` après toute modification HTML. Le découpage évite de concentrer toute l'analyse de types dans un seul template.
