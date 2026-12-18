# V0.23.0 — Locker Room

## Fonctionnalités
- Sportif → Vestiaire : moral, cohésion, intégration, confiance envers le coach, satisfaction du temps de jeu, hiérarchie, affinités et groupes d'amitié, demandes de départ.
- Six traits déterministes par joueur (ambition, ego, professionnalisme, leadership, adaptabilité, esprit collectif). Les traits, y compris ceux des professionnels réels, sont entièrement fictifs et ne décrivent pas les personnes réelles. Visibles pour les membres de son effectif dans la fiche joueur.
- Évaluation tous les sept jours, à partir des rapports compétitifs enregistrés et des apparitions effectives. Les matchs dépourvus de statistiques individuelles ne sont pas interprétés comme des absences.
- Entretiens individuels (soutien, coach, challenge, promesse de temps de jeu). Délai de 14 jours entre deux entretiens du même joueur. Une promesse impose 60 % des rencontres enregistrées pendant 28 jours ; bilan à l'évaluation hebdomadaire suivante si nécessaire. Si aucun rapport individuel n'est disponible, la promesse n'est pas évaluée.
- Réunions collectives avec un coach, tous les 14 jours, amélioration des relations et de la confiance ; médiations et nominations de capitaines existantes conservées.
- Mécontentement prolongé : possibilité de demande de transfert. Notifications structurées dans la messagerie et redirection vers la division concernée. Les demandes historiques liées à un moral très bas restent possibles.
- Les relations et la cohésion existantes sont conservées. Les caractéristiques sociales influencent les affinités et la force en match, avec un ajustement supplémentaire plafonné à -3/+2. Aucun bonus avant le premier bilan.
- Le suivi par division est réinitialisé en cas de changement de division ou de départ. La personnalité déterministe est conservée. L'identité et les contrats ne sont pas modifiés.

## Limites
Les groupes sont des composantes de liens d'amitié, pas des factions autonomes avec stratégies. L'intégration linguistique repose sur le modèle fictif existant. Les statistiques de temps de jeu ne sont pas rétroactives. Le vestiaire détaillé concerne les divisions contrôlées par le joueur ; les clubs IA conservent leurs mécaniques existantes. Les autres systèmes (finance, sponsors, etc.) ne sont pas refondus. La compilation complète Angular/NestJS et le rendu Docker ne sont pas vérifiés dans cet environnement.

## Validation
209 tests du moteur, dont 6 nouveaux. Compilation TypeScript stricte du moteur et contrôle de types du contrôleur Angular avec déclarations minimales. Migration testée avec une carrière Team Liquid générée par l'ancien moteur (identique V0.22.2/V0.22.3), préservation des effectifs, finances et rapports de match. Aucun changement de schéma PostgreSQL.

Contrôleur : sélection TL Valorant, entretien et retour depuis le message vers la bonne équipe testés avec des stubs Angular.
