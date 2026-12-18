# V1.7.1 — Recruitment & Tryouts

## Parcours
Dans Détections & essais, retenez les candidats libres depuis les candidatures ou la fiche d'entretien. Sélectionnez également vos joueurs sous contrat. La composition est enregistrée par division. Sélectionnez un adversaire disposant d'un effectif complet et un coach, puis lancez un essai d'un à trois jours (100 EUR/jour). League of Legends exige un joueur par poste. Avancez le calendrier : une série BO3 est simulée par jour. Chaque candidat reçoit une note de mécanique, cohésion et adaptation, et un avis du coach. Le coach et chaque joueur déjà signé qui a joué envoient un mail. Les rapports permettent d'ouvrir la négociation. Ces rencontres n'affectent pas les statistiques ou classements officiels. Annulation si l'effectif, le coach ou l'adversaire devient indisponible. Composition modifiable entre essais, historique conservé. Les essais individuels antérieurs restent accessibles.

## Engagements cumulables
- Ouverture aux offres d'une ligue supérieure : inscription sur la liste des transferts si un club d'une ligue supérieure dépose une offre ; aucune vente automatique.
- Anglais : forfait de 300 EUR à la signature ; amélioration simulée progressive de la communication (sur 30 jours).
- Aide à l'installation : 400 EUR.
- Matériel : 250 EUR.
- Mentorat : 150 EUR, intérêt dépendant de la disponibilité du coach.

Les coûts sont des forfaits uniques de simulation, non des services achetés réellement. L'intérêt affiche ses facteurs détaillés et varie avec le profil, le projet, le salaire et le rapport de tryout. Les termes sont enregistrés avec le contrat immédiat ; les signatures futures avec ces engagements sont explicitement refusées, pas silencieusement ignorées. Aucune signature automatique. Les engagements ne sont pas ajoutés rétroactivement aux anciens contrats. La liste de transfert n'est pas une clause de départ contraignante, et l'installation, le matériel et le mentorat ne disposent pas encore de gestion logistique séparée. Les rapports des joueurs sont simulés par des règles locales. Les essais collectifs sont un moteur BO3 simplifié, non un replay ou une simulation complète des disciplines.

## Installation et validation
Conservez votre fichier `.env` et le volume PostgreSQL. Aucun changement de schéma Prisma. Les nouveaux champs de sauvegarde sont initialisés à la migration. `docker compose up --build -d` après remplacement des sources. Les trois nouveaux tests couvrent un tryout avec ADC signé, quatre candidats, persistance, deux mails, engagements cumulés, budget et négociation confirmée. Voir `validation/v171-targeted.log` pour les résultats. Le contrôle TypeScript du contrôleur web utilise des déclarations Angular de substitution ; compilation Angular/NestJS et lancement Docker non effectués.
