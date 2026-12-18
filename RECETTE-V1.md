# Recette de préversion V1 — Esport Empire

Utiliser une copie de la sauvegarde ou une nouvelle carrière de test. Conserver la base PostgreSQL. Faire remonter le numéro de version, la carrière, la discipline, le jour, l'action précise, le résultat attendu et observé, une capture et éventuellement les logs (`docker compose logs --tail=100 app`). Ne jamais inclure le token PandaScore dans les logs partagés.

| Scénario | Étapes et résultat attendu | Priorité |
|---|---|---|
| Installation | Reconstruire Docker, vérifier page d'accueil et absence d'erreur API | Bloquant |
| Sauvegardes | Ouvrir une V0.30, avancer 1 jour, recharger, créer une seconde carrière, supprimer uniquement cette seconde carrière | Bloquant |
| Biographies | Synchroniser PandaScore, vérifier Faker et quelques autres profils, vérifier qu'un âge inconnu n'est pas présenté comme réel | Haute |
| Effectifs | Promouvoir/rétrograder un joueur sous contrat, contrôler la composition et la masse salariale | Bloquant |
| Discussions | Joueur : encouragement deux fois le même jour ; vérifier +3 maximum puis recharger. Staff : demander un rapport de préparation. Agence : demander un poste et un budget | Haute |
| Réserve / académie | Constituer deux groupes complets et avancer cinq semaines, examiner le classement, provoquer un forfait en retirant un joueur | Haute |
| Contrat | Proposer une prolongation, examiner une contre-offre, retirer, reproposer, signer et vérifier les finances et la nouvelle échéance | Bloquant |
| Clause | Choisir un contrat court avec une condition réaliste de matchs ; faire jouer le joueur et vérifier le déclenchement à l'échéance ; répéter sans atteindre le seuil | Haute |
| Transferts | Offre interclubs, contre-proposition, signature ou refus, vérification de la relation dans l'annuaire | Bloquant |
| Compétitions | Jouer un split LoL, CS2/Valorant, Rocket League et un lobby BR ; vérifier dates, score, playoffs et classement | Bloquant |
| Replay | Ouvrir des résultats nouveaux et anciens, lire/pause/vitesse, inspecter phases et scores, tester un forfait et un lobby | Haute |
| Endurance | Simuler 1 saison puis 3 saisons sur une nouvelle carrière, sauvegarder/recharger et surveiller temps de réponse et finances | Bloquant |

## Conditions avant V1
- Installation Docker reproductible, compilation Angular/NestJS et parcours principaux réussis sur une vraie machine.
- Aucun bug bloquant de sauvegarde, finance, calendrier ou transfert ; compatibilité des anciennes carrières vérifiée.
- Les données biographiques réelles inconnues sont explicitement signalées ; aucune confusion entre simulation et données réelles.
- Équilibrage des finances, du mercato et du développement sur plusieurs saisons, performances acceptables ; absence de régressions importantes dans les principales disciplines.
- Une V1 peut conserver des moteurs et replays schématiques si cette limite est clairement assumée ; une reproduction fidèle de toutes les disciplines serait un objectif plus vaste.
