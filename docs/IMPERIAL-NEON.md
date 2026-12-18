# Imperial Neon — intégration Angular/SCSS

Référence : charte graphique Imperial Neon de décembre 2026 et prototype `Esport_Empire_Maquettes.html`.

## Logo

Le kit graphique d'origine n'a pas pu être matérialisé dans l'environnement de développement. Un simple monogramme EE provisoire est fourni, pas le logo officiel. Pour installer **sans modification des octets PNG** celui du prototype, depuis la racine du projet :

```sh
npm run branding:install -- "C:/chemin/Esport_Empire_Maquettes.html"
```

Ou avec le PNG d'origine :

```sh
npm run branding:install -- "C:/chemin/Emblème eSport Empire néon.png"
```

Le script installe un SVG enveloppant le PNG intact, sans recoloration ni déformation. L'asset est utilisé par le composant de marque et le favicon. Reconstruire Docker ensuite. Le monogramme provisoire est remplacé. Les proportions sont respectées par `object-fit: contain`. Les polices Inter et Space Grotesk utilisent les polices installées localement lorsqu'elles existent ; sinon Segoe UI/system-ui.

## Design system

- `apps/web/src/styles/layout/_imperial-neon.scss` : palette, gabarits et règles communes chargées en dernier.
- `apps/web/src/styles/abstracts/_tokens.scss` : tokens de base.
- `apps/web/src/ui/theme.ts` : modes Imperial Neon, discipline et club.
- `apps/web/src/ui/brand.component.ts` / `.html` : composant de marque.
- `apps/web/src/assets/imperial-neon/logo.svg` : asset commun.

## Catalogue

- `packages/engine/expanded-catalog.ts` : listes de noms et URL de référence (édition 2026).
- `packages/engine/organization-catalog.ts` : affiliations explicites, par ligue et discipline.
- `packages/engine/club-catalog.ts` : résolution des noms réels et fictifs.

Les tailles des ligues du modèle ne changent pas : une liste réelle plus grande que la capacité du circuit n'est pas utilisée entièrement. Les autres clubs restent fictifs. L'affiliation est informative ; l'IA et les finances ne sont pas encore fédérées au niveau des organisations parentes. Les effectifs inconnus restent simulés.

## Prévisualisation PandaScore

Le script historique `sync:players` reste utilisable. Le nouveau script prépare des dossiers pour revue humaine :

```sh
docker compose exec app npm run sync:rosters:preview -- lckcl
docker compose cp app:/app/data/roster-previews/lckcl.json ./lckcl-preview.json
```

Autres identifiants : `prime`, `nlc`, `vct-EMEA`, `vct-AM`, `cs-ranked-EU`. Utilise le `PANDASCORE_TOKEN` déjà défini dans le `.env` (ne pas placer de clé dans le code). Les résultats correspondent au moment de la requête, non nécessairement à l'effectif historique 2026. Le rapport est en lecture seule vis-à-vis de la BDD ; il ne valide pas automatiquement les données ni ne change les carrières. La synchronisation réelle reste à vérifier avec un accès API valide. Le script peut refuser un homonyme et laisser une information vide plutôt que deviner.
