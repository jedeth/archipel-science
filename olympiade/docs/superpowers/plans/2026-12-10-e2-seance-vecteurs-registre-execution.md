# Tranche E2 — « Ma séance » — registre d'exécution

> Exécution du 10/12/2026, d'après la conception
> `docs/superpowers/specs/2026-12-10-e2-seance-vecteurs-design.md` (validée le jour même, ses
> cinq points compris) et le plan `2026-12-10-e2-seance-vecteurs-plan.md`.
> Branche `e2-seance-vecteurs` (depuis `main` `4ba13b1`), dossier de travail `/home/molina/archipel-e2`.
> TDD, mutants, banc dans le navigateur avec le vrai serveur, puis relecture neuve.
> **Après la relecture, le code de l'appli change** (décision de Jérôme : réunir les réponses) :
> son conteneur est à reconstruire à la mise en ligne. Aucune donnée d'enfant touchée.
> **Rien en ligne** : la fusion, le build dans le clone servi et la reconstruction du conteneur
> attendent l'accord de Jérôme.

## Les chiffres

| | Au départ (`main`) | Après le code | Après la relecture |
|---|---|---|---|
| Essais de `commun/` | 42 | 42 | 42 |
| Essais de l'appli | 707 | 712 (5 dans `test/progression-du-jeu.test.js`) | 727 (10 pour `reunirReponses`, 4 scénarios de la relecture, 1 au serveur) |
| Essais du jeu | 3 186 | 3 237 (8 pour la correction, 18 pour la séance, 25 chez l'hôte) | 3 252 (3 pour la saisie, 2 pour Giac, 7 chez l'hôte, 1 pour la classe, 2 au dépôt) |
| `jeu-physique/src/seance/` | — | `seance.js` 186 lignes, `chez-l-hote.js` 388, `Seance.svelte` 259 | 202, 479, 264 |

## Ce qui a été fait

- **Tâche 1, le moule de l'Olympiade** (`jeu-physique/src/olympiade/gabarits.js`) : `fabriquerItem`
  garde les nombres tirés (`coefficients`) ; `lireUnEcart` lit l'écart rendu par Giac, ou `null`
  s'il n'a pas rendu un nombre (un texte vide n'est plus un écart nul) ; `jugerUneSaisie`, la
  correction sortie de `Olympiade.svelte`, rend `juste`, `faux` (avec l'erreur nommée),
  `illisible` ou `panne`. L'Olympiade compte toujours une réponse illisible ou une panne comme
  une réponse fausse sans erreur nommée : rien ne change à son écran.
- **Tâche 2, la séance** (`seance/seance.js`) : les neuf compétences au nom du gabarit ;
  `estLisible` (version 2, et rien d'abîmé là où la séance écrit) ; `tirerUnItem` (espacement,
  poids et rappel espacé du cœur commun, puis `itemNeuf` : trente essais pour des nombres neufs) ;
  `ranger` (mode `trous`, `CALCUL` pour une erreur inconnue, rien pour illisible ou panne, série
  posée à 0 si elle manque) ; `gesteARetravailler`.
- **Tâche 3, chez l'hôte** (`seance/chez-l-hote.js`) : dix états ; la progression lue, puis
  renvoyée entière avec `X-Progression-Compte` et `X-Progression-Base` ; sur un 409, la version du
  serveur devient la base et les réponses en attente y sont rangées de nouveau (trois essais) ;
  les réponses en attente gardées dans le carnet au nom du compte ; une réponse déjà rangée chez
  l'hôte (accusé perdu) reconnue à sa date et son gabarit ; un envoi en vol à la fois.
- **Tâche 4, l'écran et la porte** : `Seance.svelte`, la porte « Ma séance » en premier
  (`Portes.svelte`), l'écran `seance` parmi les outils d'`App.svelte` (`#seance` l'ouvre),
  l'en-tête de `lib/hote.js`.
- **Tâche 5, l'appli lit ce que le jeu écrit** (`olympiade/test/progression-du-jeu.test.js`).
- **Tâche 6, le banc** (ci-dessous) ; deux défauts d'affichage corrigés (`a9eaf90`).

Commits : `8eb040d` (conception), `e34a372` (tâche 1), `51848d7` (tâches 2 et 3), `9676d26`
(tâche 4), `798743a` (tâche 5), `a9eaf90` (correctif d'affichage) ; après la relecture,
`bb2cb2f` (l'appli réunit les réponses), `e9f33cf` (la saisie et Giac), `fa7d354` (la séance chez
l'hôte), `c112ff4` (pas de séance avant la 2nde), puis ce registre et la documentation.

## Écarts au plan et à la conception

- **Pas de cas « sans hôte » chez l'appli** : le serveur renvoie toujours `/jeu-physique/` vers
  `/jeu-physique/?retour=/exercices`. « Sans hôte » ne se produit que dans l'APK, ou pour le jeu
  servi ailleurs ; le banc l'a joué ainsi (un second serveur de fichiers).
- **`nomApp` absent** d'une progression neuve écrite par le jeu : l'appli le lit toujours avec
  `??` ou comme « vide » ; elle demande son nom, comme à un compte neuf (vu par le banc).
- **Un état de plus que la conception n'en nommait** : `injoignable` (l'hôte ne dit pas qui est
  connecté). La séance se joue, et le bandeau le dit. Après la relecture, on redemande à l'hôte
  à chaque réponse, et ce qui a été joué part dès qu'il répond.
- **« Personne de connecté »** a sa propre phrase (et « Se reconnecter »), distincte de celle de
  la session expirée, qui dit que les réponses sont gardées.

## Les mutants

Quinze fautes glissées à la main dans `seance.js` et `chez-l-hote.js`, une à une. Treize ont été
attrapées du premier coup par l'essai qui les visait. Deux ont survécu, et chacune a montré un
cas que les essais ne couvraient pas ; un essai a été ajouté pour chacun, et les deux mutants
sont désormais attrapés :
- la garde contre le doublon dans `appliquer` : une réponse rangée chez l'hôte dont l'accusé s'est
  perdu, retrouvée dans le carnet par la séance SUIVANTE ;
- la liste des réponses parties (`parties`) : une réponse donnée pendant que l'envoi de la
  précédente vole (l'ancien essai rangeait les deux avant le premier envoi).

## Le banc dans le navigateur (hors du dépôt)

Script de la séance, jamais commité. Le vrai serveur de la branche (`creerApplication`, données
jetables, port 3456) devant le jeu assemblé **dans le dossier de travail** ; Playwright, 390 px.
Le hasard de la page est fixé (`Math.random` constant), et la même séance est rejouée en Node
avec les vrais modules du jeu : le banc connaît la réponse attendue et l'erreur connue.

| Scénario | Résultat |
|---|---|
| A. Côme, sans progression, par la porte : une juste, une erreur nommée, une illisible puis juste, une erreur inconnue, six justes | les dix exercices sont ceux prévus ; le fichier : version 2, cinq champs, l'historique attendu (`SIGNE`, `CALCUL`), série 6, mode `trous` ; dix écritures, toutes 200 |
| « Encore une séance » | un nouvel exercice, « 1 / 10 » |
| B. L'appli ouverte sur ce fichier | elle demande son nom, affiche « 6 d'affilée », complète les champs ; les dix réponses de vecteurs restent |
| C. La page du parent | s'ouvre sans erreur ; « 0 compétence maîtrisée sur 20 » (les vecteurs n'y comptent pas, E4) |
| D. L'appli écrit entre deux réponses du jeu | le jeu reçoit un 409, puis 200 ; les trois dernières lignes : `vec-somme`, `N1_DIST_DEV`, `vec-coordonnees` : rien de perdu |
| E. Un parent ouvre la séance | le bandeau le dit ; aucun fichier pour le parent, celui de Côme inchangé |
| F. Le jeu servi seul (port 3457) | le bandeau « Hors de l'appli… » ; aucun appel à `/api/`, le fichier de Côme inchangé |
| G. Écran large, thème sombre demandé | « Ma séance » sur toute la rangée ; le jeu reste clair (il n'a pas de thème sombre) |
| **D2** (après la relecture). L'onglet de l'appli resté ouvert répond après une réponse de la séance | l'appli reçoit un 409, reprend, renvoie (200) : 14 lignes avant, 15 après ; la réponse de la séance est gardée, celle de l'appli (`N1_SIGNE_DEV`) est arrivée ; le message « Ta progression a avancé… » |
| **H** (après la relecture). Saul, classe 4e, ouvre le jeu | trois portes : Explorer, S'entraîner, Réviser ; pas de « Ma séance ». Côme la voit toujours |

Seules lignes d'erreur relevées : celles que le navigateur écrit d'office pour les réponses 409
des scénarios D et D2, attendues. Le banc a été rejoué en entier après les correctifs de la
relecture : tous les scénarios donnent le même résultat qu'avant, D2 et H compris. Captures lues une à une : la porte, l'exercice, « Juste. », l'erreur
nommée, l'erreur inconnue, la réponse illisible, le bilan, l'appli, la page du parent, les deux
bandeaux, l'écran large ; après la relecture, la porte de Saul et le conflit dans l'appli. Deux
défauts trouvés et corrigés : le titre coupé à 390 px (« Ma séance
· Le… » devient « Ma séance ») et « 1 / 1 » cassé sur deux lignes au bilan.

## La relecture

Un relecteur neuf (le modèle le plus capable), sur toute la branche, avec trois scripts de
reproduction et le vrai Giac (le fichier du jeu, lu en Node). Côté jeu, rien d'Important.

**Deux Important, côté appli** (dans `stockage.js` et `interface.js`, antérieurs à E2, mais que E2
rend courants : l'appli et la séance écrivent désormais la même progression). Quand deux copies
divergeaient, la plus récente gagnait tout :
- **I1** : l'onglet de l'appli qui reçoit un conflit garde sa copie refusée dans le
  `localStorage`, plus récente que le serveur ; fermé puis rouvert, il la pousse : les réponses de
  la séance sont effacées (3 → 0). Variante : l'appli jouée hors ligne perd ses réponses si la
  séance a écrit entre-temps (4 → 0).
- **I2** : sur un 409, `stockage.js` avance sa base avant de lever l'erreur ; un appelant qui ne
  la traite pas (l'écouteur du retour du réseau) laisse l'envoi suivant écraser la séance (3 → 0).

Les trois scripts ont été rejoués ici : les trois pertes se reproduisent. Corriger touchait
l'appli, contrairement à la conception ; **Jérôme a choisi de réunir les réponses** (plutôt qu'un
correctif minimal qui laissait le cas hors ligne, ou que de ne pas toucher l'appli). Chaque
scénario est devenu un essai de `test/progression-du-jeu.test.js`, vu en échec, puis corrigé
(`bb2cb2f`) :
- `reunirReponses` (`adaptatif.js`) : chaque copie reçoit les réponses de l'autre (fenêtres,
  historique, série recalculée), reconnues à leur date ;
- `stockage.js` : la réunion au chargement, sur un conflit (la reprise reçoit les réponses de la
  page et remplace la copie locale), et avant chaque envoi (avec la dernière version du serveur
  vue : une page qui n'a pas repris ne peut plus rien effacer) ;
- `serveur.js` : la réinitialisation laisse une marque datée, `effacements`, pour qu'une vieille
  copie ne ramène pas ce que le parent a effacé (un quatrième essai le vérifie) ;
- `interface.js` : sur un conflit, la reprise est toujours renvoyée ; elle porte la réponse que
  la page venait de donner (« au pire une réponse est perdue » ne vaut plus).
Après le correctif, les trois scripts du relecteur gardent tout (3, 3, 4).

**Les mineurs du relecteur, et ce qui en a été fait :**
1. `modifieLe` pouvait reculer (horloge du téléphone en retard sur le serveur) : **corrigé**, la
   date envoyée suit toujours celle de la version lue.
2. Hôte injoignable à l'ouverture : la séance ne se rattrapait jamais, et « Encore une séance » ne
   redemandait pas : **corrigé**, on redemande à chaque réponse et à « Encore une séance » (qui
   attend la réponse avant de tirer) ; les réponses jouées entre-temps partent au compte nommé.
   Celles jouées sans personne de connecté, ou par un parent, ne vont jamais à un enfant.
3. Après un 403 « autre-compte », les réponses suivantes restent au nom du premier enfant :
   **gardé** (une page, un compte, comme l'appli) ; « Encore une séance » redemande désormais qui
   joue, et la séance devient celle du nouvel enfant.
4. Le message d'attente parlait de réseau pour un conflit ou une panne de l'appli : **corrigé**.
   Les messages de session expirée et d'autre compte disent quand les réponses partent vraiment
   (quand « Ma séance » se rouvre).
5. Deux séances ouvertes sur le même appareil s'effaçaient l'une l'autre leurs réponses du
   carnet : **corrigé** (ce qui n'est pas encore chez l'hôte reste dans le carnet).
6. « Réessaie dans un moment » ne pouvait réussir (Giac gardait son chargement raté) :
   **corrigé** dans `lib/giac.js`, qui sert tout le jeu.
7. Le vrai Giac lit trop : « (1 » vaut 1, « 1)+(2 » vaut 3, e et pi, et une affectation « x:=3 »
   reste pour toutes les questions suivantes : **corrigé**, une case qui n'est pas l'écriture d'un
   nombre (chiffres, opérations, racines, parenthèses bien fermées) est illisible sans rien
   demander à Giac. Vaut aussi pour l'Olympiade. Un essai vérifie que la bonne réponse passe
   toujours (tous les gabarits tapés, cent graines). ÷ est lu comme /.
8. Saul (4e) et Lélio voyaient « Ma séance » : **décision de Jérôme, masquée avant la 2nde**.
9. Un essai et une conception en disaient trop (l'en-tête de l'essai de l'appli citait un banc
   hors du dépôt ; la conception, « 4,24 » lu par Giac comme une bonne réponse) : **corrigés**.

## La mise en ligne

Le 10/12, après la fusion par Jérôme (PR #50, `38d73cd`, « j'ai mergé de mon côté, mets en
ligne ») : le clone servi avancé, les essais rejoués sur `main` (42, 727, 104 fichiers du jeu) ;
l'image en ligne gardée sous `algebre-algebre:avant-e2`, le conteneur de l'appli reconstruit
(« healthy », son `stockage.js` identique au dépôt) ; le build du jeu dans le clone servi (le
`dist/index.html` vu par le conteneur identique à celui du clone). L'adresse publique répond, le
jeu et `commun/` restent derrière la connexion, aucune erreur au journal du conteneur. Aucune
séance jouée en ligne : on n'essaie pas avec les comptes des enfants.

## Points mineurs consignés

Assumés, rien qui gêne un enfant :
- **Les horloges** : une marque d'effacement est datée par le serveur, une réponse par
  l'appareil. Une réponse donnée juste après une réinitialisation, sur un appareil en retard,
  peut être écartée ; une donnée juste avant, sur un appareil en avance, peut rester.
- **La porte de Saul** apparaît un instant à l'accueil, le temps que l'appli dise sa classe (le
  choix inverse ferait sauter l'accueil de Côme à chaque ouverture).
- **Le message de l'appli sur un conflit** dit « sur un autre appareil » même quand c'est un autre
  onglet (la séance) : texte d'avant E2, inexact, sans conséquence.
- **Hôte injoignable** : les réponses attendent en mémoire seulement (on ne sait pas encore pour
  quel compte) ; fermer la page avant que l'appli réponde les perd. Le bandeau le dit.
- **Les réponses gardées** d'une séance fermée (session expirée, autre compte) ne partent qu'à la
  prochaine ouverture de « Ma séance » sous ce compte, sur cet appareil.
- **Une page de l'appli qui n'a pas repris** la version du serveur après un conflit garde la règle
  d'avant pour ce qui n'est pas une réponse (sessions, défis, physique) : seule la séance écrit en
  parallèle, et elle n'écrit que des réponses.
- **Deux séances ouvertes** : chacune n'envoie que ses propres réponses ; celles de l'autre
  attendent l'autre, ou la prochaine ouverture.
- **D'avant E2**, vus par le banc : les nombres aux bords du petit repère (−8, 8) sont coupés, et
  « 1 / 1 » passe à la ligne au bilan de l'Olympiade.
