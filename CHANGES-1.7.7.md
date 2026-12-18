# V1.7.7 — Correctif des engagements contractuels

- Les cinq engagements utilisent des boutons accessibles `role=checkbox`, avec état `aria-checked` et clic sur toute la carte. Pas de dépendance à l'événement `change` du navigateur pour ces engagements.
- Les sélections sont cumulables et réversibles ; l'état contractuel reste la source du coût et de l'intérêt estimé.
- Les autres checkbox natives conservent leur sémantique et reçoivent un style sombre explicite avec coche, focus, état désactivé et prise en charge du contraste forcé.
- Aucune migration BDD ni modification des contrats signés.

## Validation
5 tests ciblés réussis (sélection, coût, tryouts et négociation). Contrôle TypeScript du contrôleur web avec déclarations Angular de substitution réussi. Fixture Chromium sur 5 résolutions avec cascade SCSS représentée en CSS natif et vrai helper de sélection : clic texte/carré, clavier, budget, désactivation, footer et checkbox globale réussis. Voir `validation/v177-*`.

L'exécution Angular réelle, la compilation Dart Sass et Docker n'ont pas été vérifiées dans cet environnement. Le défaut visuel natif est reproduit par le code précédent ; la cause exacte du clic inopérant dans l'environnement utilisateur n'est pas confirmée.
