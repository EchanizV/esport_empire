# V2.0.1 — Diagnostic des conflits de sponsoring

- Diagnostic partagé entre le moteur et l’interface : exclusivité sectorielle, marque déjà signée, naming, sponsor principal, emplacement maillot et infrastructure sont distingués. Le partenaire bloquant, le périmètre et le jour de fin sont indiqués.
- Les formulaires affichent les incompatibilités avant le démarchage ou la signature. Le secteur de chaque contrat est visible dans la liste des dossiers.
- Les contrats expirés, annulés ou non signés ne réservent pas un secteur. Les secteurs inconnus ne sont plus comparés comme s’ils étaient identiques. Les contrats sans périmètre explicite sont traités comme des contrats d’organisation, conformément à la migration historique.
- Les règles de réservation existantes (un sponsor principal et un naming par périmètre compatible, maillot et exclusivités) restent en vigueur. Aucune modification ni suppression de contrat existant.
- Reproduction : Basic-Fit est signé avec un sponsor principal exclusif Orange déjà actif, en choisissant un partenariat secondaire, sans emplacement réservé.
- Aucun changement de schéma PostgreSQL. Conserver `.env` et les volumes.

## Validation
Voir `validation/v201-*.log`. La compilation Angular/SCSS/NestJS et Docker n’ont pas été exécutées ici : dépendances non installées et `npm ping` échoue avec `EAI_AGAIN`. La sauvegarde précise signalée n’est pas disponible ; le motif exact du conflit initial doit être confirmé dans le nouveau formulaire.

- 297 tests Node (291 historiques + 6 nouveaux) réussis. 6 contrôles statiques UI réussis. Compilation TypeScript du moteur et des tests réussie.
