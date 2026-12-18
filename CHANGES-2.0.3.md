# V2.0.3 — League Database

- Noms de clubs documentés par ligue (saison 2026), avec une liste complémentaire indépendante des effectifs historiques `real-data.ts`.
- 66 références de clubs dans sept circuits : LCK CL, NACL, Circuito Desafiante, CBLOL, LFL, Nexus League, LCP. Les effectifs inconnus restent fictifs ; ne pas assimiler un nom de club réel à un effectif vérifié.
- NACL et Circuito Desafiante sont les successeurs des circuits Academy. Les noms historiques sont affichés, sans dupliquer les championnats et leurs IDs. Les règles sportives restent modélisées.
- Les sept circuits sont peuplés dans l'annuaire pour les carrières LoL, même s'ils ne sont pas la ligue active. LCK CL/LDL restent des circuits de développement ; leurs accès sont simulés.
- Les clubs fictifs disposent de noms déterministes distincts, testés sur les circuits des 32 disciplines actives. Les listes de scrims dédoublonnent les IDs, pas les noms. Les noms de véritables organisations multi-jeux peuvent rester identiques dans des disciplines différentes.
- Migration des anciens noms génériques avec conservation des identifiants, joueurs, contrats, trésorerie et résultats. Les rencontres futures et les compositions de compétitions personnalisées actives suivent les noms actualisés. Les anciens journaux de match ne sont pas réécrits rétroactivement.
- Recherche des clubs par nom ou ligue, mention « Effectif initial simulé » lorsque le nom est documenté mais le roster non vérifié. L'éditeur refuse de nouveaux doublons dans une discipline et protège les noms choisis manuellement.
- Cibles supplémentaires pour la synchronisation des logos de ligues PandaScore, sous réserve de disponibilité des images et de l'accès API.
- Aucun changement de schéma Prisma. Les métadonnées sont enregistrées dans la sauvegarde JSON.

## Sources et édition

Voir `packages/engine/club-catalog.ts` pour les listes de clubs et les URL de référence. Les effectifs déjà documentés proviennent du catalogue précédent et ne constituent pas tous un instantané à la même date. AEGIS est un nom historique français et n'est pas injecté dans des ligues étrangères ; il n'est pas réintroduit comme participant avéré de la saison 2026.

NACL : https://lolesports.com/en-US/news/introducing-the-north-american-challengers-league
Circuito Desafiante : https://liquipedia.net/leagueoflegends/Circuito_Desafiante
AEGIS : https://liquipedia.net/leagueoflegends/AEGIS

## Développeur

- `club-catalog.ts` : noms documentés et génération fictive.
- `ecosystem.ts` : noms, règles, tailles de ligues et alias.
- `world.ts` : création et réparation des noms existants ; annuaire.
- `management.ts` : adversaires de scrims.
- `season.ts` : protection contre les doublons lors des modifications manuelles.
- `club-catalog.test.ts` : tests de non-régression dédiés.
