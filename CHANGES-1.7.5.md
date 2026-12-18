# V1.7.5 — Archivage des détections

- Bouton × pour masquer les campagnes clôturées, manuellement ou automatiquement.
- Archivage persistant dans l'état de carrière (champ facultatif `archived`), sans suppression des candidatures, essais, rapports ou négociations.
- Les candidats libres restent disponibles dans Tryouts ; les badges Détection ne comptent plus les campagnes archivées.
- Validation côté moteur : seules les campagnes clôturées de l'équipe sélectionnée peuvent être archivées. Aucun coût.
- Pas de migration PostgreSQL. Les anciennes campagnes sont visibles par défaut.

## Validation
10 tests ciblés réussis, dont deux nouveaux tests d'archivage. Contrôle TypeScript strict du moteur et de la projection de recrutement réussi. Compilation Angular/Dart Sass, suite complète et démarrage Docker non vérifiés.
