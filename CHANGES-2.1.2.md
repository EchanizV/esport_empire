# V2.1.2 — Merchandising, prestige commercial et correctif mercato

## Merchandising

- Six produits (maillot, T-shirt, sweat, casquette, veste, écharpe) ; coût de base, facteur de production régional, volume et équipementier actif déterminent le coût unitaire.
- Un contrat textile actif et applicable au périmètre de la collection peut réduire les coûts et modifier le prix de vente conseillé. Un partenaire matériel gaming ou un contrat de naming d'infrastructure n'est pas un fabricant textile. Les réductions ne se cumulent pas ; la meilleure offre de fabrication s'applique.
- Le joueur choisit le produit, le périmètre, la quantité et le prix de vente, pas le coût. Le serveur recalcule et débite la production, même si un coût est envoyé dans le JSON d'action.
- Les lots stockent leur coût d'origine, le fabricant et le périmètre. Les anciennes collections ne sont pas recalculées ; les marges historiques sans coût connu ne sont pas inventées.
- L'expiration d'un partenariat change les futures productions, pas les lots déjà payés.

## Sponsoring

- 473 marques réévaluées par niveaux de prestige. Marques fictives de départ conservées, pour éviter de bloquer une carrière amateur.
- Logitech G : 1 500 000 supporters ; HyperX : 100 000 ; naming x2, naming d'infrastructure x1,5. Les seuils portent sur `State.fans` (audience globale du club), pas sur la somme potentiellement redondante des abonnés des différentes plateformes.
- Les plafonds mensuels tiennent compte de la marque, du prestige, de l'audience, du marché, du niveau du partenariat, des droits exclusifs, du commercial et des contre-offres. Les valeurs sont des paramètres d'équilibrage fictifs, pas des conditions réelles de marques.
- Seuil visible avant démarchage ; filtre des marques accessibles, contrôle au démarchage, à la réponse et à la signature. Les contrats actifs conservent leurs montants et leur durée. Les offres ouvertes déjà chiffrées conservent le montant proposé mais doivent respecter le nouveau seuil lors de la signature.
- Le catalogue régional et les négociations concurrentes de la V2.1.1 sont conservés.

## Mercato mondial

- Le template créait une ligne pour chaque transfert IA, même lorsque son contenu était masqué par une condition. Le filtrage est désormais effectué avant le rendu par `ui/transfer-offers.ts`.
- Sélecteur des offres reçues/envoyées, filtre des dossiers en cours, historique accessible et message d'état vide explicite. Les boutons d'acceptation, de refus et de contre-proposition sont conservés. Les offres IA ne sont pas supprimées du moteur.

## Développement

- `packages/engine/merchandising.ts` : catalogue et conditions de production.
- `packages/engine/sponsor-prestige.ts` : seuils, groupes de marques et montants de base.
- `packages/engine/treasury.ts` : plafonds et validation des offres.
- `apps/web/src/ui/transfer-offers.ts` : sélection des offres du club.
- Aucun changement au schéma Prisma. Conserver `.env` et les volumes PostgreSQL.
- Les prix et seuils sont des choix de gameplay. Les effets sur une longue carrière restent à équilibrer en partie réelle.
- Les tests historiques Orange utilisent une audience compatible avec les nouveaux seuils ; leurs assertions de naming, exclusivité et paiement sont conservées.
- TypeScript et tests automatisés exécutés hors ligne ; compilation Angular/SCSS complète et Docker non vérifiés.
