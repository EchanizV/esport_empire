# V1.8.0 — Community & interface

- Community Manager recruté au siège via Personnel, avec contrat et salaire intégrés au système de staff existant. L'automatisation est active par défaut après recrutement et peut être mise en pause depuis Réseaux & streaming. Elle s'exécute pour chaque jour simulé suivant, même lors d'une avance de plusieurs jours, une seule fois par plateforme. Elle cesse quand le contrat expire ou que le dirigeant perd son mandat. Les publications sont entièrement simulées, sans accès aux vrais comptes.
- Stratégies Régularité et Croissance : la compétence et la stratégie améliorent la portée des contenus. Aucun revenu direct n'est créé par une publication. Le bouton manuel reste disponible pour les plateformes non publiées aujourd'hui.
- Synthèse réseaux sociaux : abonnements cumulés (pas visiteurs uniques), publications, vues, couverture du jour, statut et accès au recrutement du CM.
- Module SCSS `styles/layout/_modern.scss` : titres plus compacts, panneaux et tables harmonisés, menus déroulants, navigation plus dense, menu repliable sous 900 px, respect de la réduction des animations. Styles et thèmes historiques conservés. Pas de nouvelle dépendance.
- Aucun changement du schéma PostgreSQL. Réglages facultatifs stockés dans l'état de carrière, par organisation et mandat. Les anciennes sauvegardes n'ont pas de Community Manager recruté automatiquement.

## Validation
272/272 tests Node sur le TypeScript transpilé, dont 4 nouveaux tests CM. Contrôle TypeScript strict du moteur et contrôle du contrôleur web avec déclarations Angular de substitution. Contrôles Chromium sur deux pages HTML représentatives et cinq résolutions (390, 768, 1024, 1440, 1920), sans débordement horizontal du document. Les tests navigateur chargent les règles SCSS compatibles avec le nesting CSS, pas la compilation Dart Sass/Angular complète. Docker et le build complet restent à vérifier localement.
