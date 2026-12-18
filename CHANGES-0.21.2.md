# V0.21.2 — Sporting Quality

Mise à jour de stabilisation, sans changement de schéma PostgreSQL.

## Interface
- Calendrier : choix par identifiant de division (deux divisions du même jeu sont distinctes), prochaines rencontres filtrées, résultats des équipes du club par défaut. Option pour afficher également les matchs des ligues actuelles. Le tableau d'accueil garde la prochaine rencontre du club toutes divisions confondues.
- Mercato : recherche par pseudo ou identifiant ladder, filtres discipline, nationalité, rôle, âge maximal, salaire maximal, agent libre/sous contrat et shortlist. Tri par pseudo, salaire, âge ou buyout, 40 résultats par page et mise en cache du résultat tant que les filtres et la sauvegarde restent inchangés. Le tri n'utilise pas les attributs cachés.
- Négociation joueur : fenêtre modale, erreurs visibles, fermeture explicite. Observer/shortlister un joueur ne ferme plus la fenêtre et actualise le profil. Le formulaire de contrat existant et ses clauses médias sont conservés.
- Erreurs API : message explicite si une réponse serveur n'est pas un JSON valide (par exemple erreur de proxy).

## Moteur
- Les équipes IA sélectionnent leurs joueurs à partir du vivier éligible (contrat actif, discipline, âge, quota local), en privilégiant les postes manquants de la même façon que la sélection automatique du joueur. Cela évite les faux forfaits quand les meilleurs joueurs individuels dépassent le quota.
- Les nouveaux rapports de match utilisent le naming commercial de la division à la date du match. Les anciens résultats ne sont pas réécrits.
- Les recettes de streaming non encore versées sont soldées avec le partage initial lors d'un changement de clause ou plateforme, d'un transfert, d'une résiliation, d'une fermeture de division ou d'un départ de dirigeant. La part club va à l'employeur concerné. Le règlement ne génère pas de nouvelles heures de streaming et ne peut pas être versé deux fois. Les sommes sont arrondies en euros comme précédemment.

## Vérifications et limites
- Tests du moteur : anciens scénarios plus six tests de régression.
- Compilation TypeScript stricte du moteur et du contrôleur (déclarations Angular minimales, pas une compilation Angular complète).
- Test du contrôleur avec Team Liquid Valorant : calendrier par équipe ou ligue, navigation scrims, filtres, pagination, sélection joueur, shortlist sans fermer le formulaire.
- Migration d'une carrière réelle créée et avancée avec le moteur de l'archive V0.21.1 : 3 794 joueurs, 35 matchs, neuf contrats et 3 504 000 € conservés. Une journée supplémentaire a été simulée après migration.
- Pas de mise à jour des rosters et sponsors documentés dans ce patch. Les règles sportives restent des modèles, pas les règlements exhaustifs. Les tests de contrôleur ne remplacent pas un test de rendu ou une interaction dans un navigateur. Registre npm inaccessible ; compilation Angular/NestJS complète et Docker non vérifiés.

Installation : sauvegarder la base PostgreSQL, arrêter les conteneurs (`docker compose stop`), remplacer les fichiers du projet, conserver le volume et relancer (`docker compose up --build -d`).
