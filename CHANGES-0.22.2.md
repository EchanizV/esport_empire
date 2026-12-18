# V0.22.2 — Identités des joueurs

## Données publiques
Le catalogue historique 2026 contient 392 identités distinctes par jeu : 220 LoL, 20 CS2, 136 Valorant, 6 Overwatch, 4 PUBG et 6 Rocket League. Les noms civils publics sont documentés dans `packages/engine/real-identities.ts`, avec leurs liens de référence (HLTV, VLR, Leaguepedia, Liquipedia et autres sources spécialisées). L'indicateur de couverture vérifie que chaque profil du catalogue a une entrée, pas que les données publiques sont exhaustives pour l'ensemble de l'esport. Les âges, nationalités de la base historique, attributs et effectifs ne sont pas recalibrés dans cette mise à jour. Certains pays historiques peuvent différer de la nationalité réelle. Les noms utilisent les translittérations publiées dans les sources.

## Identités fictives
`packages/engine/identities.ts` contient des listes de prénoms et noms pour 57 pays. Les combinaisons sont fictives, déterministes et persistantes, et peuvent fortuitement être identiques à un nom réel. Elles ne dépendent pas du pseudo du joueur. Les identités personnalisées par l'utilisateur restent prioritaires. Les noms fictifs qui étaient calculés à l'affichage dans les anciennes versions sont recalculés une fois, puis conservés. Une identité réelle est liée à une clé stable distincte du pseudo et du club ; les joueurs réels hors du club de l'utilisateur ne reçoivent plus de noms fictifs. Lorsqu'une identité réelle n'est pas reconnue, elle reste non renseignée.

## Migration
Les joueurs déjà identifiés dans le catalogue et les adversaires historiques sont reconnus à partir des identifiants et des caractéristiques de leur effectif d'origine. Une ancienne identité adverse dont le pseudo ou la nationalité a été modifié manuellement avant la migration peut ne pas être reconnue. Aucun changement de schéma PostgreSQL, de salaire ou de résultat. Les noms de jeu et les ID des joueurs sont conservés.

## Interface
Les fiches affichent l'identité et la provenance, avec un lien public lorsqu'il existe. Le filtre du mercato recherche le pseudo, le compte ladder ou le nom civil. Les statistiques sont toujours issues des rapports de la carrière simulée et ne sont pas des statistiques historiques réelles.

## Vérification
Compilation TypeScript stricte du moteur, vérification du contrôleur Angular avec déclarations minimales des modules, et migration de carrières créées par le moteur V0.22.1 (T1, Team Liquid, Team Vitality). La compilation Angular/NestJS complète et Docker ne sont pas vérifiés ici.

La suite complète passe : 203/203 tests (199 hérités + 4 nouveaux).
