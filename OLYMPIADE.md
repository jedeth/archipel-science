# L'Olympiade : s'entraîner, dans le jeu

> 13 décembre 2026. L'étape 2 du plan de l'Olympiade de seconde (page
> https://claude.ai/artifact/Q98kaEqpkLBLDXckiTvoSp, validé par Jérôme) : les exercices de vecteurs,
> dans le jeu, corrigés par Giac. **Fait, pas en ligne.** Le brief de l'exerciseur de l'appli de la
> famille (`olympiade/docs/brief-exerciseur-algebre.md`) est amendé sur deux points, décidés le
> 13 décembre : Giac devient le moteur exact, et la saisie au clavier est permise puisqu'il la lit.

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

## 3. Comment c'est fait

| Fichier | Rôle |
|---|---|
| `jeu-physique/src/olympiade/hasard.js` | le générateur à graine de l'exerciseur (mulberry32), avec `point()` pour un point entier |
| `src/olympiade/gabarits.js` | le moule : `fabriquerItem(gabarit, graine, mode)`, les choix d'un QCM, le jugement sans Giac (QCM, oui/non), la commande de l'écart pour Giac, la série de dix (`fabriquerUneSerie`), le bilan |
| `src/olympiade/vecteurs.js` | les douze gabarits |
| `src/olympiade/gabarits.test.js` | treize essais : cent graines par gabarit, les erreurs différentes de l'attendu, les séries reproductibles |
| `src/olympiade/MiniRepere.svelte` | la figure d'un exercice (points, vecteurs, segments), image seule |
| `src/olympiade/Olympiade.svelte` | l'écran de la série |

**La correction.** Un couple ou un nombre tapé est comparé à l'attendu par Giac : `evalf((réponse)-(attendu))`,
nul quand les deux sont égaux, pour une fraction, une racine ou un décimal ; puis à chaque erreur
connue de la même façon, pour la nommer. Un QCM et un oui/non se jugent sans Giac. Le bilan d'une
série va dans le stockage local (`jeu-physique:olympiade:v1`, les cinquante derniers), en attendant
la page du chapitre et le journal (étape 4).

Photos : `jeu-physique/essais/vues/olympiade-*.png`. Essai Chrome : `olympiade-essai.py` dans le
scratchpad de la session (une série entière, QCM et saisie, portrait et paysage, sans erreur).

## 4. La suite

L'étape 3, les gabarits de fonctions (sur le repère) ; l'étape 4, les trois portes et la page de
chapitre, où le journal note les séries ; puis les droites, les nombres réels, et le portage de
l'algèbre du collège. Plus tard, le chantier que Jérôme a demandé le 13 décembre : une génération
d'exercices plus réflexive, puis interdisciplinaire, au-delà du QCM.
