# V0.27.2
- Correction du conteneur Angular parent des pages Agences et Enchères.
- Alignement des sauvegardes par grille CSS.
- Annuaire des agences et fenêtre flottante de conversation basée sur les demandes persistées de recrutement. Réponses selon le calendrier de simulation, pas de texte libre.
- Gestion des joueurs sous contrat : liste des transferts et statut académie dans la division; exclusion de la composition compétitive et réinitialisation de la composition manuelle concernée. Contrat et salaire conservés. Les clubs IA privilégient les joueurs listés éligibles.
- PandaScore : nationalité absente acceptée uniquement avec identifiant fournisseur déjà associé ou nom civil connu concordant; contradictions toujours rejetées.
- Aucun changement de schéma Prisma. Les nouveaux champs facultatifs sont enregistrés dans l'état de carrière existant.
- Vérification TypeScript du moteur réussie. Build Angular, Docker et synchronisation API non exécutés.
