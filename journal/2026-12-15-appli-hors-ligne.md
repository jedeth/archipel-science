# L'appli pour téléphone et la synchronisation hors ligne : l'audit, la route A d'abord — 15/12/2026

**Statut :** audit réalisé ; route A décidée par Jérôme ; conception validée (D2 à D6, puis D1 révisée par Jérôme : tout ce qui se joue) ; **H1 réalisée le 15/12 sur la branche locale `hors-ligne-h1` (commit bb52955), relue et corrigée le même jour, ni poussée ni en ligne** ; l'icône B choisie par Jérôme (elle entre avec H2) ; H3 avant H2, décidé par Jérôme ; **H3 réalisée le 15/12 sur la branche `hors-ligne-h3`, relue et corrigée le même jour ; poussée sur GitHub le 16/12 avec H1 et fusionnée par Jérôme le même jour (PR #66, `d4a7f8a`), pas en ligne** ; le bouton « Ouvrir la nouvelle version » (D4) : on s'en passe, décidé par Jérôme le 16/12
**Participants :** Jérôme (la question, la décision), Claude Code (l'audit)

## Le besoin

Jérôme : « auditer la capacité de fabriquer l'appli pour téléphone », et dire « où en est le
chantier de synchronisation entre une appli embarquée hors ligne (PC ou smartphone) et la base de
vérité sur le serveur, que ce soit du point de vue des données de connaissances maths sciences ou
bien du parcours et des évaluations faites par les utilisateurs ».

L'audit a été fait en lisant le dépôt, le code et le serveur : rien n'a été fabriqué ni installé.

## L'audit, 1 : fabriquer l'appli pour téléphone (APK)

- **Le projet Android existe** (`jeu-physique/android/`, Capacitor 8.6.3) : Android 7 au moins
  (`minSdk 24`), cible l'API 36. Le jeu compilé est autonome : 29 Mo, dont 19 Mo pour Giac ; aucun
  appel extérieur ; le clavier mathématique est réglé pour ne rien télécharger
  (`src/clavier/mathlive.js` : `fontsDirectory = null`, `soundsDirectory = null`) ; `base: "./"`
  dans `vite.config.js`, donc le même jeu sert sous `/jeu-physique/` et dans l'APK.
- **La fabrication se faisait sur le PC Windows de Jérôme** (Android Studio, JDK 21,
  `npm run android` puis `gradlew assembleDebug` : `jeu-physique/LISEZ-MOI.md`, « Fabriquer et
  installer l'APK »). Dernière trace d'une APK installée : **le 18/11/2026**. L'APK du téléphone n'a
  donc ni l'océan, ni le moule, ni les ateliers, ni les trois portes, ni le collège et le lycée.
- **Personne ne peut la fabriquer aujourd'hui telle quelle** : le PC n'a plus de copie du dépôt (ni
  clone ni git, constaté le 12/12) ; le serveur n'a ni Java ni SDK Android (25 Go libres, mais 7 Go
  de mémoire partagés avec la production).
- **Trois choses à régler avant de donner une APK aux enfants :**
  - **la signature** : l'APK est signée avec la clé de débogage de la machine qui la fabrique. Une
    APK fabriquée ailleurs ne remplace pas l'ancienne : il faut désinstaller, ce qui efface la
    progression gardée sur le téléphone. Il faut une clé fixe, gardée à part ;
  - **l'identité** : l'appli s'appelle encore « Jeu de physique », avec l'identifiant de l'essai du
    premier jour, `fr.jeuphysique.essaigiac`. En changer plus tard, c'est publier une autre appli ;
  - **le numéro de version** n'a jamais bougé (`versionCode 1`).
- **Dans l'APK, sans serveur** : l'île des parenthèses n'est pas jouable ; « Ma séance » se joue
  mais n'enregistre rien (un message le dit) ; rien n'a été essayé sur un vrai téléphone depuis le
  18/11 (l'affichage de la carte, les ateliers).
- **Piste proposée par Claude Code, non décidée** : fabriquer l'APK sur GitHub (ses machines ont
  Java et le SDK Android), la clé fixe en secret du dépôt, l'APK téléchargée par Jérôme. La
  fabrication sur le serveur reste dans « ce qu'on ne fait pas sans décision »
  (`MISE-EN-LIGNE-CONSIGNE.md`, § 5).

## L'audit, 2 : la synchronisation

### Les connaissances (îles, fiches, cartes, notions, parcours, Chimiodex)

- **La vérité est le dépôt git** (`main`) : sources de l'océan, fiches du moule, notions, parcours,
  données du Chimiodex, registre des cartes validées. Le serveur ne garde aucune base de contenu ; il
  sert le jeu compilé (`jeu-physique/dist`). `commun/titres-du-jeu.js` est partagé avec l'appli (la
  page du parent).
- **Sur le web**, tout est à jour à chaque mise en ligne.
- **Dans l'APK**, le contenu est figé à la fabrication : aucune mise à jour à distance. Une nouvelle
  APK à chaque changement.
- **Le web ne marche pas sans réseau** : pas de version installable depuis le navigateur (PWA), pas
  de service worker.

### Les parcours et les évaluations des enfants

| Donnée | La vérité | Web, ouvert depuis l'appli | APK |
|---|---|---|---|
| Journal du jeu : étapes traversées, cartes gagnées, séries de l'Olympiade, effacements | serveur, `journal/<élève>.jsonl`, qu'on ne fait qu'allonger (2 Mo par enfant) | dépôt et réception, dans les deux sens, entre tous les appareils de l'enfant ; supporte les coupures (15 s, une synchronisation à la fois, nouvel essai) | reste sur le téléphone ; perdu à la désinstallation |
| Progression du calcul, « Ma séance » (vecteurs) | serveur, `progression/<compte>.json` | lue et écrite ; l'appli garde une copie locale, retente, réunit deux copies qui ont divergé | « Ma séance » n'enregistre rien |
| Carnet du parcours, collection du Chimiodex | appareil, en double, recalés sur le journal | recalés à chaque paquet reçu | appareil seulement |
| Détail des séries de l'Olympiade, pages A1, A2, B3 | appareil seulement | non envoyé | appareil seulement |

- **Ce qui existe** (chantier 3, en ligne depuis le 04/12) : le bon modèle pour le hors-ligne, un
  journal de faits qu'on ne fait qu'allonger, réuni entre appareils ; les questions « qui joue » et
  « Cet appareil est-il à toi ? » ; la logique, pure et testée (`jeu-physique/src/lib/depot.js`,
  78 + 26 essais), réutilisable par une appli installée (`REGISTRE-ET-JOURNAL.md`, § 3).
- **Ce qui manque** est le « chantier 5 » (`REGISTRE-ET-JOURNAL.md`, § 4 : l'application installable,
  le rattachement d'un appareil à un enfant, la boutique privée), **pas commencé**. L'obstacle
  concret : l'APK ne sait pas qui joue, et ne peut pas parler au serveur. Le cookie de session est
  `SameSite=strict` et le serveur ne répond pas aux appels d'une autre origine (celle de l'APK est
  `https://localhost`).

## Ce qui est décidé

- **La route A d'abord** (Jérôme, 15/12) : rendre le site installable et utilisable hors ligne
  (PWA), sur PC et sur téléphone Android. Le navigateur garde le jeu en mémoire. **Pourquoi** :
  l'appli reste sur le même site, donc la connexion et la synchronisation du chantier 3 servent en
  principe sans changement (à vérifier à la conception) ; le contenu se met à jour seul dès que
  l'appareil retrouve le réseau ; elle couvre le PC et le téléphone d'un coup.
- **Pas d'iPhone envisagé pour l'instant** (Jérôme, 15/12). La limite de la route A sur iPhone, où
  le navigateur peut effacer les données gardées, ne pèse donc pas.
- **La branche Dependabot de Capacitor est supprimée** (Jérôme, 15/12) : sa PR #37 (8.6.2 vers
  8.6.3) avait été fusionnée le 12/12, seule la branche était restée. GitHub n'a plus que `main`.

## Ce qui a été écarté

- **La route B d'abord** (l'APK et le chantier 5 : une connexion propre à l'appli, par exemple par
  le code d'appareil à 6 chiffres qui existe déjà ; un chemin d'appel au serveur ; l'écriture de la
  progression ; la clé de signature ; la fabrication ; une APK neuve à chaque contenu). **Pourquoi** :
  plus lourde, alors que la route A réutilise ce qui existe. Elle est **reportée, pas abandonnée** :
  c'est le chemin du Play Store.

## Questions ouvertes

- **La conception de la route A** — Jérôme : son périmètre (le jeu seul, ou aussi la page des
  exercices de l'appli de calcul ?) ; ce que voit un enfant dont la session a expiré pendant qu'il
  jouait hors ligne ; la mise à jour du jeu gardé en mémoire (29 Mo, dont Giac) ; ce qui se passe
  au premier lancement sans réseau.
- **L'APK, plus tard** — Jérôme : la fabriquer sur GitHub ? la clé de signature fixe ; l'identifiant
  et le nom définitifs, avant de la donner aux enfants.
- **Un essai sur un vrai téléphone** du jeu d'aujourd'hui, par le navigateur, en attendant — Jérôme.

## Suite

- Quand Jérôme donne le feu vert : une conception de la route A, validée avant le code, comme pour
  les tranches E1 à E4.
- **Fait le 15/12**, sur « écris la conception de la route A » :
  `olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md`. Ce que verra
  l'enfant, puis six décisions proposées à Jérôme : D1, le jeu seul (pas les exercices ni la page du
  parent) ; D2, la copie seulement sur un appareil rattaché à un enfant ; D3, hors ligne, le jeu
  installé s'ouvre sans mot de passe, une exception à la règle d'une heure ; D4, la mise à jour au
  prochain lancement ; D5, une copie d'un bloc (environ 10 Mo, puis 1 à 2 Mo par mise à jour), et
  l'état affiché ; D6, le nom « Archipel-science » et une icône. Le service worker est écrit à la
  main (Workbox écarté). Le seul changement du serveur : le manifeste et les icônes servis sans
  connexion. Quatre tranches proposées, H1 à H4.
- Cette entrée part avec la tranche suivante (branche locale `apres-le-15-12`).
- **Le 15/12, Jérôme valide D2 à D6** (appareils rattachés ; hors ligne sans mot de passe, exception
  à sa règle d'une heure ; mise à jour au prochain lancement ; copie d'un bloc affichée ; le nom
  « Archipel-science » et une icône) **et révise D1** : « je voudrais que tout ce qui peut être joué
  sans accès réseau soit disponible hors ligne aussi, j'ai besoin que mes enfants puissent jouer
  sans réseau ». **Pourquoi** : ses enfants doivent pouvoir jouer à tout sans réseau. La conception
  est révisée le même jour : la copie couvre aussi la page des exercices et l'île des parenthèses
  (un seul service worker, portée « / », qui ne répond que pour sa liste et les trois pages de jeu ;
  jamais pour l'API, la connexion, la page du parent ni l'aperçu) ; deux ajouts au serveur (l'en-tête
  `Service-Worker-Allowed` sur `sw.js`, le manifeste et les icônes sans connexion) ; deux retouches
  pour que rien ne se perde : « Ma séance » ouverte sans réseau garde ses réponses au nom du
  propriétaire de l'appareil (aujourd'hui, en mémoire seulement), et la page des exercices retient
  sa classe et affiche un bandeau au lieu de partir vers la connexion au milieu d'un exercice.
  Reste à valider : cette révision ; et qui dessine l'icône.
- **Le 15/12, Jérôme valide la conception révisée et lance H1** : « je valide, fais l'icône en SVG et
  lance H1 ; inspire-toi de l'île de Númenor ; montre-moi d'abord un test SVG ».
  - **L'icône** : un essai montré sur une page privée (claude.ai), deux variantes. A : une île en
    étoile à cinq promontoires autour d'un mont enneigé, sur la mer du jeu. B : la même, avec une
    étoile qui guide vers l'île. L'idée vient de Númenor, mais le dessin est original. Rangé dans
    `/home/molina/brouillons-gardes/icone-archipel-2026-12-15/`. ~~À choisir par Jérôme~~ ; elle entre
    avec H2. **Choisie le 15/12 par Jérôme : la B, avec l'étoile** (« je prends l'icône B »).
  - **H1 réalisée** (branche `hors-ligne-h1`, au-dessus d'`apres-le-15-12` ; plan et registre dans
    `olympiade/docs/superpowers/plans/2026-12-15-route-a-h1-*.md`). La copie compte 254 fichiers (le
    jeu, la page des exercices, les modules communs). Les essais : 3 954 dans le jeu (66 neufs), 775
    dans l'appli ; 14 mutants tués ; le banc `jeu-physique/essais/jouer_hors_ligne.py` (vrai serveur,
    Chromium) passe à 27 sur 27. Le serveur arrêté, le jeu, l'accueil, la page des exercices et une
    étape des parenthèses s'ouvrent ; une porte d'épisode jouée sans réseau arrive dans le journal de
    l'élève quand le serveur revient ; la connexion, la page du parent et l'API ne sont jamais servies
    depuis la copie.
  - **Précisé pendant H1** : une page en ligne plus neuve que la copie est remplacée par celle de la
    copie (sinon page neuve et modules anciens se mélangent ; D4) ; une panne du serveur vaut une
    absence de réseau ; le service worker d'arrêt ne recharge pas les pages (sinon elles le
    réinscriraient sans fin).
  - **Trouvé au banc** : la page des exercices ouverte sans réseau sur un appareil où elle n'a encore
    vu aucun compte se met au nom « inconnu », et ce qui s'y fait n'est envoyé à personne. C'est le
    troisième point du § 5.8, prévu en H3. Avec « Ma séance » ouverte sans réseau (réponses en mémoire
    seulement), ce sont les deux limites entre H1 et H3. **Recommandé par Claude Code : ne pas mettre
    H1 en ligne seule ; H3 ensuite, et les deux en ligne ensemble.** — À décider par Jérôme.
  - **La relecture de H1** (le 15/12, un relecteur neuf qui a rejoué ses doutes dans Chromium) a trouvé
    sept défauts que ni les essais ni le banc ne voyaient, tous corrigés le même jour (le détail est
    dans le registre, section « La relecture »). Les trois plus graves avaient une seule cause : le jeu
    disait « Prêt à jouer sans réseau » sur la foi de l'inscription du service worker, jamais de la
    copie ; détacher puis rattacher l'appareil dans la même page, une version qui se met en service
    pendant qu'une autre se prépare, ou le service worker d'arrêt réinscrit, laissaient une copie
    vide avec « Prêt » affiché. **Décidé (correction, pas un choix de Jérôme)** : la page demande au
    service worker si sa copie est complète, et il refait ce qui manque. Les autres : la page du parent
    recevait des modules de la copie (deux versions mêlées) ; deux pages du jeu s'ouvraient en ligne
    sans session (contraire à D3) ; et **la mise en ligne change** : quand l'appli change, il faut
    aussi le build du jeu (sinon les appareils restent sur l'ancienne page des exercices, sans limite) ;
    le serveur vérifie l'accord à son démarrage. Le retour arrière vers une version d'avant la route A
    passe d'abord par le service worker d'arrêt (conception § 5.11). Après les corrections : 3 973
    essais dans le jeu, 780 dans l'appli, 16 mutants de plus tués, banc 36 sur 36.
- **Le 15/12, Jérôme choisit** : « je prends l'icône B, et H3 avant H2 ».
  - **L'icône B** (l'île en étoile avec l'étoile qui guide) ; elle entre avec H2, comme prévu.
  - **H3 avant H2.** **Pourquoi** (recommandé par Claude Code, accepté) : H1 rend jouables sans réseau
    deux écrans qui ne gardent pas encore tout ce qui s'y fait (« Ma séance » et la page des exercices
    au nom « inconnu ») ; H3 les règle, H2 n'ajoute que l'installation. H1 reste en local jusqu'à ce
    que Jérôme demande la mise en ligne ; la recommandation reste de mettre H1 et H3 en ligne
    ensemble.
  - H3 commence le même jour, sur la branche locale `hors-ligne-h3`, au-dessus de `hors-ligne-h1`.
- **Le 15/12, H3 est faite** (registre `olympiade/docs/superpowers/plans/2026-12-15-route-a-h3-registre-execution.md`) :
  rien ne se perd sans réseau. « Ma séance » se joue sans réseau au nom de l'enfant (celui connu pendant
  la visite, sinon le propriétaire de l'appareil) et ses réponses partent toutes seules au retour du
  réseau ; la page des exercices s'ouvre au nom du propriétaire, retient la classe, et, la session
  éteinte, dit « Ta session est terminée » avec « Me connecter » au lieu de partir au milieu d'un
  exercice ; le jeu a « Me connecter » et relance le dépôt au retour du réseau ; les sorties vérifient
  le réseau ; la nouvelle version est annoncée. Banc 57 sur 57.
  - **Trouvé au banc, et décidé par Claude Code** (une précision de la conception, pas un choix de
    Jérôme) : les exercices faits sans réseau partent avant les réponses de « Ma séance ». **Pourquoi** :
    dans l'autre ordre, la page des exercices perdait le nom de l'application, celui de la créature et
    les défis faits sans réseau.
  - **La relecture** (un relecteur neuf) a trouvé quatre défauts, tous des réponses perdues ou rangées
    chez un autre enfant : « Se déconnecter », la session éteinte, effaçait la copie ; une seule marque
    d'attente pour tout l'appareil ; la séance de Saül rangée chez Côme quand le réseau tombait.
    Tous corrigés le même jour (une marque par compte ; le compte connu pendant la visite avant le
    propriétaire ; « Se déconnecter » n'efface jamais ce qui attend).
  - **À décider par Jérôme** : le bouton « Ouvrir la nouvelle version » de D4 n'est pas fait (il
    mêlerait deux versions si une autre page est ouverte) ; proposé : s'en passer, ou le faire en H2.
    Révisé le 16/12 : Jérôme décide de s'en passer (« on s'en passe du bouton D4 »).
  - Recommandé : essayer H1 et H3 par le tunnel, puis les mettre en ligne ensemble.
- **Le 16/12, la branche `hors-ligne-h3` est poussée sur GitHub** (avec H1, qu'elle contient), à la
  demande de Jérôme : « J'ai fait travailler claude.ai sur le projet, j'ai besoin que le dépôt GitHub soit
  à jour pour faire la jonction de vos travaux. » Puis, à sa demande, la demande de fusion
  ouverte : PR #66.
- **Le 16/12, Jérôme fusionne la PR #66** (`d4a7f8a`) ; les essais de GitHub passent, avant et après la
  fusion. Rien n'est en ligne : le clone servi reste à `54552c7`.
- **Le 16/12, Jérôme décide** : « on s'en passe du bouton D4 ». **Pourquoi** (proposé par Claude Code,
  accepté) : fermer l'appli et la rouvrir suffit, la ligne le dit, et le bouton mêlerait deux versions
  si une autre page du jeu est ouverte.
- Jérôme a aussi fait travailler claude.ai sur le projet ; la jonction se fera quand ce travail
  arrivera sur GitHub.
