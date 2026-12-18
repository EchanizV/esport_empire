# V0.30.0 — Club Life & Match Centre

Base : V0.27.2, changements cumulatifs V0.27.3 à V0.30.

- V0.27.3 : messages libres aux agences, réponses locales par règles (poste, âge, salaire, commission), profils libres issus de la carrière, historique par agence/division/mandat, limité à 100 messages par fil. Les recherches structurées existantes sont conservées. Pas de service IA externe.
- V0.28 : équipe première, réserve et académie pour les joueurs sous contrat ; changement de groupe depuis la fiche, filtres dans Effectifs, exclusion des deux groupes de développement des compositions officielles. Rencontres amicales hebdomadaires des groupes complets et développement simplifié, sans effet sur la ligue officielle. Le programme de détection existant est conservé.
- V0.29 : offres spontanées issues du marché autonome existant, notifications avec montant, contre-propositions acheteur/vendeur, retrait, expiration et contrôle des doubles offres, accès au contrat après accord interclubs. Trois tours de négociation maximum. Pas de conversation libre interclubs ni de modèle exhaustif de clause de transfert.
- V0.30 : léger momentum entre manches, journal enrichi d'acteur illustratif, zone, score et momentum ; HUD, marqueur actif et quatre vitesses de replay. Les anciens journaux restent lisibles. Simulation schématique, pas de physique ni de reproduction des cartes propriétaires ; les acteurs et positions sont des indications synthétiques, pas des statistiques individuelles vérifiées.

## Mise à jour
Conserver le dossier du projet (nom Compose), le `.env` et le volume PostgreSQL. `docker compose stop`, remplacer les fichiers, `docker compose up --build -d`. Ne pas utiliser `down -v`. Aucune nouvelle colonne Prisma : les champs facultatifs sont stockés dans l'état JSON des carrières. PandaScore est inchangé ; pas de clé dans le ZIP.

## Validation
Suite moteur complète : 219/219 réussis (215 historiques, 4 nouveaux). Contrôle TypeScript du moteur et du contrôleur web effectué, ce dernier avec déclarations Angular minimales, pas avec le compilateur de templates. Le build Angular/NestJS complet, Docker et la synchronisation PandaScore réelle ne sont pas validés dans cet environnement.
