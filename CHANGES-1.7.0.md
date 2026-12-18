# V1.7.0 — Road to Pro / économie des petites structures

## Recrutement et SoloQ
- Le menu Ladders devient SoloQ / Ranked. Le classement reste simulé (y compris les LP des pros), avec serveur, rôle, âge, score, winrate, parties, club, salaire demandé, filtre joueurs libres et contact direct. Les comptes générés ne sont pas de vrais comptes Riot.
- Les nouvelles carrières fragiles génèrent 300 profils supplémentaires pour leur discipline initiale (200 mondiaux + 100 sur le serveur local). Chaque semaine 12 nouveaux profils par discipline active. L'action Explorer 100 nouveaux profils ajoute un lot persistant au serveur choisi, sans réinitialiser les profils existants. Limite de 250 par requête validée côté moteur. Pas de plafond global imposé, mais les sauvegardes grossissent ; ce n'est pas une infinité matérialisée simultanément.
- Les profils fictifs nouveaux ont au moins 16 ans (règles de ligue plus strictes conservées). Les anciens prospects fictifs libres trop jeunes sont corrigés à la migration ; les dates de naissance publiques et les contrats existants ne sont pas modifiés. Les créations d'académie passent également à 16 ans minimum.
- Les débutants libres sans ancien contrat ont des prétentions à partir de 500 EUR/mois, modulées par niveau/pays. Les anciens professionnels et joueurs déjà sous contrat ne bénéficient pas d'une baisse automatique. Le mode Fragile conserve son capital de 25 000 EUR en France.
- Candidatures spontanées : un joueur compatible peut se présenter chaque semaine par équipe ; rubrique Détections & essais, discussion/négociation ou refus. Les candidats expirent après 90 jours et sont retirés s'ils signent. Aucune signature automatique.

## Sponsoring
- Trois marques locales fictives supplémentaires accessibles aux petites audiences.
- Démarchage individuel : montant demandé ou bouton Contacter : demander une offre, pour laisser la marque chiffrer la proposition.
- Appel d'offres, jusqu'à trois marques admissibles par lot, délai de réponse de trois jours, un appel d'offres par période de 30 jours. Les marques peuvent également prendre l'initiative de démarcher le club selon leur audience et leur marché. Contrats, conflits et échéances gérés par le moteur existant.
- Les propositions commerciales restent hypothétiques, et ne constituent pas de véritables offres de marques réelles. Toute signature nécessite un accord du joueur humain.

## Logos
- `npm run sync:leagues` parcourt le catalogue LoL paginé, résout les cinq ligues via noms/slug exacts normalisés et alias explicites, affiche les cas ambigus / logos absents / URL refusées. Aucune association en cas de doublon. Un résultat nul déclenche un code de sortie 2 au lieu d'un succès silencieux. Le script ne révèle pas la clé API. La synchronisation réelle dépend des réponses de PandaScore ; aucune clé n'est incluse dans l'archive.

## Qualification
- Scénario de test : propriétaire en France, Fragile, LoL, seed 42, six joueurs locaux à 500 €/mois sans prime ni transfert, coach à 1 500 €/mois. 638 joueurs LoL, 3 836 profils tous jeux au démarrage ; recrutement : 24 500 € restants ; dépenses mensuelles prévisionnelles 6 800 € ; solde réel de simulation après 30, 60 et 90 jours : 18 700 €, 12 900 €, 6 600 €. Aucun sponsor signé. Il s'agit d'un cas de test, pas d'une garantie pour tout effectif ou toute région.
- Les tests historiques sur l'âge des nouvelles générations et le nombre de marques ont été ajustés au nouveau cahier des charges ; celui sur la signature commerciale retrouve le dossier par sa marque et son origine au lieu de supposer l'absence de demandes spontanées.
- Les tests de moteur sont exécutés avec Node et ts-node localement ; contrôle TypeScript du contrôleur web avec déclarations Angular de substitution. Compilation Angular/SCSS/NestJS, synchronisation API réelle et démarrage Docker non vérifiés dans cet environnement.
- Pas de changement Prisma. Conservez `.env` et le volume PostgreSQL ; la migration JSON se fait au chargement/action. Aucune réinitialisation de la base nécessaire.

- Campagne finale : 242 tests réussis, aucun échec (voir `validation/v170-tests.log`).
