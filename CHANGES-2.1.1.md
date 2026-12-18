# V2.1.1 — Marchés commerciaux & recrutement

## Sponsoring

- Marchés commerciaux ciblés par marque (marchés multiples possibles, groupes internationaux conservés).
- Catalogue enrichi en automobile, banques et santé, notamment en Corée, Japon, Europe, Amérique du Nord, Brésil et Asie du Sud/Est. Les anciens identifiants sont conservés.
- Renault Korea (anciennement Renault Samsung Motors) est un prospect coréen uniquement. Les alias Samsung Motors et Renault Samsung Motors fonctionnent dans la recherche. Référence : https://www.renaultgroup.com/en/magazine/our-group-news/renault-in-korea-twenty-five-years-that-have-shaped-our-international-expansion/
- Basic-Fit est régionalisé en Europe. Référence : https://corporate.basic-fit.com/about-us
- Le ciblage commercial est une sélection éditoriale simulée, pas un inventaire exhaustif et certifié des pays d'implantation.
- Marques régionales prioritaires, option pour masquer les groupes internationaux.
- Dossiers directs simultanés (30 dossiers ouverts au maximum) ; interdiction des demandes en double à la même marque sur un périmètre commun. Les clauses des contrats actifs restent vérifiées à la demande et à la signature. Aucun contrat n'est signé automatiquement.
- Budgets simulés différenciés de manière déterministe selon la marque ; délai de réponse de trois jours, contre-offres inchangées.
- Tableau de comparaison par secteur : revenu mensuel, durée, montant total théorique, périmètre, exclusivité, obligations et échéance. Actions de signature et de retrait.

## Recrutement

- Effectifs > Joueurs en attente et Détections & essais > Tryouts : suspendre/réouvrir les candidatures spontanées pour toute l'organisation. Persistance par sauvegarde ; les candidatures reçues et les mails existants ne sont pas supprimés. Les recommandations internes ne sont pas bloquées.
- Détections : fermeture manuelle et archivage retirent du vivier les candidats provenant uniquement de la campagne, ainsi que leurs sélections de groupe non envoyées. Les invitations déjà envoyées, essais en cours, rapports, autres candidatures et recommandations retenues restent conservés.
- Une collecte qui atteint sa date limite ou sa capacité laisse le vivier ouvert pour examiner les candidatures jusqu'à fermeture manuelle.
- Migration : une ancienne campagne marquée fermée est considérée comme clôturée, car les anciennes sauvegardes ne distinguent pas fermeture automatique et manuelle. L'historique reste consultable.

## Développement

- `packages/engine/commercial-data.ts` : catalogue et ciblage régional, alias de recherche.
- `packages/engine/treasury.ts` : dossiers concurrentiels, validations à la signature.
- `packages/engine/recruitment.ts` : réglages, migration, fermeture des viviers.
- `apps/web/src/ui/recruitment-workspace.ts` : vivier et compteurs.
- `apps/web/src/styles/pages/_finance.scss` : comparateur défilable.
- Aucun changement de schéma Prisma. Conserver `.env` et les volumes PostgreSQL.
- Validation locale du moteur via TypeScript/Node et contrôles statiques du frontend. La compilation Angular réelle et Docker ne sont pas exécutés ici.
