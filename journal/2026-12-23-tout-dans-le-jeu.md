# Tout dans le jeu, premier temps : l'île des parenthèses et les devoirs (23/12/2026)

Branche `tout-dans-le-jeu`, ouverte depuis `main` `de126e9`. Brief de claude.ai du 23/12
(`PROCHAINE-TRANCHE.md`, V2-E·c second temps). Choix de Jérôme : deux PR, **B et C d'abord** (avec la
réponse de claude.ai sur le message de la case vide), **puis A et D** (isoler une grandeur et les lois
affines, puis l'inventaire avant retrait). Rien n'est retiré.

## Le message de la case vide, plus tard

Réponse de claude.ai à ma question d'hier : le message « Il reste une case vide… » n'apparaît plus dès
la première case remplie. Il attend que l'élève **quitte les cases** en laissant l'une vide (toucher
l'énoncé, par exemple), ou qu'il **touche Valider grisé**. Passer d'une case à l'autre, ou toucher le
pavé, ce n'est pas quitter les cases (`clavier/SaisieMath.svelte`, son « rappel » ; `clavier/Pave.svelte`,
la zone de Valider, qui entend le toucher quand le bouton est grisé). Une case de MathLive ne dit pas
toujours où va le focus : on regarde, un instant après, si le focus est encore dans une case.

## B. L'île « Les parenthèses » se joue dans le jeu

Toucher p1 à p11 quittait le jeu pour l'atelier de l'ancienne appli (`/exercices?geste=DIST`). Désormais
l'étape ouvre « Ma séance » sur un **programme à elle**, une série de 10 sur sa compétence
(`seance/programmes.js`, `ILE_DES_PARENTHESES`, clés `parentheses-p1` à `parentheses-p11`) :

| Étape | Code | Gabarits du jeu |
|---|---|---|
| p1 | DIST | `lit-developper` |
| p2 | SIGNE | `lit-developper`, seulement les tirages avec un moins devant la parenthèse |
| p3 | DOUBLE | `lit2-double` |
| p4 | FACT_COMMUN | `lit2-facteur` |
| p5, p6, p7 | IR_* | l'identité de l'étape, et « factoriser avec une identité » pour cette identité seule |
| p8 | RECO | `lit2-factoriser-identite` (factoriser, c'est avoir reconnu) |
| p9 | COMPOSE | `lit2-facteur-groupe` |
| p10 | PRODUIT_NUL | `lit2-produit-nul` |
| p11 | CANONIQUE | `lit1-canonique`, neuf : « (x + ☐)² + ☐ » |

- Un programme d'étape ne sert aucune classe (ses classes sont vides) : il ne s'ouvre que depuis l'île.
  Les compétences gardent leur premier programme (`lit-developper` reste « quatrieme »).
- Les **tirages** d'une étape (p2, p5 à p7) sont gardés par `tirerUnItem` (`avecLesTirages`, `seance.js`).
- **Les codes avancent par les « gestesNus »** des gabarits, sans changer de nom : `lit-developper` range
  maintenant DIST, et SIGNE quand k est négatif (« DIST et SIGNE : oui », la réponse de claude.ai) ;
  `lit2-factoriser-identite` range RECO en plus de son identité. Ces deux ajouts valent partout, pas
  seulement dans l'île : une réponse de 4e à « développer » fait aussi avancer DIST.
- **La forme canonique** : une écriture neuve d'un couple, `canonique(p, q)` (`olympiade/gabarits.js`),
  écrite « (x + ☐)² + ☐ » comme dans l'ancienne appli ; un moins se tape dans la case. J'ai gardé « + »
  à l'écran plutôt que le « (x − ☐)² » de l'exemple du brief : avec un « − » fixé, le signe serait donné,
  et c'est l'erreur la plus fréquente (CANO_SIGNE). La correction l'écrit bien « (x − 3)² − 4 ». Le tirage
  et les trois erreurs viennent de `BONUS_CANONIQUE`.
- `App.svelte` : l'étape ouvre la séance au lieu de `window.location.assign` ; le pion se pose sur
  l'étape (`noterLeDernier`), et quitter la séance ramène là où l'on était. La carte ne dit plus « Cette
  île se joue dans l'appli de la famille » (sans hôte, le bouton est là aussi) : la série marche hors
  ligne, comme toute séance.
- Rien n'est retiré : la porte `/?geste=` de l'ancienne appli marche toujours, `hote.adresseDeLEtape`
  reste.

**Limite connue** : les étapes dorées se lisent chez l'hôte (`hote.lecture.validees`), relu en revenant à
l'accueil. Hors ligne, une compétence maîtrisée pendant la série ne dore l'étape qu'au retour du réseau.

## C. Les devoirs se font dans le jeu

- **Le périmètre d'un devoir** s'agrandit : des niveaux de l'ancienne appli comme avant, et des
  **chapitres du jeu** (« les puissances », « la physique »…), facultatifs. Le serveur accepte `chapitres`
  (des clés connues, chacune une fois) ; avec un chapitre, les niveaux peuvent manquer. Un devoir sans
  chapitre s'écrit comme avant : les devoirs enregistrés restent valides.
- **Les compétences de chaque chapitre** sont maintenant écrites dans `commun/chapitres-du-moment.js`
  (`COMPETENCES_DES_CHAPITRES`), que le jeu lit : l'appli doit savoir compter les réponses d'un chapitre.
- **Compter** est écrit une fois, dans `commun/devoirs.js` (neuf), lu par l'appli et par le jeu. Une
  réponse de l'appli se juge par son gabarit, comme avant. Une réponse du jeu porte désormais ses
  compétences dans la ligne d'historique (`noterLesCompetences`, `commun/adaptatif.js` : seulement pour
  les réponses du jeu, celles de l'appli s'écrivent comme avant) ; elle compte si son gabarit est d'un
  chapitre du devoir, ou si une de ses compétences est admise par ses niveaux. Les réponses du jeu
  d'avant ce jour, sans leurs compétences, ne comptent pas : on ne devine pas.
- **Un devoir en retard se fait encore** (le brief). Avant, on ne comptait que les réponses faites
  jusqu'à la fin du jour d'échéance : un devoir en retard ne pouvait plus avancer, dans l'ancienne appli
  non plus. On compte maintenant toutes celles faites depuis sa création ; il reste « en retard » tant que
  le quota n'est pas atteint, puis il est « fait ». La page du parent ne distingue donc plus un devoir
  fait à temps d'un devoir fait en retard (question plus bas).
- **Ce que l'élève reçoit** (`GET /api/devoirs`) : chaque devoir avec son libellé, les compétences de
  l'appli qu'il admet, son avancement compté sur la progression du serveur et l'instant du compte. Rien de
  cela n'est écrit dans le fichier des devoirs.
- **Dans le jeu** (`lib/devoirs.js`, neuf) : les devoirs sont lus avec la lecture de l'hôte
  (`hote.devoirs`), gardés dans le carnet sous une clé que l'appli efface à chaque connexion
  (`jeu-physique:hote:devoirs:v1`). « Aujourd'hui » montre, en bas, celui dont l'échéance vient la
  première, avec sa date et ce qu'il reste ; rien les jours sans devoir ; en retard : « Il était pour le
  mardi 22 décembre : il se fait encore. » « Faire le devoir » ouvre la séance sur
  `programmeDuDevoir` : les gabarits des chapitres, et ceux qui rangent une compétence admise (avec
  leurs tirages gardés, comme pour l'île). Tous les niveaux de l'ancienne appli ont leurs gabarits dans le
  jeu depuis la partie B.
- **Hors ligne** : le devoir gardé se fait ; le compte de l'hôte s'augmente des réponses qui attendent
  dans le carnet de la séance, faites après le compte ; au retour du réseau, elles partent et l'hôte les
  compte lui-même.
- **La page du parent** garde son formulaire, avec une case par chapitre du jeu (« 2nde — le calcul
  littéral »). Elle compte, comme l'ancienne appli, les réponses du jeu. **L'ancienne appli** montre un
  devoir de chapitres seuls avec « Ce devoir se fait dans le jeu de sciences. », sans « Travailler ce
  devoir ».

## La vérification

- Essais neufs : `jeu-physique/src/seance/ile-des-parentheses.test.js` (les onze programmes ; 60
  exercices par étape, rangés, font avancer la compétence de l'étape et la dorent ; `lit1-canonique` sur
  600 tirages, attendu recalculé en développant, aucune erreur égale à la réponse ; jugée par le vrai
  Giac), `jeu-physique/src/lib/devoirs.test.js` (lire, garder, compter hors ligne, choisir, le programme
  d'un devoir), `commun/devoirs.test.js`, et dans l'appli `test/devoirs.test.js` et `test/serveur.test.js`
  (chapitres refusés ou acceptés ; l'avancement reçu par l'élève compte les réponses du jeu).
- Banc `jeu-physique/essais/tout_dans_le_jeu.py`, vrai serveur, données jetables, 390 px : les onze
  étapes s'ouvrent depuis la carte sans que l'adresse passe par `/exercices`, chaque réponse fait avancer
  le bon code sur le serveur, juste à p1 et à p11 ; un devoir posé par la page du parent ; un ancien
  devoir (sans chapitres, en retard) apparaît dans « Aujourd'hui », se fait en ligne puis hors ligne (le
  compte monte aussitôt), et remonte au retour du réseau ; l'ancienne appli montre les deux. 45/45,
  captures lues. Banc `case_vide.py` repris pour le message retardé : 16/16.
- `npm test` vert à la racine : `commun` 66, appli 846, jeu 4 822.
- Le banc d'avant `essais/jouer_parentheses.py` décrit l'île jouée chez l'hôte (la porte, « se joue dans
  l'appli de la famille ») : ses parties 2 et 3 ne valent plus. `tout_dans_le_jeu.py` le remplace pour ce
  point.

## Questions

- Un devoir fait après l'échéance devient « fait » : la page du parent ne dit plus qu'il a été fait en
  retard. Faut-il le garder (« fait, en retard ») ? — Jérôme.
- La forme canonique écrite « (x + ☐)² + ☐ » (un moins dans la case) plutôt que « (x − ☐)² » : d'accord ?
  — Jérôme et claude.ai.
- `lit-developper` range DIST (et SIGNE) partout, en 4e aussi ; `lit2-factoriser-identite` range RECO
  partout. D'accord, ou seulement dans la série de l'île ? — claude.ai.
- Hors ligne, l'étape ne se dore qu'au retour du réseau : faut-il la dorer tout de suite, d'après la
  progression de la séance ? — claude.ai.
