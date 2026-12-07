# L'Olympiade : s'entraîner, dans le jeu

> 7 décembre 2026. L'étape 2 du plan de l'Olympiade de seconde (page
> https://claude.ai/artifact/Q98kaEqpkLBLDXckiTvoSp, validé par Jérôme) : les exercices de vecteurs,
> dans le jeu, corrigés par Giac. **Fait, en ligne depuis le 7 décembre 2026.** Le brief de l'exerciseur de l'appli de la
> famille (`olympiade/docs/brief-exerciseur-algebre.md`) est amendé sur deux points, décidés le
> 7 décembre : Giac devient le moteur exact, et la saisie au clavier est permise puisqu'il la lit.

## 1. Ce que le joueur voit

Dans la liste du jeu, rubrique « À l'essai », « L'Olympiade · les vecteurs » ; sur l'ordinateur,
`#olympiade`. Une série de dix exercices, un par geste du chapitre « Les vecteurs » du parcours de
seconde (dix gabarits sur douze, tirés au sort, chacun au plus une fois). Chaque exercice a son
énoncé (du texte et du LaTeX), sa figure dans un petit repère, et sa façon de répondre :

- **QCM** : quatre choix, la bonne réponse et trois fausses, dont celles que produisent les erreurs
  connues ; deux choix pour une question en oui ou non ;
- **saisie** : deux cases pour un couple (x ; y), une case pour un nombre. On tape 7/2, √2, sqrt(18),
  3√2 ou 4,24 : Giac lit tout. Entrée valide.

Après « Valider » : « Juste. », ou « Non. La réponse : … » et, quand l'erreur est connue, son nom
en une phrase (« Tu as calculé A − B. Les coordonnées de AB sont celles de l'arrivée moins celles du
départ : B − A. »). Pour la colinéarité et l'alignement, le déterminant est expliqué, juste ou faux.
À la fin, le bilan : le score, et chaque geste avec son résultat ; « Encore une série ».

## 2. Les douze gabarits de vecteurs

| Gabarit | Ce qu'on demande | Réponse | Erreurs connues |
|---|---|---|---|
| vec-coordonnees | les coordonnées de AB | couple | A − B ; x et y échangés ; A + B |
| vec-somme | u + v | couple | u − v ; le produit des coordonnées |
| vec-difference | u − v | couple | v − u ; la somme |
| vec-produit | k·u | couple | k ajouté ; une seule coordonnée multipliée ; le signe |
| vec-egaux | lequel égale AB ? (QCM) | choix | DC, l'opposé |
| vec-colineaires | u et v colinéaires ? | oui/non | le déterminant expliqué |
| vec-milieu | le milieu de [AB] | couple (des demis) | la moitié de AB ; la somme sans division |
| vec-distance | la longueur AB, exacte | nombre (√n) | la racine oubliée ; la somme des écarts |
| vec-gravite | le centre de gravité de ABC | couple (des tiers) | divisé par 2 ; le milieu de [AB] |
| vec-point | D tel que AD = u | couple | A − u ; coordonnées échangées |
| vec-alignes | A, B, C alignés ? | oui/non | le déterminant expliqué |
| vec-parallelogramme | D tel que ABCD soit un parallélogramme | couple | A + B − C (ACBD) ; B + C − A (ABDC) |

Les coordonnées tirées sont des entiers entre −6 et 6 : les réponses sont des entiers, des demis,
des tiers ou des racines, toujours exactes. Chaque gabarit porte la clé de la notion de la carte des
notions qu'il entraîne (`coordonnees-vecteur`, `colinearite`, `milieu-distance-repere`…).

## 2 bis. Les douze gabarits de fonctions (étape 3, 7 décembre 2026)

« L'Olympiade · les fonctions », ou `#olympiade-fonctions`. La figure de chaque exercice dessine la
courbe (une fonction JavaScript échantillonnée par le petit repère, sans Giac), parfois une droite
horizontale y = k en pointillés et les points à lire.

| Gabarit | Ce qu'on demande | Réponse | Erreurs connues |
|---|---|---|---|
| fct-image | f(x0) pour f(x) = ax² + bx + c | nombre | (−3)² pris pour −9 ; (ax)² au lieu de ax² |
| fct-antecedent | le nombre d'image k par une affine | nombre (fraction) | le signe de b en isolant x ; f(k) calculé à la place |
| fct-lecture-image | f(x0) lu sur la courbe | nombre | l'abscisse donnée pour l'image |
| fct-lecture-antecedents | les antécédents de k lus sur la courbe et la droite y = k | choix | l'image, le sommet, un seul des deux |
| fct-variations | sur quel intervalle la parabole est croissante | choix | le sens inversé ; un intervalle lu sur l'axe des y |
| fct-extremum | les coordonnées du sommet | couple | x et y échangés ; le signe de l'abscisse |
| fct-parite | paire, impaire, ni l'une ni l'autre (x², x³, 1/x, x² + x, |x|, x³ + x) | choix | f(−x) expliqué |
| fct-signe-affine | où f(x) ≥ 0 pour une affine | choix | le sens selon le signe de a ; le signe du zéro |
| fct-tableau-signes | où (x − p)(x − q) ≤ 0 | choix | l'extérieur ; les zéros pris pour leurs opposés |
| fct-reference | de quelle fonction est cette courbe (x², x³, 1/x, √x, |x|) | choix | les cinq courbes rappelées |
| fct-nombre-de-solutions | combien de solutions à f(x) = k, sur la courbe | nombre (0, 1, 2) | la position de la droite expliquée |
| fct-modele | la distance de freinage d(v) = v²/100 | nombre | le carré oublié ; la division par 10 |

Les notions de la carte touchées : `image-antecedent`, `courbe-d-une-fonction`, `resolution-graphique`,
`variations`, `parite-fonction`, `tableau-de-signes`, `fonction-carre-inverse`, `modeliser-par-une-fonction`.
Le même moule, les mêmes essais (cent graines par gabarit), le même écran : `Olympiade.svelte` choisit
le domaine d'après le nom de l'écran (`olympiade`, `olympiade-fonctions`).

## 3. Comment c'est fait

| Fichier | Rôle |
|---|---|
| `jeu-physique/src/olympiade/hasard.js` | le générateur à graine de l'exerciseur (mulberry32), avec `point()` pour un point entier |
| `src/olympiade/gabarits.js` | le moule : `fabriquerItem(gabarit, graine, mode)`, les choix d'un QCM, le jugement sans Giac (QCM, oui/non), la commande de l'écart pour Giac, la série de dix (`fabriquerUneSerie`), le bilan |
| `src/olympiade/vecteurs.js`, `fonctions.js` | les douze gabarits de vecteurs, les douze de fonctions (`latexDuTrinome` écrit ax² + bx + c proprement) |
| `src/olympiade/gabarits.test.js` | treize essais : cent graines par gabarit, les erreurs différentes de l'attendu, les séries reproductibles |
| `src/olympiade/MiniRepere.svelte` | la figure d'un exercice (points, vecteurs, segments), image seule |
| `src/olympiade/Olympiade.svelte` | l'écran de la série ; à la fin, `journal.noterUneSerie` |
| `src/portes/chapitres.js`, `chapitres.test.js` | les chapitres d'un parcours prêts pour la page (étapes, état, cours tiré des cartes, entraînements, séries lues dans le journal), quatre essais |
| `src/portes/Portes.svelte`, `Chapitres.svelte` | les trois portes ; la liste des chapitres et la page d'un chapitre |

**La correction.** Un couple ou un nombre tapé est comparé à l'attendu par Giac : `evalf((réponse)-(attendu))`,
nul quand les deux sont égaux, pour une fraction, une racine ou un décimal ; puis à chaque erreur
connue de la même façon, pour la nommer. Un QCM et un oui/non se jugent sans Giac. Le bilan d'une
série va dans le stockage local (`jeu-physique:olympiade:v1`, les cinquante derniers) **et dans le
journal du joueur** depuis l'étape 4 : un fait `serie-olympiade` dont `sur` vaut `vecteurs:7/10`
(`faitsDUneSerie` dans `src/lib/journal.js`, `journal.noterUneSerie`). C'est ce fait que la page du
chapitre relit pour montrer les séries jouées.

Photos : `jeu-physique/essais/vues/olympiade-*.png`. Essai Chrome : `olympiade-essai.py` dans le
scratchpad de la session (une série entière, QCM et saisie, portrait et paysage, sans erreur).

## 4. Les trois portes et la page de chapitre (étape 4, 7 décembre 2026)

L'application s'ouvre désormais sur **trois portes** (`src/portes/Portes.svelte`) : **Explorer** (la
carte, l'océan, la recherche : ce qui existait), **S'entraîner** et **Réviser** (les chapitres). En
dessous, deux raccourcis : reprendre la carte à la dernière étape ouverte, ouvrir le repère. La
carte a un bouton « Accueil » qui ramène aux portes ; `#carte` ouvre la carte directement,
`#chapitres` la liste des chapitres, `#chapitre-seconde-maths/les-vecteurs` un chapitre.

La **liste des chapitres** vient des parcours (`src/parcours/`) : les deux parcours de seconde, leurs
onze et treize chapitres, et pour chacun combien d'étapes se jouent, combien de cartes existent,
s'il y a des exercices. La **page d'un chapitre** (`Chapitres.svelte`, données dans `chapitres.js`)
a trois zones, dans l'ordre de la porte par laquelle on est venu :

| Zone | Contenu |
|---|---|
| Comprendre | les étapes du chapitre dans l'ordre du parcours, avec leur île et leur état (en construction, grisée) ; toucher une étape ouvre la carte dessus |
| S'entraîner | les séries de l'Olympiade du chapitre (`ENTRAINEMENTS` : vecteurs → `olympiade`, repères et droites → `olympiade` aussi, fonctions → `olympiade-fonctions`), les derniers scores, et le repère pour les chapitres de géométrie et de fonctions |
| Réviser | le cours : **la règle de chaque carte du chapitre**, dans l'ordre, avec sa pastille et son pont (décision de Jérôme du 7 décembre : le cours, ce sont les règles des cartes) ; la petite histoire du chapitre ; les séries jouées (date et score) |

Quand on quitte une série, on revient sur la page du chapitre d'où on l'avait lancée. Ouvrir un
outil (le repère, l'Olympiade) ne déplace plus le pion de la carte.

Photos : `jeu-physique/essais/vues/portes-*.png`. Essai Chrome : `portes-essai.py` (les portes, la
liste, la page des vecteurs, une série de dix inscrite au journal, le retour, l'étape sur la carte,
le bouton Accueil, la page des fonctions par Réviser ; portrait et paysage, sans erreur).

## 5. La suite

Les droites, les nombres réels, les statistiques et les probabilités (des gabarits par chapitre,
chacun inscrit dans `ENTRAINEMENTS`), et le portage de l'algèbre du collège. Plus tard, le chantier que Jérôme a demandé le 7 décembre : une génération
d'exercices plus réflexive, puis interdisciplinaire, au-delà du QCM.
