# La visite guidée et l'avis des nouveautés — conception

**Commencée :** 27/12/2026 au soir. **Finie :** 28/12/2026 au matin.
**Statut : CONCEPTION COMPLÈTE**, relue par un constructeur neuf le 28/12, en attente de l'accord de
Jérôme. Aucun plan, rien de construit.
**Participants :** Jérôme (demande et décisions), Claude Code (questions, relevés, propositions).

Le fichier a d'abord été écrit à mi-chemin, le 27 au soir, parce que Jérôme éteint le serveur quand il
ne travaille pas. Les cinq questions qui y restaient ouvertes sont répondues ; elles sont reprises
plus bas à leur place, avec la réponse. L'état à mi-chemin est dans l'historique Git (`e36512b`).

**La relecture du 28/12 a corrigé deux relevés faux** (où vivent les notions ; le vocabulaire des
adresses) et fait trancher dix points, dont deux par Jérôme. Les corrections sont intégrées à leur
place ; les décisions prises par Claude Code sont marquées « (appel de Claude Code) ».

## Ce dont ce chantier dépend

**La branche `familles` doit être fusionnée et en ligne avant que ce chantier commence.** Deux pièces
en dépendent, pas une :
- le **dernier arrêt** du tour du propriétaire mène à la page du parent, que le compte `test`, élève,
  ne reçoit pas (`prive/` est hors du dossier servi) ;
- la **porte de la visite au choix** s'ouvre pour un élève de la famille `demo` (décision 12).

L'ordre tenu depuis le 27/12 ne change donc pas : fusionner `familles`, mettre en ligne, créer le
compte parent `demo` (`compte.js creer demo parent`, Jérôme seul au clavier), ranger les familles —
et seulement ensuite ce chantier. C'est aussi l'ordre qui ferme la fuite `rodolphe`.

## Le besoin, dans les mots de Jérôme

« Améliorer mes conditions de suivi des évolutions de l'appli. » À l'ouverture de sa page parent, un
avis lui relate les modifications de l'appli ; une **visite de type « tour du propriétaire »** lui est
**proposée** pour aller les voir, et n'est **faite qu'à sa demande**.

**Le pourquoi, de sa main :** « la différence entre lire une PR et voir les différences en live dans
le site ». Il fusionne lui-même chaque PR : il sait ce qui est arrivé, mais il ne l'a pas *vu*. Ce
qu'il veut voir : « les nouvelles îles, cartes, notions, etc. » et « les nouvelles fonctionnalités ».

**Une seconde raison, qui pèse autant :** « ce mode visite va me servir pour des démonstrations au
besoin, donc pas du tout accessoire ». Il montre l'appli **à des collègues et à des parents**, avec le
compte `test`.

Ces deux raisons tirent dans des directions différentes — l'une veut un écart entre deux versions,
l'autre un discours tenu d'avance — et c'est ce qui a décidé la forme : **un seul moteur, deux portes
d'entrée.**

## Les buts

- Jérôme voit **en vrai, dans le site**, ce qu'une tranche a changé, sans relire une PR.
- Il peut, sans préparation, **montrer l'appli à quelqu'un** et laisser la visite poser les écrans
  pendant qu'il parle.
- Ce qu'il n'a pas encore vu **l'attend** : rien ne s'efface tout seul.

## Ce que ça ne fait pas (non-buts)

- **Pas de notification**, pas de courriel, pas de badge : l'avis vit sur la page du parent, et il n'y
  a qu'un lecteur, Jérôme.
- **Pas de journal des modifications lisible par un élève** : aucune visite n'est proposée aux enfants ;
  le moteur, lui, fonctionne sur n'importe quel compte (c'est `test` qui sert aux démonstrations).
- **Pas de visite qui joue à la place de l'utilisateur** (cliquer, saisir, enchaîner une séance) : le
  niveau 3 a été écarté explicitement.
- **Pas de voix, pas de vidéo.**

## Les anti-buts — ce qui ferait rater le chantier même en marchant

- **Un film de plus.** Le dépôt a déjà un conférencier (`jeu-physique/src/conferencier/`) qui raconte
  un chapitre en montrant des copies de cartes. Si la visite montre des copies, elle ne sert à rien :
  Jérôme a dit « voir les différences **en live dans le site** ».
- **Une visite qui montre un enfant.** Aucun arrêt ne doit afficher la progression, les résultats ou
  le prénom d'un enfant. Jérôme montre l'appli à des parents qui ne sont pas de sa famille.
- **Une liste de 419 lignes.** Le 26/12, la PR #120 a fait entrer 419 notions d'un coup. Une visite
  qui les montre une par une n'a aucun sens.
- **Un arrêt qui casse en silence.** Un écran remanié qui laisse la visite tomber dans le vide, sans
  qu'aucun essai ne s'en aperçoive, rendrait la visite moins fiable qu'une PR — donc inutile.

## Ce que le dépôt impose (relevé les 27 et 28/12 sur `22a1e68`)

- **Deux mondes techniques, et une couture entre eux.** La page du parent est du HTML statique servi
  par `olympiade/` (`prive/parent.html` + `client/js/parent.js`, 827 lignes, sans bundler) ; le jeu
  est une appli Svelte (`jeu-physique/src`, `App.svelte` fait 607 lignes).
- **Le bandeau existe déjà** sur la page du parent : `bandeau-alerte` dans `prive/parent.html`
  (`role="alert"`, `hidden`). L'avis prendra ce modèle.
- **Le conteneur ne voit pas `journal/`.** `olympiade/Dockerfile` ne copie que `olympiade/serveur.js`,
  `client/`, `prive/`, `outils/` et `commun/`. Tout ce que la visite doit dire se range donc dans
  `commun/` ou se fabrique au build — jamais lu dans le dépôt depuis le serveur.
- **Le contenu se compare tout seul, mais il vient de deux endroits** (corrigé le 28/12 ; le relevé du
  27 était faux). Les **fichiers fabriqués** de l'océan — `jeu-physique/src/ocean/catalogue.js` (mers,
  archipels, îles et **étapes** : 89 clés), `cartes-de-notion.js`, `figures.js` — sont écrits par
  `outils/ocean/fabriquer.mjs` et ne se retouchent jamais à la main. Les **notions**, elles, sont
  **écrites à la main**, dans `jeu-physique/src/notions/{maths,physique,chimie,informatique}.js`, une
  par ligne : `["entiers", "Lire, écrire…", "nombres", "C2"]` — **835 en tout** (344 maths, 219
  physique, 151 chimie, 121 informatique), dont les 419 entrées du 26/12 sont le dernier lot. Une
  notion par ligne, sa clé en premier et jamais renommée (`CLAUDE.md`) : c'est en fait **plus facile**
  à comparer d'une révision à l'autre qu'un fichier fabriqué. Le build tourne dans le clone servi, où
  `git` et l'historique sont là.
- **Les fonctionnalités ne se déduisent d'aucun fichier** : elles demandent une ligne écrite à la main.
- **Le jeu sait déjà lire son adresse, mais une seule fois.** `App.svelte` lit `window.location.hash`
  au démarrage (`#portes`, `#brique`, `#chapitre-<clé>`, `#film`, `#reviser`, `#ocean-…`, un zoom de
  l'océan), et les fonctions qui l'interprètent sont **déjà des fonctions pures exportées**
  (`lieuDeDepart` dans `ocean/ocean.js`, `zoomDeDepart` dans `monde/zoom.js`). **Rien n'écoute
  `hashchange`** : c'est le premier manque.
- **Le vocabulaire des adresses de l'océan s'arrête à l'île** (corrigé le 28/12). `lieuDeDepart` ne
  connaît que `#ocean-cartes`, `#ocean-mer-<clé>`, `#ocean-archipel-<clé>`, `#ocean-ile-<clé>` : **ni
  une notion ni une carte n'a d'adresse**, elles se montrent dans un panneau à l'intérieur d'un écran.
  Et `#ocean-notions`, l'adresse donnée en exemple le 27/12 et dans les maquettes, **n'existe pas**.
- **Une adresse inconnue ne fait jamais d'erreur** : `lieuDeDepart` ramène en silence à l'océan
  entier. C'est le second manque, et c'est précisément l'anti-but « un arrêt qui casse en silence ».
- **La version du jeu n'est pas datée comparablement** : `dist/version.json` porte
  `{ date: "20/12", commit: "e314020" }` (`olympiade/outils/copie-du-jeu.js`) — **jour/mois, sans
  année**. Deux dates de version ne se comparent pas d'une année sur l'autre.
- **Le passage de la page du parent vers le jeu existe déjà** : le jeu garde une note dans le
  navigateur (`jeu-physique:hote:v1`, `src/lib/hote.js`), et c'est **l'appli** qui l'efface à chaque
  connexion et déconnexion (`olympiade/client/js/note-du-jeu.js`), parce qu'elle seule sait quand le
  compte change.
- **L'appli sait déjà dire si le jeu servi et le conteneur divergent** : `verifierLaCopie`
  (`outils/copie-du-jeu.js`), écrit parce que la mise en ligne se fait en deux gestes — le build du
  jeu, puis le conteneur.
- **Le jeu a déjà ses gestes de navigation** dans `App.svelte` : `voirLaCarte()`,
  `voirLesChapitres(porte)`, `ouvrir(clé)`, `quitterLeMonde()`, `choisirLAccueil(…)`.
- **Aucun composant ne montre du doigt** : ni halo, ni infobulle, ni projecteur. Le mot
  « surbrillance » n'apparaît que dans les données des figures et des cartes.
- **Les réglages du parent ne conviennent pas au repère.** `olympiade/outils/reglages-du-parent.js`
  range ses quatre clés **dans la progression d'un enfant**, avec une liste fermée et un essai
  (`test/reglages-du-parent.test.js`) qui échoue si une route du parent y met une clé hors liste. Le
  repère de Jérôme est **par compte parent**, pas par enfant.
- **`data/comptes.json`** garde les hachages de mots de passe et les secrets TOTP, et la branche
  `familles` s'apprête à y ajouter une clé. On ne le réécrit pas à chaque visite.
- **Les essais** se lancent avec le Node 24 de `nvm`, pas le v20 du shell, sinon
  `node --test "commun/*.test.js"` ne trouve rien.

## Les approches considérées

**A — le moteur appelle les fonctions de navigation du jeu.** Chaque arrêt nomme le geste à faire
(`voirLaCarte`, `voirLesChapitres("reviser")`, `ouvrir("arcade")`) ; un composant monté au-dessus de
tout dans `App.svelte` les appelle. Rien à changer dans les écrans. Mais chaque arrêt est **soudé aux
noms internes** d'`App.svelte`, qui grossit encore, et un écran remanié casse les arrêts sans qu'aucun
essai puisse le voir.

**B — un arrêt est une adresse, et le jeu apprend à suivre son adresse.** L'arrêt s'écrit
`#ocean-ile-parts`, `#chapitre-7`, `#portes` : le vocabulaire qui existe déjà et qui est testé. Le
moteur change l'adresse, le jeu s'y rend. Il faut sortir d'`App.svelte` un `allerALAdresse(hash)` et
écouter `hashchange`. **Retenue.**

**C — la visite comme film, à la manière du conférencier.** Écartée : c'est déjà construit, et ça
montre des copies — exactement ce que Jérôme a déjà et qui ne lui suffit pas.

**Pourquoi B.** En A, un arrêt décrit *un geste du code* ; en B, il décrit *un endroit de l'appli*.
C'est la même différence qu'entre lire une PR et voir le site, et c'est celle-là que Jérôme veut. En
prime, `#ocean-ile-parts` est une chaîne qu'un essai peut vérifier ; `voirLaCarte` ne l'est pas. Et le
travail qu'il faut faire pour B — suivre son adresse en cours de route — est du travail qu'on voudra
de toute façon : il rend n'importe quel écran adressable par un lien.

**Choisi par Jérôme le 28/12 :** B, avec la couture vers la page du parent traitée par un simple lien
(voir plus bas).

## Les décisions, une par une

Les six premières ont été prises le 27/12, les cinq suivantes le 28.

1. **Les deux moitiés se traitent séparément** (« les deux selon la sorte ») : le **contenu** (îles,
   cartes, notions, figures) se lit sur une **planche** ; les **fonctionnalités** se voient en
   **visite**, parce qu'elles sont peu nombreuses et se montrent dans un geste.
2. **Un moteur, deux portes** : « les nouveautés depuis ta dernière venue », proposée par l'avis ; et
   « une visite au choix », lancée quand il veut, pour une démonstration.
3. **Une visite se rejoue** : elle ne se consomme pas, elle ne s'efface pas une fois vue.
4. **Une visite ne montre rien d'un enfant.**
5. **La visite vit dans le jeu, pas sur la page du parent.** Connecté en `test`, on est dans le jeu :
   c'est là que les arrêts se jouent, et pour n'importe quel compte. L'avis, lui, reste sur la page du
   parent de Jérôme.
6. **La page du parent fait partie de ce qu'il montre** (suivi, devoirs, chapitres du moment) — et un
   élève ne la voit pas. D'où, décidé le même soir : **une famille `demo`, avec un compte parent
   `demo` et `test` pour unique enfant** (voir `journal/2026-12-27-familles.md` § 5). Cette décision
   appartient au chantier `familles` ; elle est rappelée ici parce que c'est elle qui rend le dernier
   arrêt du tour du propriétaire montrable.
7. **(Question 1, répondue le 28/12) Plusieurs visites courtes au choix, pas un tour unique** — trois
   ou quatre arrêts chacune, à choisir selon qui est en face. Mais **on n'en écrit qu'une pour
   commencer**, « le tour du propriétaire ». Le menu existe dès le premier jour avec une seule entrée
   dedans ; l'usage dira lesquelles manquent.
8. **(Question 5) Un arrêt pose le décor, il ne montre pas du doigt.** Il amène le jeu sur un vrai
   écran, et un **bandeau en bas, pleine largeur** dit quoi regarder. Chaque arrêt porte un champ
   `cible` **laissé vide** : le jour où il faut un halo, il s'ajoute pour cet arrêt-là sans rien
   reprendre ailleurs. Le niveau « la visite joue toute seule » est écarté.
9. **(Question 3) « Depuis ta dernière venue » veut dire : depuis la dernière version que tu as vue**,
   et le repère **n'avance que quand Jérôme clique « vu »**. Arrêter une visite en cours ne le bouge
   pas. Il se garde dans **`data/parents/<identifiant>.json`**, écrit par les seules routes du parent.

   **Sa forme a changé le 28/12 (appel de Claude Code), parce qu'une date ne tient pas.** Le 27, il
   devait être une date. La relecture a montré deux trous : une branche poussée le 27 et fusionnée le
   2 janvier, alors qu'une mise en ligne a eu lieu le 28, naîtrait **déjà vue** et ne s'afficherait
   jamais — or la décision 11 dit que personne ne repassera derrière ; et la date de `version.json`
   n'a pas d'année. Donc, pour le même comportement visible :
   - **les fonctionnalités** : le repère garde la **liste des clés déjà vues**. Chaque entrée de
     `nouveautes.js` porte une clé stable. Une entrée fusionnée tard n'a jamais été marquée vue : elle
     s'affiche, quelle que soit sa date. Rien ne se compare.
   - **le contenu** : le repère garde le **commit** de la version marquée vue. L'index d'apparition
     (plus bas) porte la suite ordonnée des versions, et « après ce commit » se lit dans cette suite.
   Les dates restent affichées à l'écran (« depuis la version du 20/12 ») mais **ne servent jamais à
   comparer**.
10. **(Question 4) La planche du contenu** donne **les nombres pour tout**, puis **la liste entière en
    dessous de 6 éléments et un échantillon de 3 au-delà**, chaque nom cliquable. L'échantillon est
    **tiré au hasard, mais figé tant que le repère ne bouge pas** — sinon la planche change sous ses
    yeux au milieu d'une démonstration.

    **Quatre sortes comptées** (choisi par Jérôme le 28/12) : les **îles**, les **notions**, les
    **cartes de notion**, les **figures**. Les **étapes ne sont pas comptées à part** : elles
    apparaissent dans leur île (« 2 îles neuves, dont 11 étapes »), parce qu'une étape neuve amène
    presque toujours sa carte et sa figure, et que trois nombres qui bougent ensemble disent trois fois
    la même chose.
11. **(Question 2) La ligne d'une fonctionnalité est écrite par Claude Code, dans la tranche qui la
    construit**, comme il tient déjà le journal (`CLAUDE.md` l'y oblige). Elle part dans la PR, Jérôme
    la voit en la relisant. Oubliée, elle est oubliée pour toujours : personne ne repassera derrière.

12. **(Relecture) La porte « une visite au choix » s'ouvre pour un élève de la famille `demo`**
    (choisi par Jérôme le 28/12). Le compte `test` est un élève, du même rôle que Côme, Saul et Lélio :
    une garde posée sur le rôle montrerait la porte aux enfants, ce qu'un non-but interdit. La règle se
    lit donc **dans les données** (la famille), et non sur un nom de compte écrit en dur — aucune garde
    de ce dépôt ne l'est. D'où la dépendance à `familles`, inscrite en tête.
13. **(Relecture, appel de Claude Code) La première ouverture ne montre rien.** Sans repère, le
    serveur le pose à la version servie. Autrement la première planche annoncerait 835 notions et
    toutes les îles — l'anti-but de la liste interminable. Jérôme verra donc son premier avis à la
    mise en ligne suivante.

## Le dessin

### Les arrêts et les visites

Un **arrêt** est un objet de trois champs :

```js
{ adresse: "#ocean-ile-parts", phrase: "Une île neuve : les parts du gâteau, onze étapes.", cible: null }
```

`adresse` est une adresse du jeu, du vocabulaire qui existe déjà — `#ocean-ile-<clé>`,
`#ocean-archipel-<clé>`, `#ocean-mer-<clé>`, `#ocean-cartes`, `#portes`, `#chapitre-<clé>`,
`#reviser`, un zoom du monde. `phrase` est ce que lit le bandeau.
`cible` reste `null` partout dans cette version : c'est la place réservée au halo du niveau 2.

Une **visite** est une clé, un titre et une liste d'arrêts. Les visites écrites à la main vivent dans
`commun/visites.js` ; une seule y est écrite pour commencer, `tour` — « Le tour du propriétaire » —
dont le dernier arrêt est la page du parent (voir la couture).

### Le moteur, et comment le jeu se laisse conduire

Le travail à faire dans le jeu, dans l'ordre :

1. **Sortir d'`App.svelte` une fonction `allerALAdresse(hash)`** qui fait ce que le démarrage fait
   déjà : lire l'adresse et poser `vue`, `ecran`, `lieuDeLOcean`, `zoomDuMonde`, `chapitreOuvert`,
   `porte`. Les fonctions d'interprétation (`lieuDeDepart`, `zoomDeDepart`) sont déjà pures et
   exportées : il s'agit de les appeler ailleurs qu'à l'initialisation d'un `$state`.
2. **Écouter `hashchange`** et appeler `allerALAdresse`. Le démarrage devient un cas particulier :
   « aller à l'adresse qu'on a en arrivant ».
3. **Un reconnaisseur, `estUneAdresseDeVisite(hash)`** (appel de Claude Code, demandé par la
   relecture). Aujourd'hui une adresse inconnue retombe en silence sur l'océan : un arrêt cassé par un
   remaniement ne se verrait jamais. Le reconnaisseur dit oui ou non, `allerALAdresse` refuse ce qu'il
   refuse, et **c'est lui que l'essai des arrêts interroge** — sans lui, cet essai ne vérifie rien.
   **Sa portée est volontairement étroite** : les adresses de **navigation** (océan jusqu'à l'île, les
   portes, les chapitres, le monde et son zoom). Les épisodes, les séances, les étapes du moule et
   `?geste=` **restent dehors** : le démarrage y pose des champs qui ne sont pas tous des `$state`
   (`etapeDeDepart`, `classeDeDeveloppement`, `enApercu`), et `vue` y vaut souvent `"auto"`, qui se
   déduit de l'hôte et non de l'adresse. Un arrêt ne peut donc pas viser une séance — et n'en a pas
   besoin : il pose le décor, Jérôme fait le reste à la main devant son visiteur.
4. **`Visite.svelte`**, le bandeau, monté au-dessus de tout dans `App.svelte` : numéro (`3 / 8`),
   phrase, « Arrêter », « Suivant ▸ ». Au clavier, comme le conférencier : `←` et `→` changent
   d'arrêt, `Échap` arrête. Passer à l'arrêt suivant, c'est poser son adresse et avancer le numéro. Les flèches se taisent quand
le curseur est dans une case de saisie : la visite conduit le vrai écran, où Jérôme peut taper.

Le bandeau emprunte sa forme au conférencier (`conferencier/Conferencier.svelte`) mais pas son
principe : le conférencier se pose **par-dessus** le jeu et montre des copies, la visite **conduit** le
jeu et montre le vrai écran. Le fil du conférencier (un trait par plan) n'est pas repris : il répète ce
que « 3 / 8 » dit déjà et il écraserait l'en-tête du jeu, qui fait partie de ce que Jérôme montre.

### La porte « nouveautés »

Cette visite n'est écrite nulle part : elle est **fabriquée** en filtrant `commun/nouveautes.js` sur
les entrées que le repère n'a pas encore marquées vues. Si le filtre ne donne rien, la porte
n'apparaît pas.

```js
// commun/nouveautes.js
export const NOUVEAUTES = [
  { cle: "tri-des-figures", date: "2026-12-27", phrase: "Les figures de l'océan se trient.", adresse: "#ocean-cartes", cible: null },
  …
];
```

Une entrée par fonctionnalité, pas par tranche : une tranche qui en apporte deux écrit deux lignes.
La `cle` est stable et ne se renomme jamais — c'est elle que le repère garde comme vue. La `date` est
affichée, jamais comparée. Un essai vérifie que chaque `adresse` passe le reconnaisseur : c'est
l'essai que l'approche A ne permettait pas.

**Un plafond de quatre arrêts** (appel de Claude Code) : les visites écrites à la main en comptent
« trois ou quatre », et après trois semaines sans mise en ligne la visite fabriquée en compterait
quinze. Au-delà de quatre, elle prend les quatre plus récentes et le bandeau du dernier arrêt dit
combien restent — elles ne sont pas marquées vues, donc elles reviendront.

### L'avis, sur la page du parent

Au modèle du `bandeau-alerte` qui existe déjà dans `prive/parent.html`. Il ne s'affiche que pour un
compte parent, et seulement s'il y a quelque chose à dire. Il contient :

- une phrase : « Depuis la version du 20/12 » ;
- **la planche du contenu** (voir plus bas) ;
- **un bouton qui lance la visite des nouveautés** (il emmène dans le jeu, à son premier arrêt) ;
- **un bouton « vu »**, le seul qui avance le repère.

**L'avis se tait quand le jeu servi et le conteneur divergent** (appel de Claude Code, demandé par la
relecture). La mise en ligne se fait en deux gestes — le build du jeu, puis le conteneur — et
`verifierLaCopie` existe justement parce qu'ils peuvent diverger. Un conteneur reconstruit sans le jeu
annoncerait des fonctionnalités que le jeu servi n'a pas, et des arrêts mèneraient à des écrans
absents. Mieux vaut un avis muet qu'un avis qui ment.

### La planche du contenu

Quatre sortes : les îles, les notions, les cartes de notion, les figures. Les nombres d'abord ; puis,
par sorte, la liste entière en dessous de 6 et un échantillon de 3 au-delà, avec « + 416 autres ».
L'échantillon est tiré au hasard **à partir du repère comme graine** : tant que le repère ne bouge pas,
le tirage ne bouge pas, et la planche est la même d'une ouverture à l'autre.

**Chaque nom est un lien vers l'île qui porte la chose** (appel de Claude Code, demandé par la
relecture) — pas vers la chose elle-même. Le vocabulaire des adresses s'arrête à l'île : une notion et
une carte se montrent dans un panneau, à l'intérieur d'un écran. Inventer une adresse par notion, avec
l'ouverture automatique du bon panneau, serait une tranche entière côté jeu ; le jour où ça manque, ça
s'ajoutera sans rien reprendre ailleurs — la planche est déjà un fichier de liens. Une notion qui
n'est portée par aucune île (il y en a : 835 notions pour 89 étapes) est **nommée sans être
cliquable**.

### D'où viennent les nouveautés du contenu

Le build écrit, dans le `dist` servi, un **index d'apparition** : la **suite ordonnée des versions**
(commit et date, de la plus ancienne à la plus récente) et, par clé, la version où la clé est apparue.
La planche devient un filtre : les clés apparues après le commit que garde le repère. Si ce commit
n'est pas dans la suite (un clone écourté, un index refait), on retombe sur « depuis la version
précédente ».

Il lit **quatre sources, pas trois** (corrigé le 28/12) : `ocean/catalogue.js` pour les îles et leurs
étapes, `ocean/cartes-de-notion.js`, `ocean/figures.js` — trois fichiers fabriqués — et les **quatre
fichiers de notions écrits à la main**, `notions/{maths,physique,chimie,informatique}.js`, où chaque
ligne commence par la clé de sa notion.

C'est **la pièce la plus risquée du chantier**, parce qu'elle relit ces fichiers à plusieurs
révisions de l'historique. Elle l'est un peu moins qu'on ne croyait le 27 : une notion par ligne, clé
en premier, jamais renommée, se relève à la ligne — il n'est pas besoin d'importer le fichier d'une
révision ancienne, dont la forme a pu changer. Si elle résiste quand même, **le repli est écrit
d'avance** : se contenter de l'écart entre la version servie et la précédente, et la planche dit alors
« depuis la version précédente » au lieu de « depuis ta dernière venue ». La moitié
« fonctionnalités » garde son repère exact dans tous les cas, puisqu'elle ne dépend que de
`nouveautes.js`. Qu'on prenne l'index ou le repli, **rien d'autre dans le dessin ne change** : la
planche lit un fichier et le filtre.

### Le repère

`data/parents/<identifiant>.json`, écrit par les seules routes du parent, sur le modèle de la règle du
25/12 (« le serveur est maître »). Deux champs, et rien d'autre :

```json
{ "vuJusquAuCommit": "e314020", "nouveautesVues": ["tri-des-figures", "cartes-de-notion"] }
```

Une route le lit, une route l'avance — et elle ne l'avance que sur le bouton « vu ». Le dossier
`data/parents/` est à créer et à faire entrer dans `outils/sauvegarde.sh`, comme les autres dossiers
de `data/`.

### Les deux coutures

Il y en a deux, et elles se traversent dans des sens opposés.

### De la page du parent vers le jeu : la note

Le bouton de l'avis emmène dans le jeu, au premier arrêt de la visite des nouveautés. Mais cette
visite est **fabriquée** à partir du repère, et **le jeu ne connaît pas le repère** : il importe
`commun/` au build, il n'appelle aucune route du parent, et il ne le pourra jamais pour un compte
élève comme `test`.

**Le chemin est celui qui existe déjà** (appel de Claude Code) : la page du parent **dépose une note
dans le navigateur**, le jeu la lit et l'efface en la prenant. C'est exactement le mécanisme de
`jeu-physique:hote:v1` (`src/lib/hote.js`, effacée par `client/js/note-du-jeu.js` à chaque connexion
et déconnexion). La note de visite suit les mêmes règles : une clé à elle, effacée aux mêmes moments,
et **elle ne contient que des clés de nouveautés** — aucune donnée d'enfant, rien du repère lui-même.
Un lien de visite ouvert sans note (un signet, un rechargement, la copie hors ligne) **ne lance
simplement aucune visite** : il ouvre le jeu.

### Du jeu vers la page du parent : un lien, et rien de plus

Le dernier arrêt du tour du propriétaire est la page du parent, qui n'est pas dans le jeu. Le bandeau
ne la suit pas : **l'arrêt l'annonce et y conduit par un lien**, la visite s'arrête là. Réécrire le
bandeau une seconde fois en JavaScript ordinaire pour qu'il continue sur la page du parent est
faisable — une soixantaine de lignes — mais c'est hors de cette version, tant qu'on n'a pas vu si ça
manque.

**Et si le compte courant ne reçoit pas la page du parent** (appel de Claude Code), l'arrêt ne mène
pas dans le vide : il le dit et la visite s'arrête proprement. Ce cas ne devrait pas arriver une fois
`familles` en ligne — le tour se joue en `demo` — mais un lien se partage, et un élève ne doit jamais
voir une porte fermée sans explication.

## Ce qui est laissé au constructeur

- Le découpage en tranches et l'ordre de construction (c'est le plan, pas la conception).
- Les mots exacts des phrases des arrêts du tour du propriétaire : à écrire, puis à soumettre à Jérôme,
  qui est celui qui parlera par-dessus.
- La forme exacte de l'index d'apparition (un `.json` dans le `dist`, son nom, son schéma) et le script
  de build qui le fabrique.
- Le détail du dessin du bandeau : hauteurs, marges, comportement sur un écran étroit. Un principe
  tient : il ne doit jamais recouvrir ce que l'arrêt fait regarder.
- Le nom des routes du parent, et la clé de la note de visite dans le navigateur.
- Le découpage de `allerALAdresse` dans `App.svelte` (607 lignes) : ce qui sort du fichier, ce qui y
  reste.

## Les essais qu'on attend

- Chaque `adresse` de `commun/nouveautes.js` et de `commun/visites.js` passe `estUneAdresseDeVisite`.
- `estUneAdresseDeVisite` **refuse** ce qu'il doit refuser : `#ocean-notions`, une île qui n'existe
  pas, un chapitre inconnu. (Sans cet essai-là, le précédent passe toujours.)
- `allerALAdresse` pose le même état que le démarrage pour une même adresse, sur les adresses de
  navigation — c'est ce qui empêche la visite de dériver du jeu.
- Une entrée de `nouveautes.js` jamais marquée vue s'affiche, **quelle que soit sa date**, même
  antérieure à la version servie (le cas de la branche fusionnée tard).
- Le bouton « vu » marque vues **les entrées affichées**, et elles seules.
- L'échantillon de la planche ne bouge pas tant que le repère ne bouge pas.
- Le repère n'avance que par la route du bouton « vu » — ni au dépôt d'une progression, ni à
  l'ouverture de la page, ni à la fin d'une visite.
- Sans repère (première ouverture), l'avis est muet.
- L'avis est muet quand `verifierLaCopie` signale une divergence.
- La porte de la visite au choix ne s'ouvre pas pour un élève d'une autre famille que `demo`.
- Aucune visite, aucune note de visite, n'expose une donnée d'enfant.
