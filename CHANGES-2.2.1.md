# V2.2.1 — Correctif compilation Angular

## Diagnostic

Le journal Docker de la V2.2.0 signale `NG3: The containing function or module body is too large for control flow analysis` lors de la vérification du template Angular. Le composant racine importait déjà CommonModule et FormsModule ; les diagnostics NG8103 en fin de template ne justifient pas de supprimer les directives.

## Découpage

Huit composants standalone ont été ajoutés dans `apps/web/src/features/` : finances, marché mondial, calendrier, supporters, éditeur, opportunités, contrats futurs et fenêtres de chat. Le template racine passe de 5636 à 3587 lignes. Chaque vue reçoit le contrôleur App existant via une entrée typée `vm`, utilise ses méthodes et modifie ses champs sans créer une seconde carrière. Les imports de composants sont explicites, la prévisualisation financière reste dans la portée du marché des slots et le dialogue de recrutement reste avec son ViewChild dans App. Les styles restent globaux, les hôtes utilisent `display: contents`.

Aucune modification fonctionnelle du moteur, du schéma Prisma, ni des sauvegardes. `strictTemplates` reste activé. Ce découpage est une première étape, pas encore une architecture complète avec services et routes.

## Validation

- 3949 liaisons et interpolations originales conservées (comparaison statique hors préfixe `vm.`).
- 14 contrôles statiques réussis ; contrôle TypeScript du contrôleur et des nouveaux composants avec déclarations Angular de substitution réussi.
- Compilation Angular AOT, Sass et Docker non exécutées : registre npm inaccessible (`EAI_AGAIN`). Le dépassement de capacité ne peut être considéré comme définitivement résolu avant `npm run build` sur un environnement disposant des dépendances.

## Installation

Remplacer les sources sans supprimer `.env` ni le volume PostgreSQL. `docker compose build app` puis, uniquement si le build réussit, `docker compose up -d --force-recreate app`.

- Suite de régression : 336/336 tests réussis, exécutés sur les sources V2.2.1 compilées hors ligne avec TypeScript.
