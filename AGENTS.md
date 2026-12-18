# Esport Empire

Pour chaque évolution, identifier les mécaniques touchées, y compris les effets indirects. Lire les skills disponibles pertinents avant de modifier le code. Utiliser router au départ et lors d’un changement de domaine. Le jeu est en Angular, SCSS, NestJS et TypeScript avec Prisma et PostgreSQL. Transposer les principes adaptés à cette architecture.

| Domaine | Skills à mobiliser selon le changement | Contrôle en jeu |
| --- | --- | --- |
| Mercato, clubs concurrents, gestion sportive, stratégies de match | game-ai, ai-behavior-trees-utility-ai, procedural-gen | Comparer des stratégies sur le même état, vérifier les contraintes avant le choix et au moment de la signature. |
| Agents, dirigeants, vestiaire, entretiens, médias, sponsors | dialogue-systems, game-ai, game-ui-ux | Faire varier les conditions. Vérifier la réponse, sa conséquence et la reprise de la conversation. |
| SoloQ, nouvelles générations, calendrier, ligues, équipes | procedural-gen, performance-optimization | Rejouer la même graine et contrôler les doublons, les règles régionales et la durée sur plusieurs saisons. |
| Banque, capital, salaires, contrats, boutique, supporters | game-ai pour les acteurs autonomes, save-systems, game-ui-ux | Rapprocher chaque mouvement du solde, tester les dates limites, la reprise et le double envoi. |
| Matchs, replays, scrims | game-ai, game-feel, camera-systems, performance-optimization | Comparer la chronologie au score, vérifier pause, vitesse et fin de match. |
| Tableaux de bord, formulaires, navigation, notifications | game-ui-ux, input-systems, game-feel | Tester souris, clavier, focus, petit écran et actions indisponibles. |
| Identité graphique, ressources et sons | create-game-assets, audio-design, shader-programming selon le support | Vérifier les droits, la lisibilité, le poids et la désactivation du son. |
| Carrières, migrations, simulation longue | save-systems, performance-optimization | Charger une ancienne partie, la dupliquer, avancer et recharger. Mesurer avant de revendiquer un gain. |
| Règles et documentation de conception | game-docs | Relier la règle au code et au test qui la vérifie. |

Ajouter les autres compétences pertinentes si le périmètre change. Si un skill est indisponible, signaler la limite. Conserver les règles de jeu dans packages/engine et partager les prédicats entre moteur et interface. Pour chaque changement, tester le scénario nominal, une limite et une régression. Lancer npm test et npm run build. Pour les changements de persistance, tester sur une base isolée. Vérifier les parcours d’interface modifiés dans un navigateur. Indiquer ce qui a réellement été testé, les scénarios simulés et les limites restantes.
