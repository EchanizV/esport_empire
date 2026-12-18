# Esport Empire — V2.1.7 · Commercial Growth

Livraison cumulative basée sur la V2.1.2. Aucun changement de schéma Prisma. Conserver `.env` et le volume PostgreSQL.

## V2.1.3 — Boutique et collections
- Merchandising : tableau de bord (chiffre d'affaires, stock et royalties), collections permanentes, éditions limitées et collections joueur.
- Éditions spéciales : 500 unités maximum, une seule production de même édition/produit/périmètre/joueur. Le joueur doit être sous contrat dans la division choisie ; personnalisation possible sur maillots, t-shirts et sweats.
- Les éditions spéciales coûtent davantage à produire, ont un prix conseillé supérieur et une attractivité simulée. La note d'un joueur encore sous contrat augmente l'attractivité de sa collection ; après son départ, elle diminue.
- Le marché quotidien est partagé entre collections : le nombre de lots ne multiplie plus artificiellement la demande. Les prix élevés réduisent les ventes. Les quantités réellement vendues sont bornées par les stocks et la demande.

## V2.1.4 — Conditions équipementiers
- Dans Finances > Sponsors, demander une formule de fabrication (équipementier uniquement, hors naming infrastructure) ou modifier la formule lors d'une contre-proposition.
- Standard : conditions existantes ; remise : coût fabricant ×0,85 et plafond cash ×0,85 ; stock offert : 100 unités au total par contrat et plafond cash ×0,80 ; royalties : coût fabricant ×0,65, 12 % du chiffre d'affaires du lot et plafond cash ×0,90.
- Les coefficients viennent en supplément des tarifs propres à la marque, du volume et de la région. Les stocks offerts sont consommés à la production, sans double utilisation. Les royalties suivent le lot jusqu'à épuisement, y compris après expiration du partenariat. Le fabricant est sélectionné automatiquement selon le plus faible coût initial (pas la marge future). Les anciens lots restent inchangés.

## V2.1.5 — Renouvellement et engagements
- Demander un renouvellement entre J-14 et J+30 par rapport à la fin du contrat précédent. L'offre est séparée du contrat actif et la signature est possible après son terme, sous réserve d'éligibilité et d'exclusivités. Rien n'est signé automatiquement.
- Négocier taux minimal de victoires, nombre de publications/streams sur 30 jours et croissance d'audience visée, à la demande comme en contre-proposition. Les engagements sportifs et médiatiques continuent d'être évalués par le moteur historique. Le seuil d'audience de fin de contrat reste un objectif indicatif, non une condition de résiliation mensuelle. Les exigences plus élevées peuvent légèrement relever le plafond budgétaire simulé.

## V2.1.6 — Financement d'un recrutement
- Finances > Sponsors > Faire financer un recrutement : choisir un sponsor actif, une division et un joueur non signé par le club (niveau 60+). Chercher par pseudo, 2 caractères minimum.
- Réponse après trois jours, acceptation explicite. Accord valable au plus 30 jours et jamais au-delà de la fin du contrat sponsor. Un financement par contrat, pas de cumul pour un même joueur. Plafond simulé : au plus deux mensualités du sponsor, 100 000 € et montant lié au profil du joueur.
- Versement uniquement au moment d'une signature directe réussie, à hauteur des frais de transfert et de prime de signature réellement engagés, dans la limite de l'offre. Aucun versement anticipé libre. Les autres voies (enchères, accords futurs, prêts) ne sont pas couvertes. Le financement ne remplace pas les contrôles d'éligibilité, de salaire ou du directeur financier.

## V2.1.7 — Popularité et équilibre économique
- Chaque semaine, progression organique selon les résultats des divisions, leur public et la présence de joueurs vedettes. Historique des 104 dernières semaines ; les 12 dernières sont affichées dans Marketing.
- Audience globale et audience régionale restent synchronisées, sans addition des abonnés de réseaux sociaux. Les seuils de prestige V2.1.2 sont conservés (HyperX 100 000, Logitech G 1 500 000).
- Appels d'offres ciblés selon marché et secteur, jusqu'à trois marques, en respectant le plafond global de dossiers ouverts.
- Nouvelle calibration des ventes, sans garantie d'écoulement du stock. Les montants, objectifs et facteurs sont des paramètres fictifs du jeu, pas les contrats réels des marques. Le modèle reste simplifié et non calibré sur plusieurs saisons de parties réelles.

## Développement
- `packages/engine/commercial-growth.ts` : formules, subventions, croissance organique.
- `packages/engine/merchandising.ts` : devis et ventes.
- `packages/engine/treasury.ts` : contrats, renouvellements, appels d'offres.
- `apps/web/src/main.ts` et `app.html` : interface existante Imperial Neon, sans refonte complète des composants.

## Validation
- 330 tests moteur/utilitaires : 330 réussis (321 historiques + 9 nouveaux).
- 11 contrôles statiques du frontend : tous réussis.
- TypeScript strict moteur : réussi. Contrôleur web vérifié avec déclarations Angular de substitution, pas avec le compilateur de templates.
- Migration testée sur une carrière réellement générée par la V2.1.2 (3 904 joueurs, 1 stock, 1 contrat, trésorerie et audience inchangées ; avance de 7 jours réussie).
- Registre npm inaccessible (`EAI_AGAIN`), donc compilation Angular/SCSS/NestJS complète, Docker et test en navigateur réel non exécutés.
- Journaux `validation/v217-*.log`.

## Installation

```sh
docker compose build app
docker compose up -d --force-recreate app
```

Vérifier `http://localhost:3000/api/version` (2.1.7) puis Ctrl+F5. Ne pas utiliser `docker compose down -v`.
