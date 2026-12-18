# V1.7.9 — Éligibilité officielle

- Diagnostic nominatif de l'effectif : contrats expirés, réserve/ académie, âge, permis en attente/refusé/requis ; date prévue de décision administrative et bouton de dépôt de dossier lorsque nécessaire.
- Compteurs distincts des joueurs éligibles et des résidents éligibles. Les règles administratives et quotas officiels restent en vigueur ; les scrims en ligne ne sont pas affectés.
- Une composition manuelle invalide ou obsolète revient à la sélection automatique réglementaire si possible ; la composition manuelle valide reste prioritaire.
- Le compteur de présaison indique le temps avant le premier split plutôt que sa fin.
- Dockerfile : paramètres de réessai npm en cas de coupure réseau.
- Aucune migration de schéma ni suppression de sauvegarde.

Validation : compilation TypeScript moteur et contrôleur (déclarations Angular de substitution), 7 tests ciblés réussis et 5 tests historiques sélectionnés réussis. La fixture de quota historique déclare maintenant une véritable durée de contrat. Compilation Angular complète, Docker et suite historique intégrale non exécutés. Le roster de la capture a été reproduit avec trois dossiers en attente ; l'état administratif exact de la sauvegarde du joueur n'est pas disponible.
