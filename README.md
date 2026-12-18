🏆 Esport Empire
Construisez votre organisation. Façonnez vos légendes. Dominez l'esport.

Esport Empire est un jeu de gestion et de simulation esport qui vous plonge dans les coulisses d'une organisation professionnelle. Incarnez un manager et prenez les décisions stratégiques, sportives, humaines et financières qui détermineront l'avenir de votre structure.

Partez de zéro ou prenez les commandes d'une organisation existante et imposez-vous sur la scène internationale.
🎮 Fonctionnalités principales
- Gestion multigaming — Développez votre organisation sur plusieurs disciplines esportives.
- Mercato et recrutement — Détectez les talents de demain, organisez des tryouts et négociez les contrats.
- Management humain — Gérez le moral, les ambitions, les relations et les conflits de vos joueurs.
- Gestion financière — Maîtrisez votre budget, vos investissements et votre rentabilité.
- Sponsoring et merchandising — Négociez des partenariats commerciaux et développez votre image de marque.
- Compétitions et simulations — Préparez vos rencontres, organisez des scrims et affrontez les meilleures équipes.
- Réseaux sociaux — Développez votre communauté et votre popularité à travers le monde.
- Marché des slots — Accédez aux ligues professionnelles grâce à des acquisitions stratégiques.
🛠️ Technologies
- Front-end — Angular, TypeScript, SCSS
- Back-end — Node.js, Express
- Architecture — Application web full-stack
🚧 État du projet
Le projet est actuellement en développement actif. De nouvelles fonctionnalités, améliorations graphiques et mécaniques de simulation sont régulièrement intégrées afin de proposer une expérience de management toujours plus immersive et réaliste.
🎯 Ambition
Faire d'Esport Empire une simulation de référence du management esportif, dans laquelle chaque décision a des conséquences et chaque carrière raconte une histoire différente.

Votre empire commence aujourd'hui.

###############################################################################################
###############################################################################################
###############################################################################################
###############################################################################################
###################   ____ _   _    _    _   _  ____ _____ _     ___   ____ ###################
###################  / ___| | | |  / \  | \ | |/ ___| ____| |   / _ \ / ___|###################
################### | |   | |_| | / _ \ |  \| | |  _|  _| | |  | | | | |  _ ###################
################### | |___|  _  |/ ___ \| |\  | |_| | |___| |__| |_| | |_| |###################
###################  \____|_| |_/_/   \_\_| \_|\____|_____|_____\___/ \____|###################                                             
###############################################################################################
###############################################################################################
###############################################################################################
###############################################################################################

# Esport Empire — V2.5.0

[Guide de mise à jour et nouveautés](CHANGES-2.5.0.md) · Sous Windows, démarrez Docker Desktop puis ouvrez Lancer-Esport-Empire.cmd. Pour retrouver vos sauvegardes, gardez le même projet Docker Compose.

- [Changelog V2.1.7](CHANGES-2.1.7.md)
- [Changelog V2.1.2](CHANGES-2.1.2.md)
- [Changelog V2.1.1](CHANGES-2.1.1.md)
- [Changelog V2.1.0](CHANGES-2.1.0.md)
- [Archives graphiques Imperial Neon](docs/IMPERIAL-NEON.md)
- [Changelog V2.0.3](CHANGES-2.0.3.md)

- [Guide développeur : architecture, fichiers à modifier et commandes](docs/GUIDE-DEVELOPPEUR.md)
- [Changelog V2.0.2](CHANGES-2.0.2.md)

## Démarrage rapide

Conserver le fichier `.env` existant et le volume PostgreSQL. Pour une première installation, copier `.env.example` vers `.env`, puis :

```sh
docker compose up --build -d
```

Jeu : http://localhost:3000 — version : http://localhost:3000/api/version.

## Historique des versions précédentes

# Esport Empire V2.0.1 — Sponsoring Hotfix

Voir `CHANGES-2.0.1.md` pour le correctif des conflits de sponsoring et `CHANGES-2.0.0.md` : matchs interactifs, calendriers adaptés, négociations commerciales, programmes hebdomadaires et historique des clubs. Conserver `.env` et les volumes PostgreSQL.

# Esport Empire V1.8.9 — Correctif compilation Angular

Voir `CHANGES-1.8.9.md` et `CHANGES-1.8.8.md`. Conserver `.env` et les volumes PostgreSQL. Vérifier la version via `http://localhost:3000/api/version`.

## Historique V1.8.7 — Club Experience

Voir `CHANGES-1.8.7.md` pour les sept évolutions cumulatives, la validation et les limites. Conserver `.env` et les volumes PostgreSQL ; installer avec `docker compose up --build -d`.

# Esport Empire V1.7.2 — Recruitment Inbox & UI

Essais collectifs, rapports par messagerie et engagements de projet cumulables : voir `CHANGES-1.7.1.md`.
Évolutions du recrutement SoloQ, du sponsoring et de l’économie des petites structures : voir `CHANGES-1.7.0.md`. Versions précédentes : V1.2–V1.6 sur la V1.1.9. Voir `CHANGES-1.6.0.md` pour les nouveautés, les migrations et la qualification. La compilation Angular/NestJS et la qualification complète restent à effectuer dans Docker.

Voir `AUDIT-V1.md` pour le bilan de qualification et `CHANGES-0.35.0.md` pour les fonctionnalités et les limites de cette version cumulative. Conserver le fichier `.env` et le volume PostgreSQL lors de la mise à jour.

# Esport Empire V0.27.0 — Competitions & Match Replay

Voir `CHANGES-0.27.0.md` pour les évolutions V0.24 à V0.27, les limites et la validation.

# Esport Empire V0.23.0 — Locker Room

Voir `CHANGES-0.23.0.md` pour le nouveau vestiaire.
Voir `CHANGES-0.22.3.md` pour le correctif de sélection des organisations. Voir `CHANGES-0.22.2.md` pour les identités réelles et fictives. Voir `CHANGES-0.22.1.md` pour les agences, les fiches joueurs et les limites. Les dossiers de transfert sont documentés dans `CHANGES-0.22.0.md`.

# Esport Empire V0.21.2 — Sporting Quality

Voir `CHANGES-0.21.2.md` pour les corrections et les limites de cette mise à jour. Les changements précédents restent décrits dans `CHANGES-0.21.1.md`.

## Historique V0.21.0 — Sporting & Community

- Carrière → Ma carrière : renouvellement négociable pour 1 à 3 saisons selon les performances (365 jours par saison). Salaire, objectif sportif, prime annuelle sur bilans terminés (au moins 12 matchs), indemnité de licenciement (0 à 3 mois selon négociation), clause de titre à usage unique. Contrat initial de 365 jours inchangé. Les plafonds d'attribution de capital (3 % par négociation, 10 % à vie par club) restent en vigueur. Les conditions acceptées prennent effet à la date du renouvellement ; prime et indemnité sont réellement versées sur le patrimoine privé et débitées du club. Réserve financière de prime et examen du coût des nouvelles clauses. Les obligations contractuelles peuvent provoquer un découvert lors de leur paiement.
- Offres spontanées : dirigeants réputés et appréciés, contrôle tous les 90 jours, disponibilité et intérêt sportif. Approches directes pendant les 90 derniers jours sans prolongation signée. Entretien facultatif : choix de stratégie, salaire, durée, prime et clauses ; un accord doit être signé. Un contrat futur empêche de signer un autre engagement, et prend effet à l'échéance du mandat (si le club cible est toujours actif). Une clause de titre active empêche de signer un futur contrat pendant ce mandat. Les offres sont simulées, non issues des clubs réels.
- Conseil & participations : actionnaires existants avec ambition et patience déterministes ; possibilité de répartir le bloc historique fictif en trois profils (50/30/20 du bloc, aucune modification du total ni de vos parts). Vote après 7 jours, proportionnel aux droits de capital. Dividendes annuels, maximum 50 % de l'excédent de trésorerie cumulé hors apports et crédits, après réserve financière, majorité stricte. La quote-part personnelle est créditée et l'intégralité distribuée sort du club. Il s'agit d'une approximation de flux de trésorerie, non d'un bénéfice comptable fiscal. Pacte simplifié voté à 75 %, restreint la cession de parts personnelles du club courant selon la confiance.
- Portefeuille : nom de holding personnelle, investissements passifs dans des équipes IA (1–49 %, sur fonds privés, prix supérieur à l'estimation, forte réputation requise, restriction même championnat). Revente de participations courantes ou archivées à un actionnaire existant, délai de 90 jours, prix simulé décoté de 20 %. La valorisation archivée reste fixe. La cession du contrôle de l'organisation courante n'est pas disponible par ce formulaire. La holding n'est pas encore une société autonome avec comptes consolidés ; pas de rachat majoritaire ni gestion sportive simultanée d'organisations concurrentes. Pas de dividendes autonomes des anciens clubs. Les actionnaires historiques sont fictifs, les droits de vote restent proportionnels aux parts, sans classes d'actions. Le marché des dirigeants reprend toujours une seule division lors d'une embauche ultérieure.
- Fichiers : `director.ts`, `director-wealth.ts`, `governance.ts`, `finance.ts`. Aucun changement de schéma PostgreSQL. Conserver le volume et les sauvegardes. Installation : `docker compose stop`, remplacer les fichiers, `docker compose up --build -d`.

## Versions précédentes (historique)

# Esport Empire V0.13.2 — Patrimoine et actionnariat du dirigeant

- Carrière → Ma carrière : salaire mensuel, patrimoine privé, historique, négociation du renouvellement et offres de rachat. Le salaire est prélevé du club et versé sur le patrimoine tous les 30 jours d’activité ; le solde couru est réglé à la fin du mandat. Pas de salaire rétroactif en migration, ni fiscalité personnelle simulée.
- Contrat initial : offre liée au budget et au coût régional, choix de 80 à 110 % de l’offre. Aucun capital au premier contrat. Renouvellement : une tentative, plafond salarial selon résultats (5 à 25 % d’augmentation) et capacité financière. Les conditions négociées prennent effet à la saison suivante après signature explicite.
- Attributions exceptionnelles : 4 bilans au moins, 12 matchs au moins, taux de victoire supérieur de 8 points à l’objectif, confiance ≥90, réputation ≥80, bilan moyen ≥85, réserve soutenable et aucun avertissement. 1 %, 2 % ou 3 % maximum selon performance ; jamais plus de 10 % cumulés par organisation, ni de dépassement de 10 % de détention par attribution. Une fois 10 % atteint, les prochaines acquisitions sont exclusivement payantes.
- Rachats : contacter un actionnaire, proposer un prix et un projet (30–1000 caractères), réponse simulée immédiate. Minimum indicatif 135 % de la valorisation proportionnelle ; prise ou perte du contrôle majoritaire : 202,5 %. Conditions de performance, confiance et réputation plus exigeantes pour la majorité. Délai de 90 jours entre propositions. Confirmation et vérification du patrimoine au moment de l’achat ; aucune utilisation des fonds du club. Plus de 50 % = propriétaire, mandat salarié archivé.
- Les parts sont conservées dans le patrimoine lors d’un départ, avec le dernier état de l’actionnariat ; restauration si reprise d’une ancienne équipe identifiée. Pas de cotation en temps réel ni de transactions sur les anciens clubs lorsqu’on n’y travaille plus. Actionnaires historiques regroupés dans un bloc fictif, texte du projet conservé mais non analysé sémantiquement.
- Politique modifiable : `packages/engine/director-wealth.ts`. La trésorerie est comptabilisée en euros, et le salaire est présenté dans la monnaie du pays du club avec équivalent en euros. Les champs financiers restent saisis en euros.

# Esport Empire V0.13.1 — Contrats de direction

- Reprendre un club réel ou fictif implique un mandat salarié : la création de carrière requiert la signature du contrat. Le choix propriétaire reste disponible en création de club.
- Contrat initial de 365 jours simulés (une saison de mandat, distincte des splits de 84 jours). Toute nouvelle embauche suit cette règle.
- À J-30 : offre de prolongation de 365 jours si confiance ≥55, moyenne des bilans ≥60, aucun avertissement actif et trésorerie non négative. Signature ou refus dans Carrière → Ma carrière. Offre non signée = départ à échéance.
- Fin normale : aucun licenciement comptabilisé. L'ancien club conserve ses actifs selon le mécanisme de départ existant. Les licenciements anticipés et démissions restent possibles.
- Migration : mandat salarié existant conservé, au moins 30 jours de préavis pour une sauvegarde ancienne dont l'échéance aurait été dépassée. Les propriétaires existants ne sont pas modifiés.
- Paramètres de décision : `packages/engine/director.ts` (`directorContractPolicy`). Textes des messages : `packages/engine/messages.ts`. Aucun nouveau salaire personnel ni indemnité de fin de contrat.

# Esport Empire V0.13.0 — Competitive World

- Nouvelle carrière réelle : région du siège, sous-région facultative, recherche et choix du club, aperçu des divisions, sources par effectif. La base historique 2026 contient 40 organisations et 57 divisions documentées (couverture partielle), dont les 10 LEC, 10 LCK, 12 LPL et 8 LCS. Fnatic : LoL, Valorant, CS2. T1 : LoL, LCK CL, Valorant, Overwatch et PUBG. Les dates de référence diffèrent par discipline ; le mercato 2027 n'est pas répliqué. Voir `packages/engine/real-data.ts` pour les sources et activités T1 non intégrées. Pays du siège distinct du pays de compétition. Les nationalités et résidences utilisées par les règles du moteur sont indicatives ; les âges, salaires, contrats, compétences, finances et audiences sont simulés. Les anciennes sauvegardes ne sont pas réécrites avec les nouveaux effectifs.
- Compétitions : 12 équipes LPL, 8 LCS/CBLOL, 10 par défaut. Calendrier condensé sur des splits de 84 jours, playoffs simplifiés à quatre pour les équipes de niveau 1 hors Battle Royale, demi-finales et finale, qualification aux Worlds simulés à huit pour les ligues partenaires LoL. Les autres événements régionaux déjà présents restent disponibles. Les formats, places, qualifications et règles ne prétendent pas reproduire les règlements officiels ; le tableau mondial existe lorsqu'une équipe gérée se qualifie. LCK CL/LDL restent des ligues de développement ; pas de nouvelle compétition des jeunes de l'académie interne.
- Classements & palmarès : indice mondial simulé, coefficients régionaux calculés à partir des résultats internationaux enregistrés, titres, MVP par tournoi et lobbies Battle Royale. Points de placement et éliminations cumulés dans les divisions BR gérées ; les autres ligues autonomes conservent leur simulation précédente. Les coefficients sont informatifs, pas une règle d'attribution automatique des places.
- Mercato : pour les ligues partenaires/invitées de niveau 1, transferts entrants de joueurs sous contrat et prêts autorisés pendant les 14 premiers ou 7 derniers jours du split ; signatures de joueurs libres, négociations et accords futurs restent possibles. Calendrier fictif et exceptions simplifiées. Les contrats et résultats anciens restent compatibles. Installation : sauvegarder la base, `docker compose stop`, remplacer les fichiers dans le même dossier, `docker compose up --build -d`. Ne pas supprimer le volume.
- Sources principales : https://www.t1.gg/teams ; https://fnatic.com/ ; https://www.sheepesports.com/en/all/transfers/lck?year=2026 ; https://www.sheepesports.com/en/all/transfers/lpl?year=2026 ; https://www.sheepesports.com/en/all/transfers/lcs?game=league&tool=transfers&year=2026 ; VLR, HLTV, OWCS Asia, PUBG Esports (liens par division dans les données). Aucune affiliation aux clubs ou ligues.
- Compilation stricte du moteur et contrôle du contrôleur web avec stubs Angular ; compilation complète Angular/NestJS et lancement Docker non vérifiés.

# Esport Empire V0.12.0 — Sporting Depth

- **Sportif → Préparation des matchs** : recommandations automatiques à partir des profils de joueurs et de la philosophie du coach, ou plan manuel par division. Quatre approches avec avantage tactique relatif. CS2 et Valorant : veto simulé de sept cartes (quatre bans, deux choix et une décisive) ; LoL/Wild Rift : un ban par équipe et choix de champions par joueur à partir d'un pool partiel. Le draft est fixé pour la série, pas renouvelé à chaque manche. Les cartes et pools sont configurables dans `sport.ts` et `season.ts` ; ce ne sont pas des pools officiels actualisés.
- **Calendrier → Détails** : chronologie des rounds, buts et objectifs, historique des bans, cartes et styles. Simulation spécifique pour CS2/Valorant, MOBA, hockey, football, Rocket League ; autres disciplines par familles, avec affrontements comparatifs pour Battle Royale et courses. Les statistiques individuelles restent des estimations et ne sont pas reliées à chaque action. Pas de moteur 2D ni de simulation multi-équipes. Formats simplifiés BO1/BO3/BO5, pas de refonte des véritables ligues et calendriers. Les anciens rapports restent inchangés.
- **Sportif → Académie** : cinq jeunes maximum simultanément par équipe, 2 500 € par détection locale et 28 jours de formation, coach dédié obligatoire. Progression hebdomadaire limitée par le potentiel, accélérée par le staff. Promotion avec contrat de 360 jours (salaire 500 €/mois), âge minimum et contrôle du budget, ou libération. Les jeunes ne participent pas aux compétitions avant promotion ; pas de ligues académiques ni de marché des mineurs distinct. Les dossiers de l'ancien mandat restent archivés, non simulés.
- **Sportif → Conférences de presse** : une déclaration par rencontre jouée dans les sept jours, choix entre protection du vestiaire, analyse lucide et ambition. Réactions simulées influençant moral et popularité, historique persistant.
- **Recrutement → Prêts de joueurs** : prêts entrants seulement, de 30, 60 ou 90 jours, demande au club prêteur puis confirmation après accord. Frais de prêt et salaire intégral au club d'accueil ; sélection de joueurs ne nécessitant pas de nouveau permis. Retour automatique au club d'origine, contrat protégé contre transferts concurrents. Retour anticipé lors de la fermeture d'une division ou du départ du dirigeant (simplification). Si le club prêteur n'existe plus, le joueur devient libre. Pas d'option d'achat, de prêt sortant ni de partage du salaire. Les prévisions financières appliquent par prudence le salaire mensuel courant sur l'horizon de prévision, sans retraiter la fin du prêt.
- Les nouveaux investissements sont soumis aux budgets et au directeur financier. Les sauvegardes JSON existantes sont compatibles, sans modification de schéma Prisma. Les 32 disciplines et la base réelle historique de l'été 2026 sont conservées ; les effectifs réels ne sont pas actualisés dans cette version.
- Installation : sauvegarder la base, `docker compose stop`, remplacer les fichiers dans le même dossier puis `docker compose up --build -d`. Ne pas supprimer le volume. Compilation stricte du moteur et contrôle du contrôleur web avec stubs Angular ; compilation complète Angular/NestJS et lancement Docker non vérifiés.

# Esport Empire V0.11.0 — Commercial Empire

- Finances → Sponsoring : contrats principaux, secondaires et fournisseurs officiels, globaux ou par équipe, exclusivité sectorielle et quatre emplacements réservables sur le maillot. Le serveur vérifie les conflits de périmètre à la demande et à la signature. Un sponsor principal par périmètre compatible. Les marques restent des prospects fictifs.
- Naming par division, par organisation ou par infrastructure construite (gaming house complète ou salle). Les noms historiques sont conservés. Une exclusivité globale s'applique à toutes les divisions. Les logos PNG/JPEG/WebP peuvent être importés (130 Ko maximum), sinon le nom de la marque sert de visuel. Le maillot global reste commun ; aperçu des logos par division. Pas de bibliothèque de logos officiels ni de modélisation 3D.
- Finances → Marketing & médias : audience par pays et discipline, campagnes de 14 jours, publications et streams avec délai entre actions, trois niveaux de créateurs fictifs sous contrat de six mois, charges et revenus mensuels simulés. Le compteur de supporters global reste la somme des audiences. Les anciens supporters sont initialement affectés à la première division. Les dépenses sont soumises au contrôle du directeur financier ; les revenus médias variables ne sont pas garantis dans ses prévisions.
- Les nouveaux contrats avec engagements sportifs et médias sont évalués tous les 30 jours. Deux bilans consécutifs défavorables peuvent rompre un contrat ; une polémique non traitée peut immédiatement faire perdre un sponsor principal lors du bilan. Le nombre de publications et streams est comptabilisé au niveau de l'organisation. Une division ou infrastructure disparue entraîne la rupture. Les contrats hérités conservent leurs conditions. Les événements sont fictifs.
- Vérifications : 129 tests moteur réussis, migration depuis le moteur V0.10.0 compilé vérifiée, contrôleur frontend TypeScript vérifié avec déclarations Angular minimales, structure HTML équilibrée. Compilation Angular/NestJS complète et Docker non vérifiés.
- Paramètres : `packages/engine/marketing.ts`, `packages/engine/treasury.ts`, `packages/engine/commercial-data.ts`. Les sauvegardes JSON sont migrées sans changement de schéma PostgreSQL. Arrêter Docker (`docker compose stop`), sauvegarder la base, remplacer les fichiers, relancer `docker compose up --build -d`. Ne pas supprimer le volume.

# Esport Empire V0.10.0 — Global Partnerships

- **Capital & investissements** : choisissez le marché cible indépendamment du siège (14 sous-régions + international). 45 investisseurs fictifs dont 42 régionaux. Une levée de fonds étrangère est possible sans équipe locale, pour un projet d'expansion, de développement commercial, de nouvelle division ou d'acquisition de slot. Le risque, la réputation et la présence locale modulent le montant. Le conseil de direction reste le financeur des dirigeants salariés. Les projets sont évalués sur les champs structurés, pas par IA ; aucun fonds n'est juridiquement affecté à une dépense.
- **Sponsoring** : 424 marques (dont 4 partenaires historiques fictifs), secteurs et marchés filtrables. Les marques réelles sont uniquement des prospects hypothétiques, sans affiliation ni données commerciales réelles. Un catalogue de 1 000 prospects personnalisés supplémentaires par organisation est disponible depuis l'interface, avec des paramètres de PME fictifs ; `packages/engine/commercial-data.ts` permet de modifier le catalogue de base et ses conditions. Les contrats et revenus restent simulés.
- **Naming** : type de contrat distinct, seuil d'audience doublé, rémunération potentielle supérieure, préfixe ou suffixe du nom commercial, un seul naming actif par organisation. Les contrats standards peuvent coexister, sans double contrat de la même marque. Le nom historique et les identifiants sont conservés ; les principaux écrans, classement, calendrier et maillot utilisent le nom commercial actif. Le naming prend fin avec le contrat et le nom historique revient automatiquement. Aucun changement de schéma PostgreSQL.
- Délais existants conservés : réponse investisseurs 5 jours / délai 60 jours ; sponsoring 3 jours / délai 14 jours, durée de 3 à 24 mois. Les offres sont fictives et non garanties. Le naming ne modifie pas les règlements des ligues ni les logos ; les anciens mails restent inchangés.
- Installation : sauvegarder la base, `docker compose stop`, remplacer les fichiers dans le même dossier puis `docker compose up --build -d`. Ne pas supprimer le volume. 122 tests du moteur réussis, contrôle TypeScript du contrôleur web avec stubs Angular ; compilation complète Angular/NestJS et lancement Docker non vérifiés.

# Esport Empire V0.9.9 — Regional Finance

## Nouveautés V0.9.9

- Création : **Région d’implantation**, puis pays groupés par sous-région (EUW, EUNE, MENA, KR, etc.), avec drapeaux emoji et devise. 56 pays, dont les Émirats arabes unis ajoutés au catalogue et au circuit Arabian League modélisé. La classification de l'interface ne remplace jamais les régions de résidence et les règles sportives propres aux jeux.
- 45 banques fictives : 3 par sous-région (14 sous-régions), plus les 3 banques historiques. Les deux anciennes banques locales restent disponibles en EUW, Meridian Credit est internationale. Chaque pays voit ses banques de sous-région et le partenaire international. Conditions d'audience, trésorerie minimale, plafond ajusté au coût local, taux et délais de réponse différents. Restrictions validées côté moteur ; anciens dossiers et crédits conservent leurs conditions même si leur banque n'est plus accessible.
- Tous les montants passés par le formateur monétaire sont affichés en devise locale avec l'équivalent EUR ; le siège est le contexte par défaut, avec des contextes spécifiques pour joueurs, clubs concurrents, slots, emprunts et plusieurs écrans par équipe. Les messages et textes financiers sont convertis à l'affichage. Les nouveaux mails retiennent le pays d'origine. Les formulaires bancaires acceptent les montants locaux ; les autres formulaires financiers restent saisis en EUR et affichent leur conversion sous le champ. L'euro reste l'unité comptable et les valeurs ne sont pas multipliées dans les sauvegardes. Taux fixes de simulation, modifiables dans `packages/engine/geography.ts`, pas de cotation en direct, ni comptes multi-devises ni risque de change. Les montants locaux saisis sont arrondis à l'euro interne.
- Les statuts financiers de nouvelles structures et les plafonds des offres commerciales sont ajustés par le coefficient de coût du pays. Les règles existantes de salaires, charges patronales et frais régionaux restent actives. Les prix, taux bancaires, fiscalité et coefficients sont des hypothèses fictives de jeu, pas des offres réelles ni des données économiques officielles.
- `packages/engine/treasury.ts` : banques, marchés et critères ; `packages/engine/geography.ts` : régions, drapeaux, devises et conversions ; `packages/engine/career-options.ts` : capital par statut. Aucun changement de schéma PostgreSQL.

## Installation / vérifications

Sauvegardez PostgreSQL, arrêtez les conteneurs (`docker compose stop`), remplacez les fichiers en conservant le dossier et le volume, puis `docker compose up --build -d`. Ne pas utiliser `docker compose down -v`. 116 tests moteur réussis (110 historiques + 6 nouveaux), migration et remboursement d'un crédit créé par le moteur compilé V0.9.8 vérifiés, contrôleur frontend TypeScript vérifié avec déclarations Angular minimales, structure HTML équilibrée. Compilation Angular complète, NestJS et lancement Docker non vérifiés dans cet environnement.

# Esport Empire V0.9.7 — Capital & financement

## Nouveautés V0.9.7

Dans **Mon club → Finances**, ouvrez le bloc Capital & investissements.

- **Propriétaire :** présentez un projet à un investisseur fictif, demandez un montant et proposez un pourcentage du capital après émission des nouvelles parts. Une acceptation ou contre-proposition n'est pas un encaissement : confirmez-la avant expiration. L'ensemble des actionnaires existants est dilué ; la somme des participations reste égale à 100 %. À 50 % ou moins de droits détenus, le fondateur perd le contrôle majoritaire et devient révocable selon le modèle de gouvernance du jeu. Ses parts restent enregistrées.
- **Dirigeant salarié :** demandez une enveloppe exceptionnelle aux actionnaires, sans céder de parts. La confiance, les performances, la réputation et la situation financière influencent les réponses. L'enveloppe des actionnaires est limitée et diminue à chaque versement.
- Délais de réponse : 5 jours simulés ; validité d'une offre : 14 jours ; délai entre demandes : 60 jours. Les réponses et versements sont notifiés par mail.
- Le financement est enregistré au journal financier et augmente la trésorerie, sans être ajouté aux revenus récurrents utilisés par le directeur financier. Le bilan du dirigeant ne compte pas l'apport comme une performance d'exploitation.
- Les paramètres et financeurs fictifs sont modifiables dans `packages/engine/funding.ts` ; les textes dans `packages/engine/messages.ts`. Le texte libre est enregistré et affiché, mais n'est pas interprété par une IA. L'objet, le montant, la réputation, la confiance et les finances déterminent la décision. Les fonds ne sont pas affectés juridiquement à une dépense donnée ; les contrôles financiers habituels restent applicables.
- Pas de changement de schéma Prisma. Migration automatique des sauvegardes existantes, sans création d'argent. Les fonds des investisseurs sont fictifs et bornés, sans mécanisme de replenishment automatique à ce stade. En cas de changement d'employeur, le dossier d'actionnariat de l'ancien club est archivé et le nouveau club reçoit ses propres paramètres simulés.

Tests : 103 tests du moteur ; compilation TypeScript du contrôleur frontend avec déclarations minimales. Compilation Angular réelle / NestJS / Docker à vérifier localement.

## Historique — V0.9.6


- Recrutement d’un directeur financier au siège : Personnel → Siège / scouting mondial → Directeur financier. Contrat, salaire, prolongation, départ et indemnité suivent le marché du staff. Le rôle n’est pas obligatoire et aucun directeur financier n’est ajouté aux anciennes sauvegardes.
- Finances : tableau de prévision, charges, revenus récurrents, engagements de slots, réserve recommandée et détail des estimations. Les enchères et négociations privées présentent un avis en temps réel avant envoi.
- Avec un directeur financier en poste, les acquisitions de slots, ouvertures et déménagements d’équipes, signatures et prolongations des joueurs et du staff, contrats futurs, merchandising et travaux sont contrôlés côté serveur. Un engagement qui aggrave une situation financière non soutenable est rejeté sans modifier la sauvegarde. Les décisions qui améliorent la situation restent possibles. La clôture d’une acquisition de slot est vérifiée à nouveau ; un refus à cette étape produit un courrier de la direction financière. Un refus immédiat s’affiche comme erreur explicite sans persistance.
- Sans directeur financier, les prévisions sont indicatives : aucun veto fondé sur la réserve future. Les opérations entraînant un découvert immédiat, les engagements de slots déjà réservés, les budgets explicitement définis et les règles sportives/contractuelles continuent d’être contrôlés. Les charges dues peuvent néanmoins entraîner un découvert lorsque le temps avance. Le licenciement du directeur financier n’annule pas les contrats existants et son indemnité reste due.
- Politique ajustable dans `packages/engine/finance.ts` (`financePolicy`) : six mois de déficit net prévisionnel, plus un mois de charges en réserve. Les salaires actuels, futurs engagements (traités prudemment comme récurrents dès maintenant), charges employeur simulées, frais de ligue et locaux sont inclus. Un provisionnement estimatif de niveau élite est prévu pour les rosters et coaches, y compris si l’effectif n’est pas encore recruté. Seul le sponsoring actif est retenu en revenu récurrent ; les gains sportifs et ventes de merchandising ne sont pas projetés. Les montants, charges et provisionnements sont des paramètres de jeu, non des données financières réelles. La compétence du directeur financier est affichée mais ne modifie pas encore sa politique de validation, commune à tous les candidats. Les petites dépenses opérationnelles (scrims, scouting, visas) ne font pas l’objet de ce nouveau veto.
- Aucun changement de schéma PostgreSQL. Sauvegardez la base, `docker compose stop`, remplacez les fichiers et `docker compose up --build -d`. Ne supprimez pas le volume PostgreSQL.

Vérifications : 97 tests du moteur, dont 8 nouveaux ; migration depuis une sauvegarde V0.9.5 et compilation TypeScript du contrôleur frontend avec déclarations Angular minimales. Compilation complète Angular/NestJS et lancement Docker non vérifiés.

---

# Esport Empire V0.9.5 — Staff & recrutement

Nouvel écran Personnel : choisissez une division ou le siège, consultez les postes et recrutez des spécialistes nominatifs. Le marché des head coaches existant reste accessible depuis cet écran. Les candidats sont fictifs, générés de façon déterministe par discipline, pays et fonction. Les contrats comportent salaire mensuel, durée (6 à 48 mois), prime de signature (25 % du salaire mensuel), renouvellement, indemnité de rupture et expiration automatique. Les budgets et la trésorerie sont contrôlés. Un poste par spécialité et par équipe ; scout et commercial également disponibles au siège. Le scout mondial peut observer toutes les disciplines ; le scout d’équipe observe uniquement pour son équipe. Trois missions simultanées par scout. Les rapports tiennent compte de sa compétence. Les analystes contribuent au score tactique, les adjoints à l’entraînement avec un head coach, les team managers et préparateurs mentaux au moral, les commerciaux au revenu de sponsoring actif. Les anciennes embauches sont conservées et migrées. Les actions historiques restent disponibles pour compatibilité API ; l’interface utilise le nouveau marché.

Limites : candidats simulés, pas de négociation multitours ni de personnel concurrent autonome hors head coaches. Les autres fonctions administratives pourront être ajoutées. 89 tests du moteur réussis ; contrôleur TypeScript vérifié avec déclarations Angular minimales, compilation Angular/NestJS et lancement Docker non vérifiés.

Installation : sauvegarder la base, `docker compose stop`, remplacer les fichiers dans le même dossier puis `docker compose up --build -d`. Ne pas supprimer le volume PostgreSQL.

---

# Esport Empire V0.9.4 — Projet financé par des investisseurs

La création de carrière propose deux cartes explicites : créer pour des investisseurs (dirigeant salarié, sélection par défaut) ou fonder son propre club (propriétaire). Le nom, le jeu, le pays et le statut financier restent personnalisables. Le statut financier détermine le budget de la structure, non un patrimoine personnel. Le conseil de direction et le licenciement utilisent le moteur V0.9.3 déjà existant ; après licenciement, la carrière personnelle continue et le club conserve ses actifs selon les règles de ce moteur. Les investisseurs sont fictifs et ne possèdent pas encore de simulation individuelle d’actionnariat ou de contrats de financement. Les sauvegardes existantes conservent leur rôle. Le défaut historique de l’API sans rôle explicite reste inchangé pour la compatibilité.

Installation : sauvegarder la base, `docker compose stop`, remplacer les fichiers dans le même dossier puis `docker compose up --build -d`.

---

# Esport Empire V0.9.2 — Messagerie & marché des slots

## Corrections et nouvelles fonctionnalités

- Les noms générés n’affichent plus la région ou la ligue à la suite du nom. Les anciennes sauvegardes sont normalisées sans changer les identifiants des clubs ni les contrats. Les informations de région restent dans les colonnes et écrans dédiés.
- Le formulaire de création conserve uniquement les quatre cartes de statut financier, sans liste déroulante redondante.
- Messagerie : liste Tous / Non lus, ouverture du message complet, expéditeur, objet, date, corps du message, état de lecture enregistré et raccourci vers le dossier correspondant pour les nouvelles notifications de slot. Les textes de correspondance peuvent être modifiés dans `packages/engine/messages.ts`, objet `messageTemplates`. Les anciennes notifications sans métadonnées utilisent un modèle contextuel ; les détails indisponibles ne sont pas inventés.
- Marché des slots : enchères publiques annoncées par les clubs, prix de réserve, meilleure offre, historique, clôture fixe et validation différée. Les offres du joueur doivent dépasser la meilleure enchère de 10 000 € dans ce modèle. Le paiement intervient uniquement après validation ; les fonds et budgets sont contrôlés, mais pas bloqués sur un compte séquestre.
- Négociations privées : `Marché des slots > Contacter une organisation`. Choisir la ligue, puis le club ; 0 € demande simplement les conditions de vente. Réponse simulée après deux jours, contre-offre, refus ou accord, confirmation explicite, puis validation en intersplit. Les réponses détaillées sont reçues dans la messagerie. Un club engagé dans une cession publique ne peut pas faire l’objet d’un accord privé concurrent.
- Le sélecteur LEC utilise les noms des organisations documentées dans la base historique été 2026 ; les joueurs des clubs générés, leurs finances, leurs intentions de cession et les prix sont simulés. Les autres ligues ne disposent pas toutes de clubs réels. Le marché des slots reste limité aux ligues partenaires avec prix de slot modélisé.
- Les acquisitions directes payantes sont retirées des formulaires d’expansion/déménagement et le bouton dans Divisions ouvre l’annuaire. Les anciennes actions API directes restent présentes pour compatibilité historique ; elles ne constituent pas le nouveau parcours recommandé.
- L’achat effectif conserve les joueurs et l’identité de l’équipe, déplace le vendeur hors de la ligue et met à jour les adversaires du nouvel entrant.

## Mise à jour

Sauvegardez PostgreSQL, arrêtez `docker compose stop`, remplacez les fichiers dans le même dossier puis lancez `docker compose up --build -d`. Ne supprimez pas le volume. Les sauvegardes V0.9.1 sont compatibles. Le catalogue reste à 32 disciplines (NHL inclus, Chess retiré).

## Vérifications

77 tests moteur réussis (69 historiques + 8 nouveaux). Migration d’une sauvegarde produite par la V0.9.1 compilée : trésorerie, joueurs, ligue et messages conservés, puis simulation poursuivie. Contrôleur frontend vérifié par TypeScript avec déclarations Angular minimales ; structure HTML vérifiée. Compilation Angular/NestJS complète et lancement Docker non vérifiés dans cet environnement (dépendances npm non installées, Docker absent). Les règles de cession, délais et intentions de vente sont des mécaniques fictives, pas des annonces réelles.

---

# V0.9.1 — Focus compétitif : NHL remplace Chess

32 disciplines ouvertes aux nouvelles carrières et aux investissements. 39 disciplines retirées du catalogue commercial ; les 71 identifiants historiques restent stables. Les anciennes sauvegardes conservent leurs données, leurs contrats et leurs équipes, même sur une discipline retirée. Ces équipes peuvent être gérées, mais on ne peut pas ouvrir une nouvelle équipe ni prospecter de nouveau slot pour un jeu retiré. Aucun nouveau prospect annuel n’est généré pour les jeux retirés sans équipe du joueur. Les données historiques peuvent rester dans les anciennes sauvegardes.

- MOBA : League of Legends, Dota 2, Mobile Legends, Honor of Kings, Wild Rift, Arena of Valor.
- FPS : Counter-Strike 2, Valorant, Rainbow Six Siege, Call of Duty, Overwatch, CrossFire.
- Battle Royale : Fortnite, Apex Legends, PUBG, PUBG Mobile, Free Fire, Warzone.
- Sport : Rocket League, EA Sports FC, NHL.
- Courses : Trackmania, iRacing, F1.
- Combat : Street Fighter, Tekken, Super Smash Bros.
- Stratégie : StarCraft II, Age of Empires II, Teamfight Tactics.
- Mobile : Clash Royale, Brawl Stars.

Critères de sélection : scène compétitive 2026, audience, présence de circuits réguliers, et intérêt pour la gestion de clubs. Exceptions conservées : Honor of Kings, Arena of Valor, CrossFire et Overwatch en raison de leurs scènes importantes. Sources de référence : https://escharts.com/top-games?order=peak&year=2026 ; https://www.prnewswire.com/news-releases/75-million-prize-pool-full-game-lineup-and-schedule-announced-for-esports-world-cup-2026-302665501.html. La sélection est éditoriale, pas un classement automatique. Les circuits déjà implémentés ne changent pas. NHL retrouve son circuit et son ladder génériques, avec six postes. Chess reste gérable uniquement pour les divisions historiques des sauvegardes existantes.

Mise à jour : sauvegarder la base PostgreSQL, arrêter `docker compose stop`, remplacer les fichiers dans le même dossier puis `docker compose up --build -d`. Ne pas supprimer le volume. Une nouvelle carrière utilise uniquement les 32 disciplines.

---

Archives des versions précédentes (les anciens chiffres ne décrivent pas V0.9) :

# Esport Empire 0.8.0 — Club Identity & Expansion

Mise à jour complète de la V0.7. Angular / NestJS / PostgreSQL, déploiement Docker inchangé.

## Installation

1. Sauvegarder la base PostgreSQL : `docker compose exec -T db pg_dump -U empire empire -f /tmp/empire-v07.sql` puis `docker compose cp db:/tmp/empire-v07.sql ./empire-v07.sql`.
2. `docker compose stop` ; extraire cette archive dans le même dossier projet et remplacer les fichiers.
3. `docker compose up --build -d` ; ouvrir http://localhost:3000.
4. Ne pas supprimer le volume (`docker compose down -v`). Les anciennes carrières conservent leurs effectifs et leurs finances. Pour les rosters historiques réels, créer une nouvelle carrière.

## Nouveautés

- Navigation : groupes repliables, équipe active et sélecteurs limités aux divisions possédées ; ladders mondiaux via un mode explicite. Le catalogue complet reste dans Opportunités, l'expansion et l'exploration mondiale. Sans équipe, le sélecteur n'affiche pas de division fictive.
- Création : quatre statuts financiers (fragile 25 000 €, stable 100 000 €, ambitieuse 500 000 €, établie 1 500 000 €). Montants et réputation/communauté de départ calibrés pour la simulation, non données réelles.
- Opportunités : consultation des circuits ouverts et des places partenaires par pays/jeu, prospection de vendeurs, consultation des annonces puis enchère via le marché des slots. Créer une équipe de la discipline avant l'acquisition d'un slot. Prix et disponibilité simulés, pas de bourse réelle.
- Opens : inscrire une équipe éligible dans le circuit ouvert correspondant, frais simulés de 200 €, date tous les 14 jours, trois rencontres simulées et qualification si trois victoires. Pas de promotion permanente automatique vers une ligue partenaire fermée. Les formats et dates restent génériques, même pour les circuits inspirés du réel. Les anciennes sauvegardes passent par les qualifications pour la progression des circuits ouverts.
- Contrats futurs : proposer une arrivée à un des quatre débuts de split suivants, recevoir une réponse et éventuellement renégocier, confirmer puis réserver les frais, activation à la date prévue. Le joueur reste dans son club jusque-là ; contrôle d'équipe, budget et coach, protection contre un recrutement IA, remboursement des frais inutilisés lors d'une annulation ou fermeture. Dates de split modélisées sur des cycles de 84 jours ; précontrats et fenêtres réglementaires réelles non exhaustifs.
- Reprise réelle : 10 organisations LEC historiques, 20 équipes documentées dont les divisions de KC, Vitality et G2 décrites dans `packages/engine/real-data.ts`. Les rosters proviennent d'un instantané de l'été 2026, pas du mercato de novembre 2026. Certains éléments datent de moments différents de cet été. Les attributs, âges, salaires, contrats, budgets et certaines données de nationalité/résidence sont modélisés ou approximatifs. Les autres équipes et joueurs de l'univers restent générés. Les sources par équipe sont dans le pack et l'écran de création. Le pack n'est pas exhaustif ; aucune autre division n'est présentée comme réelle sans données. Pour étendre le pack, ajouter les entrées `RealClub` / `RealTeam` et vérifier les identifiants de ligue dans le catalogue. Le calendrier de carrière réelle commence à l'été 2026 ; les formats compétitifs demeurent ceux du moteur.

## Validation

65 tests du moteur réussis (59 historiques et 6 nouveaux). Migration depuis une sauvegarde générée avec le moteur V0.7 vérifiée (joueurs, identifiants et trésorerie conservés). TypeScript frontend vérifié avec déclarations Angular minimales ; compilation des templates, NestJS, Docker et rendu navigateur non vérifiés dans cet environnement.

---

# Esport Empire 0.7.0 — Competitive Universe

Mise à jour de la V0.6. Angular / NestJS / PostgreSQL, déploiement Docker inchangé.

## Installation

1. Sauvegarder la base PostgreSQL avant remplacement des fichiers (`docker compose exec -T db pg_dump -U empire empire > sauvegarde.sql` si les identifiants de votre compose correspondent ; vérifier compose.yaml).
2. `docker compose stop` ; extraire cette archive dans le même dossier projet.
3. `docker compose up --build -d` ; ouvrir http://localhost:3000.
4. Ne pas supprimer le volume avec `docker compose down -v`.

## Nouveautés

- Calendrier : calendrier du roster du joueur, round robin sur neuf journées pour les ligues actives, cinq matchs par journée, résultats persistants des clubs IA, statistiques individuelles, rapports de rencontres. Les autres ligues peuplées jouent en parallèle, avec repos si nombre impair. Les qualifications internationales modélisées déclenchent un tableau à quatre équipes (demi-finales puis finale, résultats séparés des ligues). Pas encore de calendriers officiels exhaustifs ni de vrais formats battle royale multi-équipes.
- Moteurs sportifs : séries statistiques selon famille (MOBA, FPS avec rounds et élan économique simplifié, sports, combat, BR comparatif, course, stratégie). Les pools LoL/Valorant/CS2/Rocket League sont illustratifs, pas exhaustifs. Les picks, notes de spécialité, préparation, cohésion et méta simulée peuvent influer sur les résultats. Les statistiques sont générées et ne reproduisent pas tous les événements réels.
- Entraînement hebdomadaire : plan par équipe, travail des compétences et choix individuel de spécialité ; coach dédié nécessaire hors repos. Tendances de méta tous les 28 jours.
- Historique : suivi des changements de club, ligue et salaire à partir de la V0.7, résultats et palmarès de split. Les anciennes statistiques non enregistrées ne sont pas inventées.
- Profils : joueurs, coachs, clubs et agents, lien depuis les rapports de matchs, statistiques cumulées, scouting conservé. Historique par joueur, non encore par coach/agent.
- Messagerie : copie des actualités simulées vers une boîte persistante avec états de lecture. Pas de messagerie libre ni centre exhaustif des actions à traiter.
- Éditeur : noms et attributs de joueurs, coachs, clubs ; nom et règles locales de division (âge, résidents). Les modifications sont isolées à la carrière. La création complète de nouvelles disciplines/compétitions n'est pas encore implémentée.
- UI : navigation, raccourcis d'équipes, tableau de bord, en-têtes par discipline, résultats et fiches. Assets distants avec fallback texte ; Riot press, Wikimedia Commons, Steam store. Les URLs Steam ne sont pas toutes vérifiées en direct. Tous les logos ne sont pas couverts, aucune licence officielle n'est revendiquée. Internet nécessaire pour les images distantes. Pour une distribution publique, vérifier les droits et remplacer les actifs non autorisés.

## Sources visuelles

- https://www.riotgames.com/en/press — LoL, VALORANT, Wild Rift, TFT, Legends of Runeterra.
- https://commons.wikimedia.org/wiki/File:Fortnite.png et https://commons.wikimedia.org/wiki/File:Rocket_League_black_text_logo.svg — logos historiques.
- https://store.steampowered.com/app/730/CounterStrike_2/ et CDN Steam pour les titres disponibles. Voir `apps/web/src/branding.ts`.

## Vérification

59 tests du moteur réussis (52 historiques + 7 nouveaux). TypeScript frontend vérifié avec déclarations Angular minimales, pas une compilation Angular complète. Registre npm et CDN indisponibles dans l'environnement de développement ; Docker, templates Angular et images distantes non testés de bout en bout. L'interface a été modifiée dans les sources, pas validée dans le jeu compilé. La migration initialise les nouveaux champs sans effacer contrats, joueurs ou finances.

---

## Historique des versions précédentes
# Esport Empire — V0.6.0 · Living Esport World

Cette archive est une mise à jour complète de la V0.5. Le modèle Prisma reste inchangé (sauvegarde JSON). Sauvegarder le volume PostgreSQL avant de remplacer les fichiers ; garder le même dossier et le même projet Compose. Ne pas utiliser `docker compose down -v`.

```powershell
docker compose stop
# Remplacer les fichiers du projet avec ceux de l'archive V0.6
docker compose up --build -d
```

Accès : http://localhost:3000. Les nouvelles rubriques sont dans « Direction internationale ». L'équipe active est sélectionnable en haut de chaque écran.

## Nouveautés et périmètre

- **Marché des coachs** : profils fictifs persistants, styles, âge, compétences tactique/formation/management, salaire et durée, refus de contrat, prolongations, licenciement avec indemnité, fin de contrat et démission si confiance faible. Les anciens coachs dédiés sont migrés ; le coach général historique reste disponible. Les contrats de coachs des clubs IA peuvent être renouvelés ou remplacés. Les profils libres sont générés par discipline active.
- **Clubs concurrents** : neuf concurrents à la création dans la ligue active, deux par ligue partenaire supplémentaire de la discipline (complétés à neuf lors d'une implantation), effectifs initiaux, réputation, stratégie, finances, revenus, dépenses, recrutements, fins de contrat et insolvabilité. Le monde est étendu à l'ouverture d'une division et aux adversaires de scrim. Les anciennes marques fictives du marché ne sont pas toutes migrées vers des clubs autonomes. Les résultats hebdomadaires des clubs IA restent des agrégats, pas encore un calendrier mondial cohérent match par match.
- **Marché mondial** : offres de transfert séparées de la négociation du contrat, réponse sous deux jours, contre-offre indicative, offres IA concurrentes et entrantes, expiration, agent par nationalité et commission si accord interclub utilisé. La signature crédite le club vendeur lorsqu'il est simulé. Le recrutement direct historique reste disponible. Les agents ne sont pas encore des personnages pleinement autonomes.
- **Marché des slots** : listes de places partenaires, enchères, validation éditeur simulée, contrôles de trésorerie, plafond et propriété, résolution en intersplit pour l'utilisateur. La vente d'un slot propre rétrograde l'équipe au circuit d'entrée et conserve ses joueurs. Les prix et la disponibilité sont simulés ; les accès directs de la V0.5 subsistent comme raccourcis. Les slots ne reproduisent pas encore une capacité totale de ligue fermée ni un vrai dossier juridique de cession.
- **Préparation** : composition manuelle (ou automatique), cinq philosophies, capitaine, bonus tactiques et rapports de scrims avec statistiques par famille : MOBA, FPS, BR, Rocket League, course et génériques. CS2 et Valorant utilisent des noms de maps et scores en rounds illustratifs. Les statistiques sont générées après résultat, non issues d'une simulation événementielle par round ou champion.
- **Relations** : affinités hebdomadaires, amitiés et rivalités, influence du capitaine, médiation, cohésion, moral et demandes de départ. Le joueur peut autoriser ou refuser une demande sans vente immédiate.
- **International** : paramètres de langue, coût de vie, charges employeur, provision fiscale mensuelle sur flux nets positifs, dossiers de travail avec frais/délais et décision simulée. La résidence compétitive reste distincte. Un nouvel import hors zone simplifiée doit attendre un dossier approuvé avant d'être aligné ; les anciens joueurs ont des droits acquis simulés, les déménagements nécessitent des dossiers si nécessaire. Les taux, zones, conditions, délais, visas et fiscalité sont des approximations de gameplay, pas une base réglementaire ou fiscale officielle. Les règles réelles de chaque pays et compétition restent à documenter.

## Vérification

Le moteur TypeScript a été compilé et les 52 tests historiques et nouveaux exécutés avec Node. Le contrôleur frontend TypeScript a été vérifié avec déclarations minimales des modules Angular. La compilation Angular/NestJS complète, les templates Angular stricts, le rendu et Docker n'ont pas pu être testés ici : registre npm inaccessible (EAI_AGAIN). Les données sont fictives. Les mécanismes génériques sont disponibles pour les 71 disciplines ; la simulation approfondie de toutes les règles officielles et le monde mondial exhaustif restent à développer.

---

## Documentation historique (V0.5 et précédentes)

# Esport Empire 0.5.0 — Sporting Director & Club Operations

## Installation / mise à jour

Conserver le dossier du projet et le volume PostgreSQL `empire_data`. Arrêter avec `docker compose stop`, copier les fichiers de cette archive dans le même dossier puis exécuter `docker compose up --build -d`. Ouvrir http://localhost:3000. Ne jamais utiliser `docker compose down -v` si vous voulez garder les sauvegardes. Une sauvegarde ancienne est migrée au chargement, puis enregistrée à la prochaine action.

## Nouveautés V0.5 — Direction sportive et opérations

- **Direction sportive** : sélectionner une division. Le coach propose un poste prioritaire (poste vacant ou le plus faible), un âge cible, une philosophie collective/mécanique/équilibrée, un horizon potentiel/résultats immédiats et une préférence de résidence. Réunion pour actualiser les besoins. Une sélection de profils du ladder respecte ses critères ; possibilité de préparer une campagne de détection selon ces critères. Avis sur les candidats dans le mercato et les négociations, calculé à partir du profil public et des rapports disponibles, sans révéler directement les attributs cachés. Mode consultatif ou validation avant signature (score de 70 requis dans le modèle) ; la direction peut explicitement passer outre. Historique des décisions et confiance du coach. Le coach n'effectue pas de signatures autonomes et sa confiance n'entraîne pas encore de démission.
- **Scrims** : liste d'adversaires fictifs de même région et de niveau voisin, issus des ligues du catalogue, dont les adversaires du classement de la division. Choix de la date (J+2 à J+28), de 1/3/5 manches et d'une priorité. Coach et composition éligible requis. Demande et réponse différée d'une journée, refus possibles en raison de l'écart de niveau ou du calendrier. Conflits de planning contrôlés, y compris coach général partagé. 100 € par manche jouée ; pas de frais si refus/annulation. Résultat privé, rapport, préparation et cohésion améliorées, aucun point officiel. Simulation statistique commune aux jeux, pas de replay par carte/champion ; clubs adverses sans effectifs autonomes complets. Le BO correspond à un nombre de manches d'entraînement, toutes sont jouées.
- **Propriété multi-équipes** : une équipe par ligue ; maximum une équipe Tier 1 dans League of Legends et une dans Valorant (règle de jeu conservatrice). Appliqué à l'ouverture, l'achat de slot, le déménagement et les promotions. LEC + LCK interdit ; LEC + LCK CL possible en cochant la reprise/affiliation, au coût fictif de 250 000 € + frais d'ouverture. LDL également disponible sous cette convention. Dans la réalité, LCK CL est un championnat d'académies liées à des clubs LCK, pas une ligue à slots librement achetables. Cette exception est un choix de gameplay explicite, non une autorisation officielle. Les anciennes équipes sont conservées même si leur configuration est incompatible avec une nouvelle ouverture ; elles ne sont pas supprimées automatiquement. Références : https://competitiveops.riotgames.com/en-US/library?GAME=lol ; https://liquipedia.net/leagueoflegends/LCK_Challengers_League .
- **Déménagement** : intersplit uniquement ; choisir le pays et la ligue compatible, payer implantation et accès (tarifs fictifs). Le slot d'origine est abandonné, pas de vente automatique. Contrats, identité et ID d'équipe conservés. Résidence des joueurs inchangée, moral des imports réduit, inscription revue par les quotas ; campagnes, essais, offres et scrims en cours annulés. Le classement du split est réinitialisé ; l'ancienne implantation est archivée. Le siège social reste à son emplacement. Pas de procédure administrative réelle, ni négociation de vente du slot, ni visa individuel simulé.
- **Fermeture** : confirmation explicite, indemnités pour la durée restante des contrats joueurs et deux mois de salaire du staff dédié (modèle de jeu). Libération de l'effectif, départ du staff dédié, annulation des opérations et archivage. Trésorerie suffisante requise. Possible de fermer sa dernière équipe puis d'en ouvrir une autre ; identifiants jamais réutilisés.
- **Budgets** : deux plafonds indépendants par équipe (charges mensuelles, dépenses discrétionnaires mensuelles), 0 = non limité. Les nouvelles signatures, augmentations, réaffectations, coachs dédiés et changements de ligue contrôlent le plafond des charges ; les dépenses de scouting affecté, campagnes, essais, transferts, déménagements et scrims sont déduites du budget discrétionnaire. Les charges existantes restent dues et peuvent dépasser le plafond ; les achats d'ouverture, frais de fermeture et charges globales du siège sont payés par la trésorerie centrale. Affichage des dépenses, charges précédentes et primes nettes. Les enveloppes ne réservent pas de cash et ne garantissent pas la solvabilité. Les mois durent 30 jours simulés.
- **Interface** : navigation regroupée, tableau de bord, en-têtes, formulaires, tableaux, indicateurs, rapports et scores retravaillés. Sélecteur d'univers visuel dans le menu, changement automatique quand une équipe, un joueur ou un ladder est sélectionné. Dix palettes spécifiques, couleurs distinctes pour les autres disciplines et motifs par famille (MOBA/FPS/BR/etc.). Pas de logos ni de visuels officiels importés. Responsive avec mise en page compacte. Les 71 disciplines héritent des mécanismes communs.

**Validation V0.5 : 43 tests du moteur, vérification TypeScript du composant Angular à l'aide de déclarations minimales, migration d'une sauvegarde générée par le véritable moteur V0.4 puis avance d'une journée. Le registre npm échoue (EAI_AGAIN), Docker indisponible : build Angular/NestJS, templates et rendu dans un navigateur non vérifiés dans cet environnement.** Aucun changement de schéma Prisma. Les plafonds des budgets migrés démarrent à zéro (illimité).

## Nouveautés V0.4

Onglet **Détections & essais** : choisir une équipe et publier une campagne de 3 à 30 jours. Filtres : poste, âge, score ladder, résidents locaux, capacité (3–40 candidatures). Coût : 250 € + 25 €/jour. Les candidatures de joueurs libres sont générées progressivement selon les critères et leur intérêt sportif. Les candidatures peuvent être présélectionnées ou refusées ; une signature dans une autre équipe rend la candidature caduque.

- **Coach** : le coach général existant peut encadrer une équipe à la fois, ou engager un coach dédié par équipe (500 € de frais, salaire mensuel choisi). Les salaires sont intégrés aux charges. Le coach dédié possède une compétence estimée selon le salaire (hypothèse de jeu).
- **Tryouts** : sélectionner un candidat depuis une détection ou le bouton « Entretiens, tryout et négociation détaillée » de son profil (mercato / ladder / shortlist). Essai de 2 à 7 jours, 100 €/jour, priorité choisie. Autorisation simulée nécessaire pour un joueur sous contrat. Âge minimum du circuit, disponibilité et intérêt vérifiés. Une session par jour, puis rapport de mécaniques, collectif, adaptation, pression, compatibilité, recommandation et avis des titulaires s'il y en a. Annulation possible sans remboursement. Le joueur n'est ni inscrit ni rémunéré par un contrat pendant son essai.
- **Entretiens** : projet, rôle, salaire, avis du coach ; bilan, tensions, accompagnement pour les membres du club. Une discussion par joueur/équipe/jour. Historique sauvegardé, confiance et moral évolutifs. Les discussions et la compatibilité observée modifient de façon bornée l'intérêt contractuel.
- **Négociation** : envoyer une offre complète, attendre deux jours, examiner accord, refus ou contre-proposition ; modifier et renvoyer, retirer ou confirmer une offre acceptée avant expiration (7 jours après envoi). La signature revérifie l'âge, la disponibilité, les finances et l'intérêt. L'ancienne signature directe reste accessible depuis le mercato.
- **Réunions** : deux joueurs du même effectif et un coach, un entretien collectif par équipe/jour. Communication, répartition des rôles et médiation ; effets sur le moral et la cohésion, qui influence modestement les résultats sportifs.

Les 71 disciplines héritent de ces mécaniques et des conditions d'âge/résidence déjà modélisées. Les rapports et dialogues utilisent des règles et textes simulés, pas une IA conversationnelle externe ni des scrims détaillés par jeu. Les détections sont virtuelles, pas une plateforme d'inscription pour de vraies personnes. Les réunions entre joueurs nécessitent deux membres : les disciplines individuelles peuvent quand même utiliser les entretiens et tryouts. Les coûts, scores et critères sont des paramètres fictifs. L'autorisation des clubs, les règles de travail des mineurs et les restrictions contractuelles restent simplifiées. Aucun changement de schéma Prisma : migration automatique des sauvegardes V0.3 et conservation des joueurs et contrats.

**Validation V0.4 : 35 tests du moteur, migration d'une sauvegarde produite par le moteur V0.3, vérification TypeScript du composant Angular avec déclarations minimales. Compilation Angular complète, NestJS et Docker non exécutés (dépendances Angular absentes, Docker indisponible).**

## Nouveautés V0.3

- 71 disciplines, 47 pays, 7 612 joueurs dans une nouvelle carrière standard (494 couples discipline/serveur). Les 20 nouveaux jeux sont ajoutés aux sauvegardes précédentes sans renumérotation des 51 anciens jeux. Pseudos fictifs générés avec des variantes régionales et sans suffixe technique. IDs stables ; les anciens pseudos formatés `Raven-0-0` sont renommés.
- Onglet **Ladders** : consulter tous les jeux, indépendamment de ses divisions. Filtrer par serveur, rôle, âge maximal, pseudo et shortlist ; classement par score au sein du serveur, parties, winrate, record, historique des dernières sessions. Les valeurs sont simulées, non connectées aux API officielles. LoL/Valorant utilisent un score de type LP/RR simplifié, CS2 un Elo de type FACEIT, Dota 2/Rocket League/SC2 un MMR, iRacing un iRating, osu! des pp, etc. Les autres jeux utilisent des indices ou des résultats modélisés. Les seuils de rang ne reproduisent pas les distributions ni les quotas officiels.
- Onglet **Scouting** : engager un Scout dans Personnel, sélectionner un joueur dans un ladder ou au mercato, le placer en shortlist et commander une mission de 3, 7 ou 14 jours (75 €/jour, 3 simultanées maximum). Observation globale possible même sans division ; les rapports appartiennent à l'organisation. Estimations du niveau et potentiel affichées avec des fourchettes et une confiance croissante ; les notes exactes des joueurs adverses ne sont plus affichées dans le mercato. Le fichier de sauvegarde et l'API interne conservent les attributs réels : ce n'est pas un système anti-triche.
- Plusieurs équipes dans une même discipline, chacune avec ID stable, nom, pays, ligue, effectif, préparation et classement distincts. Sélection de l'équipe lors de la signature, réaffectation pendant l'intersplit, âge et imports contrôlés. Le choix de la composition favorise la diversité des rôles et pénalise les postes non couverts. Les règles particulières d'affiliation, d'académie, de propriété croisée et de joueurs remplaçants ne sont pas exhaustives.
- Une seule équipe de l'organisation par identifiant de ligue. Une nouvelle équipe peut entrer en circuit ouvert, acquérir un slot permanent modélisé ou reprendre une place dans une ligue de promotion (prix fictifs et autorisation simulée). Les promotions ne donnent pas accès à une ligue occupée par une autre équipe de la structure. Ce n'est pas une garantie qu'une transaction de ce genre est permise dans la vraie ligue.
- Tous les jeux ont au minimum un circuit générique à trois niveaux si aucun circuit spécifique n'existe dans le pays. Les huit disciplines détaillées en V0.2 sont conservées. Les 63 restantes n'ont pas de pyramide officielle exhaustive et partagent le modèle générique de compétition. Les formats de matchs sont encore essentiellement communs.
- Anniversaires individuels, jeunes talents à partir de 13 ans dans le ladder (signature bloquée par l'âge minimum du circuit), progression/déclin et génération annuelle supplémentaire. Les nouveaux joueurs et scores sont fictifs.

## Contrôles historiques V0.3

26 tests TypeScript passent, dont les 16 précédents ; test de migration avec la véritable version 0.2 compilée, 1 920 → 7 612 joueurs, cinq contrats et trésorerie conservés. Structure HTML contrôlée. La compilation Angular/NestJS et le lancement Docker ne sont pas vérifiés ici : registre npm indisponible (EAI_AGAIN) et Docker absent.

## Référence d'inspiration

RIFTWAY, FAQ officielle : https://playriftway.com/fr/faq/ — la Solo Queue sert à la détection des talents. Les algorithmes de cette version sont originaux et ne reprennent pas son code ni sa base de données.

---

## Notes historiques de la V0.2 (les chiffres et fonctionnalités de cette section décrivent l'ancienne version)

# Esport Empire 0.2.0 — Global Esport Ecosystem

## Mise à jour depuis la 0.1.0 (Docker Desktop)

1. Arrêter les conteneurs depuis **le dossier existant** : `docker compose stop`.
2. Sauvegarder la base (facultatif mais recommandé) : redémarrer le service DB via `docker compose up -d db`, puis `docker compose exec db pg_dump -U empire -d empire -f /tmp/empire-backup.sql` et `docker compose cp db:/tmp/empire-backup.sql ./empire-backup.sql`.
3. Extraire cette archive et copier le contenu du dossier `esport-empire` dans le dossier du projet 0.1.0, en remplaçant les fichiers portant le même nom. Garder le même nom de projet Compose et le volume existant `empire_data`. Ne jamais utiliser `docker compose down -v` pour cette mise à jour.
4. `docker compose up --build -d` puis `docker compose logs -f app`.
5. Ouvrir http://localhost:3000 (Ctrl+F5 si nécessaire).

La base Prisma n'a pas changé : les sauvegardes JSON sont enrichies au chargement, persistées lors de l'action suivante. Les anciens effectifs, contrats, trésorerie et résultats sont conservés. Les informations géographiques inconnues sont attribuées de manière synthétique (France pour l'ancien siège et divisions, nationalité locale pour les joueurs déjà sous contrat dans votre structure). Une nouvelle partie donne une meilleure représentation du nouveau marché. Aucun transfert de fichiers vers un serveur externe.

## Jouer

- Choisir un pays et une première discipline lors de la création. Une structure créée commence dans le circuit ouvert correspondant. La reprise d'une structure fictive peut commencer dans une ligue choisie.
- Onglet **Ligues** : atlas filtrable par pays et jeu. Les niveaux fictifs et les règles non auditées sont signalés. Les 203 entrées incluent des ligues, des étapes qualificatives et des niveaux modélisés, pas 203 ligues officielles distinctes.
- Onglet **Divisions** : ligue, région, classement, composition automatique et accès aux slots. Un split dure 84 jours, avec neuf rencontres à intervalles hebdomadaires, contre neuf adversaires synthétiques. Le top 2 accède à l'étape suivante lorsqu'elle existe ; le bas du classement peut descendre. Les véritables formats de promotion ne sont pas reproduits à l'identique.
- **LEC** : pas de promotion automatique depuis les ERL. Achat d'un droit de participation simulé à 25 M€, en intersplit, avec 5 000 fans. Le prix, l'offre disponible et l'approbation sont des hypothèses de jeu, non des conditions réelles. Des places invitées distinctes sont représentées pour LCS, CBLOL et LCP.
- **Mercato** : nationalité, résidence, âge, ligue du joueur, filtre par pays, score d'intérêt détaillé en direct. Le serveur recalcule et applique le refus. Salaire, prime, réputation, niveau de ligue, infrastructures, loyauté et promesses influencent les décisions. La promesse de titularisation ou de titre affecte le moral si elle n'est pas tenue. Un score n'est pas une probabilité.
- **Imports** : le moteur choisit une composition éligible. Un club peut contracter plus d'imports que son quota de titulaires ; la composition sélectionnée respecte le nombre minimal de locaux, sinon forfait. Les limites d'inscription des remplaçants, visas et quotas additionnels ne sont pas encore simulés.
- **Résidence LoL** : historique de jours par région, nationalité indépendante. Mode strict : délai minimal de 730 jours depuis la déclaration et présence cumulée de 730 jours dans la région (condition supplémentaire de simulation), statut juridique, fenêtre de changement et approbation simulée. L'obtention de statut permanent est un événement fictif à partir de cinq années régionales cumulées, pas une règle d'immigration réelle. Mode simplifié : mêmes délais sans condition juridique. Demande dans Effectifs > Négocier. Les changements de club dans une même région ne réinitialisent pas l'historique. Aucun système légal réel ou visa n'est reproduit.
- Les maillots, le merch, les locaux, les finances et les contrats de la 0.1.0 sont conservés. Les charges de locaux et salaires de départ tiennent compte de coefficients de coûts de vie fictifs.

## Couverture et limites

47 pays, 51 disciplines, 1 920 joueurs générés lors d'une nouvelle carrière, 203 entrées compétitives structurées pour LoL, VALORANT, CS2, RL, R6, Overwatch, Fortnite et Apex. Les 43 autres disciplines utilisent un circuit local générique. Les joueurs, équipes, montants, notes, coûts et calendriers sont fictifs. Pas de base de données des effectifs réels, pas de simulation intégrale des compétitions internationales (qualification signalée seulement), pas de marché de slots entre clubs ni de véritable classement VRS/RLCS. Le classement simule des adversaires, pas un monde autonome complet. Les règles de chaque compétition locale, les visas, les dates de mercato et les formats sportifs restent à compléter. CS2 régionalisation approximée par une majorité de joueurs du territoire fixé ; RLCS résidence permanente non modélisée hors LoL (citoyenneté utilisée comme approximation). Les pays et régions ne constituent pas une liste exhaustive officielle. Les règles sont une référence de saison 2026 figée, pas une mise à jour automatique 2027.

## Sources de conception (référence 2026)

- Riot Global Policies, art. 50–57 : https://cdn.sanity.io/files/dsfx7636/news_live/bef3e7b9f7d9be8e5aefd5cfb72c499a785cb33e.pdf
- LEC Versus et accès permanent : https://lolesports.com/en-GB/news/lec-2026-format-update
- Ligues Riot et règlements : https://competitiveops.riotgames.com/en-US/library?GAME=lol
- LCS Guest Slot : https://lolesports.com/en-US/news/lcs-promotion-tournament-wsci
- LCP promotion : https://lolesports.com/en-SG/news/lcp-2026-season-
- VALORANT : https://valorantesports.com/en-US/news/vct-2026-season-start-eyntk ; https://valorantesports.com/fr-FR/news/2026-emea-challengers-game-changers-and-premier
- CS2 : https://github.com/ValveSoftware/counter-strike_rules_and_regs/blob/main/tournament-operation-requirements.md ; https://github.com/ValveSoftware/counter-strike_rules_and_regs/blob/main/major-supplemental-rulebook.md
- RLCS : https://www.rocketleague.com/news/rocket-league-championship-series-2026-season?lang=en
- BLAST R6 : https://www.ubisoft.com/en-us/esports/rainbow-six/siege/news-updates/5iSX1AJcytoUC7pL8GgHzp/welcome-to-the-blast-r6-season-2026
- OWCS : https://esports.overwatch.com/en-us/news/owcs-2026-season-competitive-details
- FNCS : https://www.fortnite.com/competitive/rules-guidelines/rules-library/fortnite-championship-series-fncs-2026-official-rules?region=NAC
- ALGS : https://algs.ea.com/en/season-overview

## Développement et tests

Utilisez npm ci, npx prisma generate, npm test et npm run build. Pour le mode local sans Docker, définissez DATABASE_URL, lancez npm run db:setup puis npm run dev.

## V0.9.3 — Carrière personnelle et correspondance

- Nouvelle rubrique **Carrière → Ma carrière** : réputation personnelle, confiance du conseil, objectifs de taux de victoire, revues tous les 42 jours et historique des mandats. En création, le statut automatique donne le rôle de propriétaire à une structure créée et de dirigeant salarié à une structure reprise. Le formulaire permet de choisir explicitement le rôle. Les anciennes reprises sont migrées comme mandats salariés, les anciennes créations comme propriétaires. Aucune évaluation passée n'est inventée.
- Le score de bilan pondère à 70 % les résultats (au moins trois rencontres) et à 30 % la situation financière. Un objectif de 60/50/40 % selon le niveau est fixé au début de la période. Deux bilans défavorables (score < 48 ou trésorerie négative) et une confiance <= 35 provoquent un licenciement uniquement pour les dirigeants salariés. Les coefficients sont des paramètres de jeu éditables dans `packages/engine/director.ts`. Le calendrier s'arrête le jour du licenciement lors d'une avance de plusieurs jours.
- Le chômage conserve le calendrier, le monde, les messages, la réputation et les historiques. Les opérations du club sont bloquées côté serveur. Les anciens effectifs et coachs deviennent contrôlés par l'IA et leurs finances sont distribuées entre les anciennes divisions ; les actifs commerciaux et le grand livre sont archivés dans le mandat. Les démarches en cours sont annulées (les réservations des contrats futurs sont restituées à l'ancien employeur). Le modèle ne simule pas encore les organisations adverses comme des groupes multi-divisions unifiés.
- Candidatures auprès des clubs actifs du monde simulé : réponse après trois jours, offres à accepter dans le délai indiqué, cinq candidatures simultanées maximum. Le seuil dépend du niveau de la ligue, de la stratégie et de la situation du club ; l'intérêt dépend de la réputation personnelle et de l'expérience de la discipline. Les clubs de tier inférieur sont plus accessibles. La reprise conserve les joueurs, le coach et la trésorerie de l'équipe sélectionnée ; elle ouvre un nouveau split simplifié. Une prise de poste ne reprend pas encore automatiquement toutes les autres divisions de la même organisation IRL, et les anciens actifs commerciaux archivés ne sont pas restaurés en cas de retour.
- Les formulations sont éditables dans `packages/engine/messages.ts` (`messageVariants` et `messageTemplates`). La variante est déterministe par identifiant de mail, sans appel à une IA externe ; chaque catégorie combine quatre introductions et quatre conclusions. Les données de la transaction ou du bilan restent inchangées. Les mails historiques n'ont pas besoin d'être régénérés.
- Validation locale : compilation stricte du moteur TypeScript et tests Node, contrôle TypeScript du contrôleur Angular avec déclarations minimales. Compilation Angular complète, templates et Docker non vérifiés ici. Conserver le volume PostgreSQL lors de la mise à jour.

## V0.9.8 — Sustainable Club

Mise à jour compatible avec la V0.9.7 (pas de migration de schéma Prisma).

### Centre financier
- Cinq onglets : Vue d'ensemble, Capital, Crédits, Sponsoring, Journal.
- Trois banques fictives : dossier de crédit de 6 à 60 mois, réponse sous 4 jours, offre/contre-offre/refus selon les revenus, dépenses, dettes, trésorerie et audience. Confirmation obligatoire, contrôle de solvabilité réitéré, échéances tous les 30 jours avec amortissement du principal et intérêts, remboursement anticipé intégral possible.
- Quatre marques fictives : prospection selon l'audience et les compétences commerciales, réponse sous 3 jours, revenu négocié, contrat de 3 à 24 mois, paiement tous les 30 jours, expiration et bilan d'audience. Les sponsors historiques V0.9.7 restent actifs pour compatibilité ; les nouvelles signatures passent par la prospection. Les montants ne sont pas des données économiques réelles.
- Le directeur financier inclut les échéances et les recettes contractuelles, y compris les expirations dans l'horizon prévisionnel. La valorisation déduit le capital restant dû.
- Historique hebdomadaire de trésorerie et de dettes, message de découvert tous les 14 jours si nécessaire. Pas de procédure de liquidation complète à ce stade.

### Carrière et confort
- **Jusqu'à décision** : avance au maximum de 30 jours et s'arrête sur certains messages structurés (finance, conseil, candidatures, slots) ou événements contractuels importants. +1 j et +7 j restent inchangés.
- Les mails financiers ouvrent le sous-onglet adapté au dossier.
- Un dirigeant salarié peut démissionner avec confirmation depuis Ma carrière. Sa réputation est conservée et ce départ n'est pas compté comme licenciement. Les dettes, contrats commerciaux et comptes de l'ancien club sont archivés, pas transférés au nouveau club. Comme auparavant, l'IA ne simule pas encore complètement tous les actifs et obligations des anciens employeurs.

### Personnalisation
`packages/engine/treasury.ts` : banques, taux, marques, durées et délais, règles de solvabilité et contrats. `finance.ts` : prévisions. `messages.ts` : textes. `director.ts` : départ volontaire. Les banques et marques sont fictives. Les objectifs d'audience déclenchent un bilan de fin de contrat, pas encore une sanction financière. Les prêts ne remplacent pas une levée de fonds pour un club sans revenus suffisants. Les frais réels, la fiscalité et l'économie des ligues restent approximatifs.

### Vérifications
110 tests du moteur réussis (103 historiques + 7 nouveaux), compilation TypeScript stricte du moteur, vérification TypeScript du contrôleur web avec stubs Angular et structure HTML équilibrée. Migration depuis une sauvegarde générée avec le moteur V0.9.7 et poursuite de 7 jours testées. La compilation Angular/NestJS complète, les templates Angular et le démarrage Docker n'ont pas pu être vérifiés dans cet environnement.

### Installation
Arrêter les conteneurs (`docker compose stop`), conserver le dossier et le volume PostgreSQL, remplacer les fichiers par la nouvelle archive, puis `docker compose up --build -d`. Ne pas utiliser `docker compose down -v`. Le centre financier se trouve dans Mon club → Finances. Une nouvelle carrière n'est pas nécessaire.

## V0.27.1
Voir [CHANGES-0.27.1.md](CHANGES-0.27.1.md) pour les biographies PandaScore, la suppression des sauvegardes, l'installation et les limites.

## V1.7.3 — Correctif interface

Voir `CHANGES-1.7.3.md` pour les corrections et la recette locale. Aucune migration BDD.

## V1.7.4 — Espace recrutement
Voir [CHANGES-1.7.4.md](CHANGES-1.7.4.md) pour les trois onglets Détection, Tryouts et Entretiens et la validation.

## V1.7.5 — Archivage des détections
Une croix masque les campagnes clôturées sans supprimer les candidatures ni les rapports. Voir [CHANGES-1.7.5.md](CHANGES-1.7.5.md).

## V1.7.6 — Présaison et agenda de recrutement
Voir [CHANGES-1.7.6.md](CHANGES-1.7.6.md) pour le calendrier des nouvelles carrières, les invitations individuelles, le comparateur et les recommandations.

## V1.7.7 — Correctif des engagements contractuels
Voir [CHANGES-1.7.7.md](CHANGES-1.7.7.md).

## V1.7.8 — Correctif des scrims privés
Voir [CHANGES-1.7.8.md](CHANGES-1.7.8.md).

## V1.7.9 — Éligibilité officielle
Voir [CHANGES-1.7.9.md](CHANGES-1.7.9.md).

## V1.7.10 — Publications quotidiennes groupées
Voir [CHANGES-1.7.10.md](CHANGES-1.7.10.md).

## V1.8.0 — Community & interface
Voir [CHANGES-1.8.0.md](CHANGES-1.8.0.md).
