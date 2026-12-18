# V1.1.9 — Interface & Design System

Version cumulative basée sur V1.0.0-RC1. Aucun changement de Prisma, API, moteur métier ou données de sauvegarde. Conserver `.env` et le volume PostgreSQL. Ne pas supprimer la base.

| Étape | Réalisation |
|---|---|
| 1.1.0 | Angular utilise désormais `styles.scss`. 23 modules SCSS, tokens, variables CSS dynamiques, règles historiques conservées dans leur ordre. |
| 1.1.1 | Menu de lancement à deux colonnes, état vide, boutons de suppression alignés, navigation indépendante avec recherche et pictogrammes SVG locaux, version affichée. |
| 1.1.2 | Tableau de bord, nouvelles cartes KPI et fil d'actualité ; graphique des entrées/sorties à partir du journal réel de la carrière, par périodes de cinq jours. |
| 1.1.3 | Tables compactes, fiches joueurs, panneaux de profil et formulaires harmonisés. Actions existantes conservées. |
| 1.1.4 | Mercato, agences, négociations : surfaces, filtres, cartes et fenêtres cohérents avec le design system. |
| 1.1.5 | Messages plus lisibles, bulles, compositeur, entête fixe, adaptation mobile ; historique et moteur conversationnel existants conservés. |
| 1.1.6 | Replay Canvas 2D indépendant, cartes par famille de jeux, grille, marqueurs, action surlignée, légende textuelle accessible, contrôles existants. Positions toujours illustratives. |
| 1.1.7 | Indicateur de traitement, confirmation d'action, transitions, focus clavier et respect du réglage de réduction des animations. |
| 1.1.8 | Trois thèmes : Empire, Discipline, Club (couleur primaire du maillot, éclaircie pour la lisibilité). Préférence locale persistante. |
| 1.1.9 | Responsive 390/768/1024/1440 px, cache du replay, trois composants Angular isolés (navigation, graphique financier, carte de replay), tests et vérifications. |

## Choix et limites

- Graphiques SVG natifs et icônes SVG locales, sans Chart.js ni paquet Lucide ; aucune dépendance réseau supplémentaire pour ces éléments. Le nouveau paquet de développement `sass` sert à la compilation SCSS. Les polices Inter et Space Grotesk sont utilisées si disponibles localement, avec des alternatives système ; aucun fichier de police externe embarqué.
- Le grand template Angular n'est pas encore entièrement découpé ; les trois nouveaux composants sont isolés et les autres écrans partagent les modules SCSS. Les styles historiques restent présents pour limiter les régressions.
- Le moteur de replay n'est pas transformé en moteur physique. Les visuels Canvas illustrent les événements calculés par le moteur existant.
- Les vérifications navigateur reposent sur des fixtures HTML représentatives des nouvelles classes, et non sur le jeu Angular réellement démarré. Une expansion limitée des imports et tokens SCSS a été utilisée pour ces fixtures, pas une compilation Dart Sass. Le registre npm était inaccessible (EAI_AGAIN), donc la compilation Angular/NestJS, Dart Sass, Docker, les tests API/PostgreSQL et l'audit npm n'ont pas été exécutés. Ce numéro de version décrit la refonte, pas une certification V1 stable.

## Tests

- 231 tests automatisés réussis (229 hérités + 2 nouveaux : palette et flux financiers).
- TypeScript : vérification stricte contre des déclarations Angular minimales, pas une compilation de templates Angular.
- Équilibre des balises du template principal ; analyse des règles CSS ; 8 vérifications de largeur sur les fixtures lancement/tableau de bord/messagerie dans Chromium.
- Journaux : `validation/ui-engine-tests.log`, `validation/ui-css-preview.json`, `validation/ui-typescript.log`.

## Installation / qualification locale

```sh
docker compose stop app
# Remplacer les fichiers, conserver .env et les volumes.
docker compose up --build -d
docker compose exec app npm test
docker compose exec app npm run test:styles
docker compose exec app npm run test:integration
```

Ouvrir http://localhost:3000. Vérifier la navigation, la recherche de menu, les thèmes après rechargement, l'ouverture/suppression d'une sauvegarde de test, les filtres des effectifs, le graphique financier, la messagerie et le replay (lecture, pause, vitesse, déplacement dans la chronologie). Vérifier aussi les pages d'agences et d'enchères, et les fenêtres de négociation. Consulter `AUDIT-V1.md` pour les contrôles de sécurité restants.
