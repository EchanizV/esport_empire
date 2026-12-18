# V2.4.0 — Mercato et décisions des clubs

Sur l’accueil, une offre nécessitant une réponse apparaît dans les échéances. Sélectionnez-la pour ouvrir le marché mondial sur le bon dossier. Le filtre reçu ou envoyé est ajusté automatiquement. Les offres historiques sans identifiant d’équipe utilisent la division actuelle du joueur lorsqu’elle est connue.

Les offres générées par les clubs indiquent leur motivation initiale. Un poste vacant donne un bonus. Le projet de formation favorise la marge de progression, la performance favorise le niveau actuel et la rentabilité pénalise davantage le coût. À égalité, l’identifiant départage les joueurs. Les joueurs mis en vente restent prioritaires parmi les cibles abordables. Le club vérifie le coût de transfert et quatre mois de salaire au plafond de l’offre envisagée, ou trois mois de salaire pour un recrutement libre immédiat. Ce calcul ne bloque pas les fonds des offres parallèles.

Le nombre de contre-propositions utilisées est visible. Le bouton se désactive après trois tours. L’avance jusqu’à décision protège le dernier jour de réponse. Le bouton +7 j peut laisser expirer une offre.

Aucune modification de schéma. Les anciennes offres restent lisibles sans motif inventé. Pour l’installation, suivre CHANGES-2.3.0.md en vérifiant la version 2.4.0. Conserver le nom du projet Docker Compose et le volume de données.

Code et tests associés dans packages/engine/market-decisions.ts, packages/engine/market-decisions.test.ts et packages/engine/world.ts.

## Recette reproductible

- npm test exécute les tests du moteur, de l’interface et des vues.
- node --import tsx scripts/market-smoke.ts simule sept jours par discipline. Il vérifie les montants, les motivations et la compatibilité des disciplines pour les offres émises. Une discipline sans offre ne valide que le déroulement du calendrier. Pour la graine 42, onze offres ont été observées sur trois des trente-deux parties.
- node --import tsx scripts/endurance.ts 0 365 simule une saison de League of Legends avec un propriétaire solvable et un effectif préparé. Ce scénario vérifie la continuité et la reprise de partie, sans mesurer la difficulté.
