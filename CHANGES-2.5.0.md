# Esport Empire 2.5.0 — Arène

## Installation

Conservez une sauvegarde de PostgreSQL, le nom de projet Docker Compose, le fichier .env et le volume empire_data de la précédente installation. Décompressez l’archive dans votre dossier de travail. Sous Windows, ouvrez Docker Desktop en mode Linux et lancez Lancer-Esport-Empire.cmd. Autre possibilité, exécutez docker compose up -d --build dans le dossier contenant compose.yaml. Ouvrez http://127.0.0.1:3000 et vérifiez la version 2.5.0. Le jeu reste conçu pour un usage local.

Aucune modification de la base ni des règles de simulation. Le thème par défaut porte désormais le nom Arène. Si la préférence enregistrée est Club ou Discipline, sélectionnez Arène pour voir la palette violette.

## Repères

- Accueil. Reprenez la dernière carrière enregistrée ou accédez directement à la configuration. Les autres sauvegardes restent accessibles individuellement.
- Tableau de bord. Les quatre indicateurs ouvrent la page correspondante. Personnaliser permet de choisir les rubriques visibles.
- Navigation. Ctrl+K ou Cmd+K ouvre la recherche. Les accents sont facultatifs. Entrée ouvre le premier résultat et Échap efface la recherche.
- Effectifs et mercato. La première colonne reste visible sur grand écran. Jusqu’à 900 pixels de largeur, les lignes deviennent des fiches avec les mêmes données et actions.
- Calendrier. Une ligne marquée « Vous » permet de situer son club au classement.

## Ressources

Le thème est défini dans apps/web/src/styles/_studio.scss. Les ressources d’interface sont locales dans apps/web/src/assets/studio. L’emblème provient du projet Esport Empire. L’illustration d’arène a été générée pour cette version. Les polices Manrope et Barlow Condensed et les pictogrammes Lucide sont accompagnés de leurs licences. Les médias externes de joueurs et d’organisations restent soumis à leur disponibilité.

Les anciennes instructions de remplacement du logo SVG s’appliquent au logo de secours. Le visuel principal et le favori du navigateur utilisent désormais crest.png.
