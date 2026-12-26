# L'architecture de la V3 : six étages, et ce qui passe de l'un à l'autre

*Écrit par claude.ai le 24 décembre 2026, à la demande de Jérôme : une architecture « que je puisse comprendre et bien segmenter » entre les notions, les cartes de résumé et la 3D ; un affichage qui dépend de l'appareil ; des activités en 3D où l'on tourne autour d'un établi ; une visualisation « découplée de la partie des notions » ; puis une ludification plus poussée. Relevé fait sur `main` à `6993e55`. C'est une proposition : les décisions attendues sont au § 10. Ce document complète `ARCHITECTURE.md` (le plan du dépôt tel qu'il est) et `V3-PLAN.md` (les chantiers).*

## 1. En bref

- **Six étages.** Le savoir, le contenu, les activités, les vues, les matériaux, le jeu. Chaque étage ne connaît que ceux du dessous, et ne les désigne que par une clé.
- **Une activité, plusieurs vues.** L'établi du ressort existe une fois, en logique pure. Il peut se montrer à plat, en relief, ou demain dans un autre moteur. Changer de bibliothèque 3D ne touche ni aux notions ni aux cartes.
- **L'appareil choisit la vue**, d'après ce qu'il sait faire, et un réglage permet de forcer. La vue à plat existe toujours.
- **Blender ne livre plus seulement des images** : le même script sort aussi un objet animé, qu'on fait tourner dans le navigateur.
- **Le moteur 3D : three.js d'abord.** Il est déjà dans le jeu, et le dépôt contient déjà un établi en 3D bâti comme il faut. Godot s'essaie sur un seul établi, mesures à l'appui, sans rien engager.
- **La ludification a son étage à elle** : elle écoute ce qui se passe et n'écrit jamais dans le savoir.

## 2. Ce que le dépôt fait aujourd'hui

| Sujet | Où | Constat |
|---|---|---|
| Les notions | `jeu-physique/src/notions/` | Des données pures : aucune image, aucun écran. **Déjà bien séparé.** |
| Les cartes | `jeu-physique/src/ocean/`, fabriquées depuis `outils/ocean/sources/` | Le texte et le dessin d'une carte sont écrits ensemble. Les dessins pèsent 512 Ko dans le jeu construit. |
| Les étapes | `episodes/moule/contenus/` | La fiche d'une étape contient des positions en pixels du dessin à plat (`x`, `y`, `r`, `vue: [320, 280]`). Le contenu connaît la vue. |
| Les ateliers | `ateliers/mondes/`, un fichier par monde | Dans le même fichier : le calcul (`mesures`, essayé sans écran) et le dessin (`dessiner`, sur un canevas à plat). |
| La 3D dans le jeu | `composants/Paillasse3D.svelte`, `episodes/m4/LampeEnVolume.svelte` | three.js, chargée seulement quand on l'affiche : 728 Ko. |
| Les molécules | `lib/molecule-3d.js` | Des boules et des bâtons en SVG, sans three.js. |
| L'île en 3D | `blender/iles/` | Un script Blender et un explorateur à part, hors du jeu, qui prend three.js sur Internet. Le kit du 22/12 n'est pas sur `main`. |
| Les figures | `blender/`, 15 scripts | Des images fixes et des boucles rendues image par image. |
| Le poids | `jeu-physique/dist/` | 30 Mo, dont 19 pour Giac. |

**Le bon modèle est déjà là.** La paillasse de la ligne de l'eau (20/11) est bâtie en deux moitiés :

- `lib/paillasse.js` : les atomes, les liaisons, les règles. De la logique pure, essayée sans écran.
- `Paillasse3D.svelte` : elle dessine cet état et transmet les gestes. Elle ne décide de rien. Sans 3D sur l'appareil, elle devient une liste de boutons.

L'architecture de la V3 généralise cette façon de faire à tout le jeu.

## 3. Les six étages

Du plus stable au plus changeant. Un étage peut citer ceux du dessous, jamais ceux du dessus.

| Étage | Ce qu'il contient | Il change quand… | Aujourd'hui |
|---|---|---|---|
| **1. Le savoir** | les notions, leurs prérequis, les ponts, les filières, les parcours | un programme change | `notions/`, `parcours/` |
| **2. Le contenu** | les cartes de résumé, les fiches d'étape, les exercices, l'histoire | on écrit ou on corrige un texte | `ocean/`, `episodes/moule/contenus/`, `olympiade/` |
| **3. Les activités** | ce qui se passe sur un établi : l'état, les gestes permis, les mesures, l'objectif, le jugement de Giac | on invente une manipulation | la moitié « calcul » de `ateliers/mondes/`, `lib/paillasse.js` |
| **4. Les vues** | la façon de montrer une activité : à plat, en relief, en promenade | une bibliothèque change, ou Jérôme refait un visuel | la moitié « dessin » de `ateliers/mondes/`, `Paillasse3D.svelte`, `carte/`, `monde/` |
| **5. Les matériaux** | les objets 3D, les images, les sons, fabriqués par Blender | Blender tourne | `blender/`, `public/images/` |
| **6. Le jeu** | ce qui rend l'ensemble ludique : collections, quêtes, défis, récompenses | on règle le plaisir de jouer | `album/`, `arcade/`, le dragon retiré |

À côté des étages, **le journal** (`commun/journal.js`) : la liste datée de ce que l'enfant a fait. Les activités y écrivent, le jeu et la page du parent y lisent. C'est lui qui relie les étages sans qu'ils se connaissent.

**Ce que la séparation garantit :**

- ajouter 419 notions ne touche à aucun écran (c'est le cas de la tranche du catalogue) ;
- refaire tous les visuels ne touche à aucune notion ni à aucun exercice ;
- changer de moteur 3D ne touche qu'à l'étage 4 ;
- retirer toute la ludification laisse un jeu qui marche.

## 4. Ce qui passe d'un étage à l'autre

Trois contrats, et rien d'autre.

### 4.1 Une clé, jamais un dessin

Le contenu désigne un visuel par un nom : « l'établi du ressort, réglé à 200 g ». Il ne contient ni pixels ni code de dessin. Aujourd'hui la fiche écrit `y: 256, r: 11` ; demain elle écrit `scene: "ressort"` et ses réglages.

### 4.2 Le contrat de scène : entre une activité et ses vues

Une activité dit quatre choses, sans écran :

- **son état** : ce qu'il y a sur l'établi à cet instant ;
- **ses gestes** : ce que la main peut faire (tirer, lâcher, tourner un bouton) ;
- **ses mesures** : ce que le compteur affiche, et ce que Giac juge ;
- **son objectif** : ce qu'il faut obtenir.

Une vue reçoit l'état et renvoie des gestes. Elle ne calcule aucune physique et ne décide d'aucune réussite.

```js
// l'activité (étage 3) : aucune image
export const ressort = {
  etatDeDepart: (reglages) => ({ masse: reglages.masse, allongement: 0, t: 0 }),
  gestes: { tirer: (etat, { de }) => …, lacher: (etat) => … },
  avancer: (etat, dt) => …,
  mesures: (etat) => ({ force: …, periode: … }),
};
// ses vues (étage 4) : on en ajoute sans toucher au reste
export const vues = { plat: VueAPlat, relief: VueEnRelief };
```

Les mondes d'atelier ont déjà presque cette forme : `mesures` d'un côté, `dessiner` de l'autre. Il s'agit de couper le fichier en deux, pas de le réécrire.

### 4.3 Les faits : entre les activités et le jeu

Une activité écrit au journal ce qui s'est passé : étape traversée, carte gagnée, carte révisée. Pour la ludification, on ajoutera des faits plus fins : un geste réussi, une mesure trouvée seul, un établi exploré. Le jeu lit ces faits. Il ne demande jamais rien à une activité.

### 4.4 Un essai garde les frontières

Aucun essai ne vérifie aujourd'hui qui importe quoi. On en ajoute un : le savoir n'importe rien ; le contenu n'importe ni three.js ni un composant ; une activité n'importe aucune vue. Une frontière que rien ne garde finit par céder.

## 5. L'appareil choisit la vue

Trois vues possibles pour une même activité :

| Vue | Ce qu'on voit | Pour quel appareil |
|---|---|---|
| **À plat** | le dessin d'aujourd'hui | tous, et hors ligne dans tous les cas |
| **En relief** | l'établi en 3D : on tourne autour, on manipule | téléphone récent, tablette, ordinateur |
| **En promenade** | on marche sur l'île, d'un établi à l'autre | ordinateur ; sur téléphone, l'île se survole |

**Comment le jeu décide**, dans l'ordre :

1. Le réglage de l'appareil, s'il est forcé : « Affichage : automatique, simple, 3D ».
2. Ce que l'appareil sait faire : la 3D du navigateur, la taille de l'écran, un doigt ou une souris, la mémoire.
3. Une mesure pendant la première seconde : si l'image saccade, le jeu repasse à plat sans rien demander.

Trois règles :

- **Le réglage appartient à l'appareil**, pas à l'enfant : le même garçon joue sur un ordinateur et sur un téléphone.
- **Toute activité a sa vue à plat.** Le relief est un plus, jamais une condition. C'est déjà la règle de `V3-VISION.md`.
- **Un geste se fait de la même façon partout** : un vrai bouton posé sur l'objet, comme sur la paillasse. Le doigt, la souris, le clavier et le lecteur d'écran s'en servent tous.

**Hors ligne.** La copie de l'appareil garde tout ce qui est à plat, comme aujourd'hui. Les matériaux 3D d'une île se téléchargent à part, quand on y entre en ligne, et l'appareil les garde. Sans eux, l'île se joue à plat.

## 6. Blender : des images aux objets

Aujourd'hui un script Blender sort une image, ou une boucle rendue image par image. On ne peut pas tourner autour.

La V3 demande au même script **trois sorties** :

| Sortie | Pour quoi | État |
|---|---|---|
| l'image | le recto d'une carte | fait |
| la boucle | le mode film | fait |
| **l'objet animé** (fichier `.glb`) | l'établi en relief : le navigateur rejoue l'animation et laisse tourner autour | à ajouter ; l'île du ressort sort déjà un `.glb` |

Et un **registre des matériaux** : pour chaque objet, son nom, son poids, sa version légère pour téléphone, le script qui l'a fabriqué. Les vues demandent un objet par son nom ; elles ne connaissent pas Blender.

Blender reste donc l'atelier où Jérôme travaille les visuels. `TRANCHE-FIGURES-3D.md` prévoyait déjà huit objets « à tourner » : c'est le même chemin.

## 7. Quel moteur pour la 3D : three.js, ou Godot ?

| | three.js | Godot dans le navigateur |
|---|---|---|
| Ce que c'est | une bibliothèque de dessin 3D | un moteur de jeu complet, avec son éditeur |
| Dans le dépôt | oui : la paillasse, la lampe, l'explorateur d'île | non |
| Poids | 728 Ko, chargés à la demande | le moteur est le plus gros fichier de l'export ; je n'ai pas pu le mesurer ici |
| Place dans le jeu | un composant parmi les autres | une application à part, logée dans un cadre, qui parle au jeu par messages |
| Les gestes | de vrais boutons posés sur les objets | l'interface est dessinée par le moteur : le clavier et la lecture à voix haute seraient à reconstruire dedans |
| Téléphone | prévu par la paillasse, qui se replie en liste sans 3D | marche, avec des réserves, surtout sur Safari |
| Pour faire les visuels | du code, écrit avec Claude Code, et Blender | un éditeur visuel : scènes, lumières, physique, animations |
| Physique | à ajouter si besoin (`matter-js` est déjà là pour le plan) | intégrée |

Ce que dit la documentation de Godot (versions 4.5 à 4.7, lue le 24/12) : l'export pour le navigateur demande WebGL 2 ; depuis la 4.3, il tourne sur un seul fil, ce qui l'a rendu compatible avec macOS et iOS ; Safari garde des défauts que les autres navigateurs n'ont pas ; sur mobile, une application native reste bien plus rapide ; un pont permet de dialoguer avec la page.

**Ma recommandation.** three.js pour la V3. Les raisons : il est là, léger, hors ligne ; l'établi reste un composant du jeu, avec ses boutons, son clavier et sa voix ; et tes garçons jouent aussi sur téléphone.

**Ce que Godot apporterait vraiment** : un éditeur où tu composes une scène à la main, sans passer par du code. Si c'est cela que tu cherches, la question mérite un essai, pas un débat.

**L'essai borné** : un seul établi, le pilote, refait dans Godot comme une vue de plus (`vues.godot`). Même activité, même contrat. On mesure quatre choses : le poids téléchargé, le temps avant de pouvoir jouer sur un téléphone des garçons, la marche hors ligne, et le temps que tu y passes. Si Godot gagne, on bascule établi par établi ; sinon on retire un dossier. C'est la séparation du § 3 qui rend l'essai sans risque.

## 8. La ludification : où elle se branche

Tu y tiens, et elle viendra après la 3D. L'architecture lui réserve sa place dès maintenant.

**Ce qui existe** : les cartes et les briques qu'on gagne et qu'on emboîte, l'album, la révision, la salle d'arcade, l'Olympiade. Le dragon est retiré.

**La règle de l'étage 6** : il lit le journal et tient son propre état (une collection, une quête en cours). Il n'écrit ni dans le savoir, ni dans le contenu, ni dans une activité. On peut donc le changer souvent.

**Cinq pistes**, à discuter :

1. **L'établi comme jouet.** Le premier plaisir est de manipuler : tirer, lâcher, casser, recommencer. La 3D sert d'abord à cela.
2. **Construire.** Les briques s'emboîtent déjà dans l'album. En 3D, elles pourraient bâtir quelque chose sur l'île de l'enfant : un phare, un pont, une machine.
3. **Enquêter.** Une promenade devient une quête : un phénomène à expliquer, des indices sur plusieurs établis, l'histoire des sciences comme décor.
4. **Se mesurer sans se classer.** Des défis entre frères qui ne comparent pas des notes : qui trouve une autre méthode, qui pose une énigme à l'autre.
5. **Découvrir.** Des choses cachées : un instrument ancien dans un coin de l'île, une expérience ratée célèbre.

**Une tension à trancher.** Les règles actuelles disent : pas de score, pas de verrou, pas de chrono visible. Une ludification « beaucoup plus poussée » les bouscule. Avant de dessiner quoi que ce soit, il faut savoir lesquelles tiennent (§ 10).

## 9. L'ordre de mise en place

Chaque pas se joue et se vérifie seul. Aucun ne casse ce qui marche.

| Pas | Contenu | Ce qu'on voit |
|---|---|---|
| **A0 — Les frontières** | la liste des étages dans `ARCHITECTURE.md`, l'essai qui garde les imports, le contrat de scène écrit | rien ne change à l'écran |
| **A1 — L'établi pilote** | un établi coupé en activité et vues : à plat (l'actuelle) et en relief (three.js) | un premier établi autour duquel on tourne |
| **A2 — Le choix de l'appareil** | la détection, le réglage « Affichage », le repli automatique | le relief sur l'ordinateur, le plat là où il faut |
| **A3 — Blender livre des objets** | la sortie `.glb` animée, le registre des matériaux, le téléchargement par île | des figures deviennent manipulables |
| **A4 — L'île dans le jeu** | l'explorateur entre dans le jeu, sans Internet ; marche sur ordinateur, survol sur téléphone | on se promène sur une île |
| **A5 — L'essai Godot** *(si tu le veux)* | le pilote en vue Godot, et les quatre mesures | une comparaison chiffrée |
| **Ensuite** | les autres établis, un par un ; puis la ludification | |

Si le pilote est le ressort, A1 et le pilote des promenades de `V3-PLAN.md` (V3-2) font un seul chantier. A3 et A4 remplacent « Ce qu'on voit » (V3-6).

Les établis existants ne se convertissent pas tous d'un coup : un monde d'atelier passe au nouveau contrat le jour où on lui ajoute une vue en relief. Les autres restent comme ils sont.

## 10. Les décisions

### Prise par Jérôme le 24/12

**Une notion peut avoir sa carte de résumé avant d'avoir son étape jouable.** Aujourd'hui une carte appartient à une étape ; l'étage 2 reçoit donc un objet de plus, la carte de notion, attachée à la clé de la notion. Elle permet d'ouvrir le lycée et la licence en lecture, et de construire les établis ensuite.

Ce que cela entraîne, et qui reste à régler :

- **La carte grise** (décidé le 24/12). Une carte de notion lue entre dans l'album en gris : « lue, pas encore jouée ». Elle prend ses couleurs le jour où son étape existe et se joue. Une brique a donc trois états : la silhouette (pas encore lue, c'est le talon d'aujourd'hui), la carte grise (lue), la brique en couleurs (jouée). La silhouette et la carte grise doivent se distinguer au premier coup d'œil.
- **Pas de révision avant d'avoir joué** (décidé le 24/12). Une carte grise n'entre pas dans la boîte de révision : elle attend que son étape soit jouée.
- **On commence par la seconde** (décidé le 24/12) : les 26 notions sans étape, dont 23 du programme de maths de 2026. Les cartes sont écrites (`CARTES-DE-NOTION-SECONDE-2026.md`), la tranche aussi (`TRANCHE-CARTES-DE-NOTION.md`).
- **La relecture tient.** Une carte n'est montrée aux enfants qu'après validation par Jérôme, et ses repères d'histoire après vérification (`CADRAGE.md`).
- **Le moule.** La carte de notion prend le moule de la brique jusqu'à la terminale, et la carte longue au-delà (V4).
- **Aucune clé ne change** : quand l'étape arrive, elle reprend la carte de sa notion.

C'est un chantier à part, qui ne dépend d'aucun des pas A0 à A5.

### Ce que j'attends encore

1. **Les six étages** : ce découpage te parle-t-il ? Un étage te manque-t-il ?
2. **Le moteur** : three.js d'abord, et Godot en essai borné (A5) ?
3. **Le téléphone** : l'île survolée plutôt que marchée, d'accord ?
4. **Le pilote** : le ressort, cohérent avec la promenade prévue, mais à reconstruire comme activité ; ou un monde d'atelier qui a déjà la bonne forme et gagne à la 3D, comme l'aimant ?
5. **La ludification** : parmi les cinq pistes, lesquelles t'attirent ? Et les trois règles (pas de score, pas de verrou, pas de chrono visible) : tu les gardes toutes ?

## 11. Ce que je n'ai pas vérifié

- **Le poids de Godot dans le navigateur** : je n'ai trouvé aucun chiffre sûr, seulement que le moteur est le plus gros fichier de l'export. Seul l'essai A5 le dira.
- **Les téléphones des garçons** : je ne sais pas lesquels ils ont, ni ce qu'ils affichent.
- **La paillasse en 3D sur un téléphone** : le code prévoit le cas, je ne l'ai pas vue tourner.
- **Le coût de A1** : couper un monde d'atelier en deux est simple sur le papier. Mais le ressort n'est pas un monde : ce sont des épisodes faits à la main (`episodes/ep1` à `ep7b`), plus anciens. Le prendre pour pilote, c'est le reconstruire comme activité. À regarder avant de chiffrer.
