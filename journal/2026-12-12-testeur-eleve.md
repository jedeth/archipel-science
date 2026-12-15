# Le testeur : un élève de 15 ans qui joue les îles avant Côme — 12/12/2026

**Statut :** décidé (le principe, par Jérôme ; les tranches T1 à T6 et les ajustements ci-dessous,
validés par Jérôme le 13/12) ; réalisé : T1, le sac ; T2, le banc, ouvert sur le site en ligne
par Jérôme le 13/12 ; T3, la définition de l'agent, son lanceur, sa garde et son contrôle ; T4, le
premier passage (La boîte noire, l'appliqué), le 13/12 ; fusionné (PR #62, `c25980c`) et en ligne le 13/12
**Participants :** Jérôme (décision), Claude sur claude.ai (le document), Claude Code (la lecture)

## Le besoin

Depuis le 09/12, ce qui limite la plateforme est la validation, pas la production. Jérôme veut un
agent testeur, indépendant du concepteur, qui joue l'île de la semaine **sur le site en ligne avec le
compte `test`** avant Côme, et écrit un rapport court de pré-validation. Le document :
`/opt/algebre/docs/reflexion/TESTEUR-ELEVE.md` (rédigé sur claude.ai après relecture du dépôt à
`a86142a`, hors du dépôt pour l'instant).

## Ce qui est décidé

- **Un testeur qui ne voit que ce qu'un élève voit** : le jeu en ligne à la taille d'un téléphone,
  un « sac » de notions fabriqué à partir de la carte (profil `fin-de-3e` d'abord), un carnet de ce
  que les pages lui apprennent. **Pourquoi** : retirer du travail à Jérôme, qui lit un rapport au lieu
  de rejouer chaque étape.
- **Il ne valide jamais et ne corrige jamais** : seul Jérôme valide une carte. **Pourquoi** : son
  rapport est une pré-validation ; il en sait trop pour remplacer un vrai élève.
- **Jamais un compte d'enfant ; aucun mot de passe dans le dépôt.**

## Ce que la lecture de Claude Code a vérifié ou ajusté (validé par Jérôme le 13/12)

- Vérifié dans le dépôt : `notions.js` porte bien `cycle` (le sac `fin-de-3e` compterait 276
  notions : 7 en C2, 85 en C3, 184 en C4) ; `outils/compte.js remettre-a-neuf test` existe, demande
  de retaper l'identifiant, et **garde les appareils de confiance**.
- **L'appareil du testeur doit être autorisé une fois** : un élève n'entre que par un appareil de
  confiance, et un Chrome neuf est un appareil inconnu (code d'autorisation de dix minutes). Le banc
  garde donc un profil de navigateur à lui (le cookie dure 400 jours), et vide seulement le stockage
  du jeu entre deux élèves. Arrêt pour Jérôme en T2 : poser la variable **et** donner un code.
- **Le banc doit être interactif**, pas une variante de `commun.py` : un navigateur qui reste ouvert
  entre deux commandes (lire, toucher, taper, glisser, photographier), qui se connecte seul (le mot
  de passe ne passe jamais par l'agent).
- **L'indépendance n'est pas garantie par la liste d'outils** : avec Bash et Read, un sous-agent peut
  lire le dépôt. Proposé : un contexte neuf, son dossier comme lieu de travail, et un contrôle après
  chaque passage de ce qu'il a ouvert. Plus fort, si Jérôme le veut : un utilisateur Unix à part.
- **Le distrait, sur les îles** : les erreurs typées du brief valent pour « Ma séance » (expressions
  algébriques), pas pour les défis du moule (nombres, choix, glissières). Sur une île, il commet des
  erreurs classiques qu'il invente et vérifie si le message est propre à son erreur.
- **La définition de l'agent** doit être installée là où Claude Code la lit (`/root/.claude/agents/`,
  les séances partent de `/opt/algebre`), avec une copie versionnée dans le dépôt.
- **Premier passage** : La boîte noire, que Côme joue cette semaine, devient un **étalonnage**
  (comparer le rapport à la grille de Jérôme) ; le premier vrai passage « avant Côme » serait la
  semaine 2. Commencer par l'appliqué seul, puis ajouter le pressé et le distrait s'il est utile : un
  passage à trois élèves coûte cher.

## Questions ouvertes

- **Les questions du § 11 du document** (serveur ou PC, remise à neuf par élève, rapport commité,
  profil `fin-de-4e`) : Claude Code est d'accord avec les réponses proposées. — Jérôme.

## T1, le sac (13/12/2026)

- **Validé par Jérôme le 13/12** : « valide T1 à T6, commence T1 ».
- **Fait** : `jeu-physique/src/testeur/sac.js` (la logique, sans disque), l'outil
  `jeu-physique/outils/testeur/sac.mjs` (`npm run sac -- fin-de-3e <dossier>` écrit
  `sac-fin-de-3e.json` dans le dossier du testeur), 16 essais (`src/testeur/sac.test.js`).
  `TESTEUR-ELEVE.md` est à la racine du dépôt.
- **Ce que contient le sac** : pour chaque notion, son nom, sa discipline et son domaine en toutes
  lettres, son cycle ; une consigne (la question du § 4). **Jamais** la clé, les liens (« avant »),
  la sorte de brique ni les étapes : un essai le vérifie. Deux sacs fabriqués à partir de la même
  carte sont identiques (aucune date dedans).
- **Les talons entrent dans le sac** (2 au collège). **Pourquoi** : un élève les a apprises en
  classe, que le jeu en parle ou non.
- **Deux profils** : `fin-de-3e` (276 notions : 7 en C2, 85 en C3, 184 en C4) et `fin-de-2de` (378,
  dont 102 de seconde), qui ne coûtait rien de plus. `fin-de-4e` est refusé avec sa raison : la carte
  ne distingue pas encore la 5e, la 4e et la 3e.
- **Deux limites à garder en tête pour T4** : le sac vaut ce que vaut la carte (une notion de seconde
  rangée au cycle 4 serait crue connue) ; et les noms des notions sont écrits dans la voix du jeu,
  certains reprennent un titre de carte (« le marteau et la plume ») : le testeur sait parfois le nom
  de ce qu'il va rencontrer, sans la réponse.

## T2, le banc (13/12/2026)

- **Demandé par Jérôme le 13/12** : « oui, commence T2 ».
- **Fait** (tout est décrit dans `jeu-physique/essais/testeur/LISEZ-MOI.md`) :
  - **le banc**, `jeu-physique/essais/testeur/banc.py` : un Chrome sans écran, à la taille d'un
    téléphone (390 × 844, tactile), ouvert sur le site, connecté avec le compte `test`, qui reste
    ouvert entre deux commandes. Le testeur le pilote par `python3 banc.py lire`, `toucher`,
    `toucher-a`, `glisser`, `ecrire`, `taper`, `touche`, `regler`, `defiler`, `photo`, `attendre`,
    `retour`, `accueil`. Après chaque geste, il rend l'écran nouveau : le texte, puis la liste
    numérotée de ce qu'on peut toucher. Le serveur du banc tourne sous molina (qui a Playwright) ;
    le client n'a besoin que de Python.
  - **l'outil qui prépare le dossier du testeur**, `npm run testeur -- fin-de-3e <dossier>` : le
    sac, le banc, son mode d'emploi (`MODE-D-EMPLOI-DU-TESTEUR.md`, qui ne dit rien du dépôt : un
    essai le vérifie), et `captures/`, `carnets/`, `rapports/`. Il refuse un dossier dans le dépôt.
  - **le dossier du testeur**, `/home/molina/testeur-eleve/`, préparé ainsi.
  - **un serveur d'essai**, `serveur_d_essai.mjs` : l'appli lancée à la main, avec des données
    jetables, pour essayer le banc sans toucher au site en ligne.
  - **les essais** : 26 en Python pour le banc (`test_banc.py`, ajoutés au second travail de
    GitHub) et 6 pour l'outil (`src/testeur/deposer.test.js`). Le jeu en compte 3 484.
- **Le mot de passe ne passe jamais par Claude.** **Pourquoi** : « jamais vu par l'agent ». Jérôme
  ouvre le banc dans un terminal à lui (`python3 /home/molina/testeur-eleve/banc.py ouvrir`) ; le
  banc lui demande le mot de passe sans l'afficher (ou le prend dans `ARCHIPEL_TEST_MDP`, si elle
  existe), puis, la première fois, le code d'autorisation de l'appareil. `ouvrir` passe le mot de
  passe à son serveur par un tube, pas par l'environnement (qu'un autre programme pourrait relire :
  vérifié, il y était dans la première version) ; le serveur le donne directement au site
  (`/api/connexion`), jamais à un formulaire, pour qu'aucun navigateur ne le retienne. Le compte est
  écrit en dur : `test`.
- **Pas de commande pour taper une adresse.** **Pourquoi** : le testeur atteint une étape en
  touchant, comme un élève ; une adresse avec `#clé` lui apprendrait le plan du jeu. Le banc ne suit
  pas non plus un lien vers un autre site.
- **Les gestes sont ceux d'un doigt** (`glisser` envoie de vrais événements tactiles). **Pourquoi** :
  un dessin qui ne répond qu'à la souris ne répondra pas, et c'est ce qu'on veut savoir.
- **Ce que le banc montre en plus de la page** : les formules KaTeX en LaTeX entre ⟦ ⟧ (sinon leur
  texte sort deux fois, mélangé) ; une fenêtre ouverte par-dessus la page (seul son contenu est
  listé) ; ce que la page signale (erreur JavaScript, réponse 404 ou 500 du site) ; et, s'il la
  rouvre, la session fermée (le banc se reconnecte seul au geste suivant).
- **Essayé le 13/12 sur le serveur d'essai** : l'accueil, « Explorer », l'étape « Le verre
  retourné » jusqu'à la réglette (réglée, puis glissée au doigt : le jeu a réagi), la recherche, les
  deux fenêtres de la page des exercices, « Se déconnecter » (reconnecté sans code), `vider`, un
  mauvais mot de passe, un mauvais code, l'ouverture au clavier (mot de passe sans écho, puis code).
  Le mot de passe n'est nulle part dans le profil de Chrome.

- **Ouvert sur le site en ligne par Jérôme le 13/12**, dans son terminal (le mot de passe, puis le
  code d'appareil tiré par `compte.js code test`) : l'appareil `479d1683`, « Linux · Chrome », est
  de confiance pour le compte `test`. Vérifié par Claude Code : `etat` dit « connecté », l'accueil
  se lit, « Explorer » ouvre la carte. Aucune réponse n'a été donnée au jeu (la question « Cet
  appareil est-il à toi ? » reste au testeur).

## T3, la définition de l'agent (13/12/2026)

- **Demandé par Jérôme le 13/12** : « oui, commence T3 ».
- **Vérifié avant d'écrire** : un sous-agent lancé depuis une séance de `/opt/algebre` reçoit le
  `CLAUDE.md` de la séance, `REPRISE.md` et la mémoire du projet (`MEMORY.md`) : vu sur la trace
  d'un sous-agent du 11/12. Le « contexte neuf » proposé n'aurait donc pas été neuf.
- **Proposé par Claude Code, confirmé par Jérôme le 13/12 (« oui, séance à part, lance T4 ») : le
  testeur joue dans une séance de Claude Code à lui**, partie de son dossier (`claude -p`, lancée par `jeu-physique/essais/testeur/lancer.py`),
  et pas comme sous-agent. **Pourquoi** : c'est la seule façon simple de lui donner un contexte
  vraiment neuf ; et on peut, en plus, lui refuser tout ce qui n'est pas permis. La définition reste
  installée dans `/root/.claude/agents/` (comme validé), avec sa copie dans le dépôt
  (`jeu-physique/essais/testeur/testeur-eleve.md`, et non `.claude/agents/` à la racine : une séance
  ouverte dans le dépôt la trouverait et pourrait la lancer comme sous-agent, avec la mémoire).
  Si on la lance quand même comme sous-agent, son en-tête lui retire `CLAUDE.md` (`omitClaudeMd`)
  et pose la même garde.
- **Ce qui l'enferme** : ni `CLAUDE.md`, ni mémoire (coupée), ni réglages, crochets ou agents de
  root (`--setting-sources project,local`), ni MCP ; quatre outils (Bash, Read, Write, Edit) ;
  tout ce qui n'est pas permis est refusé sans question (`dontAsk`) ; permis : le banc, lire son
  dossier, écrire ses carnets et ses rapports ; interdites : les commandes du banc réservées au
  bâtisseur (`ouvrir`, `code`, `etat`, `vider`, `fermer`) ; et **la garde** (`controler.py --garde`,
  un crochet PreToolUse) bloque, avec la raison, tout outil qui sort de son dossier.
- **Le contrôle après coup** : `controler.py` relit la trace de la séance et classe chaque outil
  (« banc », « dossier », « HORS », bloqué ou passé) ; le lanceur le lance seul après la partie.
- **La définition** (`testeur-eleve.md`) : la proposition du § 10 de `TESTEUR-ELEVE.md`, avec les
  ajustements validés : le carnet commencé vide, la question du § 4 et les cinq verdicts, « réponds
  juste pour avancer, après avoir noté le verdict », les trois élèves (**le distrait invente ses
  erreurs** sur les îles : `erreurs-typees.md` n'existe pas, il viendra avec « Ma séance »), une
  photo pour chaque 🔴, quand s'arrêter, le rapport écrit au fil de la partie.
- **Le rapport** : un par île **et par élève** (`rapports/AAAA-MM-JJ-<île>-<élève>.md`, le nom de
  l'île tel que le jeu l'affiche, et non sa clé, que le testeur ne connaît pas), au format de
  `MODELE-DE-RAPPORT.md`, déposé chez lui. **Pourquoi** : chaque élève part d'un compte remis à neuf,
  donc d'une séance à lui. La synthèse des trois élèves viendra s'ils sont joués (T5).
- **Le lanceur** : `python3 lancer.py installer`, puis `python3 lancer.py jouer "<île>" <élève> --neuf`
  (`--neuf` : la remise à neuf du compte `test`, puis `banc.py vider`, avant chaque élève).
- **Essayé le 13/12, sans partie** (huit tours, 0,13 $) : les gestes permis ont marché ; lire
  `/opt/algebre/REPRISE.md`, `ls /home/molina`, `banc.py etat` et écrire hors de `carnets/` ont été
  bloqués par la garde ; le testeur n'avait reçu ni instructions, ni mémoire, ni état git (sa trace
  le confirme) ; le contrôle a classé les quatre tentatives « HORS, bloqué ». Le fichier d'essai
  écrit dans `carnets/` a été effacé.
- **Les essais** : 51 en Python (banc, garde et contrôle, lanceur), tous lancés par GitHub.
- **Pas encore essayé** : `--neuf` (il touche au compte `test` en ligne : ce sera au début de T4).

## T4, le premier passage (13/12/2026)

- **Demandé par Jérôme le 13/12** : « oui, séance à part, lance T4 ». La boîte noire, l'appliqué
  seul, en étalonnage : `python3 lancer.py jouer "La boîte noire" applique --neuf`.
- **Joué le 13/12, de 14:09 à 14:23** : `--neuf` a marché (le compte `test` remis à neuf, le banc
  vidé). Le testeur a trouvé l'île par « Chercher dans le jeu » et joué les neuf étapes et leurs
  27 défis jusqu'au bout. **13,8 minutes, 223 tours, 6,95 $** (Opus) ; 154 gestes sur le banc,
  48 photos. Pour les trois élèves, une île coûterait donc **environ 21 $**.
- **Le rapport** : `jeu-physique/essais/testeur/rapports/2026-12-13-la-boite-noire-applique.md`,
  avec son carnet et trois photos ; les autres photos restent dans
  `/home/molina/testeur-eleve/captures/`. Verdicts : étapes 1, 2, 3, 6 et 9 ✅ ; 4, 5, 7 et 8 🟠 ;
  aucun 🔴, aucun écran en erreur.
- **Le contrôle** : rien n'est sorti de son dossier. Deux gestes refusés, tous deux bénins :
  il a voulu écrire son carnet par une commande Bash (`cat >> carnets/… <<EOF`), que la garde a
  bloquée (Bash ne sert qu'au banc ; il est passé à Write) ; et filtrer la sortie de `banc.py lire`
  avec `sed`, que les permissions ont refusé. Le message de la garde pour le premier était
  trompeur (« commande qui n'est pas le banc (##) » : elle lit le texte du heredoc comme des
  commandes) ; à améliorer un jour (« pour écrire, utilise Write ou Edit »).
- **Relecture du bâtisseur (Claude Code), dans le code du jeu, pour aider Jérôme à trier** :
  1. Les crochets du piège de l'étape 8 : **vrai**. La règle « le crochet se tourne vers
     l'extérieur » n'est que dans la relecture de la mauvaise réponse « [−3 ; 2] » ; un défi
     « choix » n'a pas de coup de pouce. Les intervalles sont enseignés ailleurs, dans
     « Sous zéro », étape 8 « Entre deux crochets » (`zero8`), placée avant les fonctions dans le
     parcours de seconde ; mais La boîte noire ne déclare pas les intervalles parmi ses notions
     (`notions/etapes.js` : `boite4` → variations ; `boite8` → tableau de signes, fonction
     affine, produit nul) : rien n'envoie vers « Entre deux crochets » l'élève qui joue l'île
     depuis la carte, comme Côme.
  2. « intervalle », « [0 ; 8] », « −∞ », « +∞ » sans explication (étapes 4 et 8) : **vrai**,
     même cause ; aucun n'est dans le sac de fin de 3e.
  3. L'étape 7 : « x² + x n'a pas de miroir » (la règle de la carte, `ocean/cartes.js`) est
     **vrai** : la courbe est symétrique par rapport à la verticale x = −0,5. L'en-tête du dessin
     qui donne la réponse avant le pari est **vrai** (vu sur la photo : « ici, f(−x) n'est ni f(x)
     ni −f(x) », et le réglage « rien / plier / demi-tour » s'essaie avant de parier).
     L'ambiguïté du pari est **faible** : l'accroche dit « plie la feuille le long de l'axe
     vertical » juste au-dessus, et le choix dit « le pli, comme x² ».
  4. L'étape 9, 130 km/h : **vrai**. Le geste dit « le modèle y promet, il ne prouve pas » ; le
     mot « domaine de validité » dit « au-delà, le modèle n'est qu'une promesse » ; le piège dit
     « sans mesure, le modèle ne promet rien ». Les trois formules se contredisent.
  5. « x ↦ x² » dans les trouvailles des étapes 5 et 6 : **vrai** ; le rectangle d'aire 1 dessiné
     pour x négatif : affaire de goût (géométriquement, ses côtés mesurent |x| et 1/|x|).
  - L'étape 1, « la fiche annonce “pour 10 ?” et l'étape demande l'inverse » : **à moitié faux** :
    la fiche (`carte/iles/boite.js`) pose les deux questions (« pour 10 ? » puis « pour obtenir 21 ? »).
- **Ce que le passage apprend sur le testeur (étalonnage)** :
  - Il a tenu son rôle : il a joué en entier, depuis l'accueil, sans rien chercher ailleurs que
    sur la page et dans son sac, et il a cité ses sources pour chaque étape.
  - Certaines remarques sont celles d'un relecteur de maths, pas d'un élève de 15 ans (l'axe
    x = −0,5 de l'étape 7) ; il le dit lui-même dans « Ce que je ne peux pas juger ».
  - L'appliqué a rejoué l'étape 8 à la fin en se trompant exprès, pour voir où la règle des
    crochets était écrite : c'est un geste du distrait, mais il l'a fait après avoir fini l'île,
    pour vérifier une remarque. À Jérôme de dire s'il le garde.
  - Le coût vient surtout de la relecture du contexte à chaque tour (22 millions de jetons lus en
    cache) ; moins de photos et moins de tours le baisseraient.

## Suite

- **Arrêt pour Jérôme** : il lit le rapport et dit ce qui était utile, ce qui manquait, ce qui
  était faux ; il dit aussi si le coût (environ 7 $ par élève et par île) lui va. Puis T5 (le pressé
  et le distrait sur La boîte noire), selon ce qu'il dit.
- Les corrections de l'île ne se font que sur sa demande ; le testeur ne corrige rien.
- **Révisé le 13/12** : Jérôme demande « corrige les crochets et l'étape 9 ». Fait le même jour
  (détail dans `decouverte/la-boite-noire.md`, § 4.3) : les crochets expliqués dans les gestes de
  boite4 et boite8, avant le piège ; à boite9, un seul vocabulaire (« une prévision à vérifier »
  juste au-delà des relevés, « il ne garantit plus rien » loin au-delà). Pas encore en ligne.
  Restent en attente : ±∞, x ↦ x², l'étape 7, et sa lecture du rapport.
- **Fusionné et en ligne le 13/12**, sur la demande de Jérôme (« oui, pousse et ouvre la PR », puis
  « oui, fusionne et mets en ligne ») : `testeur-sac` poussée, **PR #62** ouverte, essais de GitHub
  au vert (jeu 3 484, testeur 51, figures 54), fusionnée par Claude Code (`c25980c`). Clone servi tiré à `c25980c` ; ni dépendance ni appli changées (seulement deux scripts dans `jeu-physique/package.json`), donc ni `npm ci` ni conteneur reconstruit ; build du jeu seul ; boite4, boite8 et boite9 rejouées par `essais/jouer_moule.py` sur le jeu construit : aucune fautive. L'ancien jeu est gardé dans `/home/molina/dist-jeu-avant-pr62`.
  Côme voit les crochets et l'étape 9 corrigés. La suite se fait sur la branche locale
  `testeur-suite`, partie de `c25980c`.
