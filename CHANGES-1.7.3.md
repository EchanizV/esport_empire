# V1.7.3 — Correctif interface et sélection des engagements

- Les cases à cocher héritaient du `min-height:39px` des champs texte de `_broadcast.scss` : elles étaient déformées. Le module `_forms.scss` rétablit les contrôles natifs, un carré de 18 px et l'accent du thème. Le texte et la carte entière restent cliquables via le label ; le clavier et l'état désactivé sont préservés.
- Les engagements utilisent une liaison `[checked]` et un événement `(change)` explicites ; le modèle de contrat est mis à jour sans muter les autres choix. Le coût et l'intérêt estimé lisent ce même modèle.
- La fenêtre de négociation native est centrée dans le viewport. Les engagements sont sur deux colonnes sur ordinateur, une sur petit écran. En-tête et pied de fenêtre ne défilent pas ; la zone centrale est défilable. Les styles spécifiques sont isolés dans `_recruit-contract.scss`, chargé après les règles générales.
- Aucun changement moteur, schéma PostgreSQL ou format de sauvegarde.

## Vérifications

- 4 tests ciblés réussis (3 essais/contrats existants + nouveau test de sélection et désélection, coût et validation des engagements).
- Contrôle TypeScript du contrôleur web avec déclarations Angular de substitution réussi.
- Chromium : 5 résolutions (390, 768, 1158, 1440, 1920 px), intégralité de la cascade de styles dans l'ordre des modules (variables Sass substituées), HTML représentatif dérivé du template. Vérification du centrage, des dimensions des cases, du clic sur le libellé, du clavier, du total de démonstration, du pied de fenêtre, d'Escape et d'une case hors modal. Journal `validation/v173-browser.log`.
- Le navigateur ne charge pas une application Angular compilée dans ce test. Compilation Angular/Dart Sass, exécution Docker et parcours de bout en bout avec sauvegarde restent à vérifier localement. Les 247 tests de la version précédente n'ont pas été réexécutés intégralement.

## Recette locale

1. Ouvrir un rapport de tryout et cliquer sur Proposer un contrat.
2. Cocher « Cours d'anglais » (+300 €) puis « Matériel et équipement » (+250 €). Le budget supplémentaire doit afficher 550 €, puis 250 € en décochant les cours. L'intérêt estimé doit se recalculer selon le profil.
3. Vérifier la navigation Tab/Espace, le défilement interne, le bouton d'envoi et la fermeture par Échap.
4. Envoyer une offre et vérifier que les engagements restent associés à l'offre lors de la réponse du joueur et de la confirmation de signature.
5. Tester également une case dans Mercato ou Détections & essais.
