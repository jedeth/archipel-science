# La maquette de la carte

Ce dossier contient le programme qui dessine la carte du jeu en fausse perspective : une île par ligne d'épisodes, un sentier qui serpente, un pictogramme par épisode.

C'est un outil pour fabriquer des images à discuter. **Il ne fait pas partie du jeu** et rien, dans `jeu-physique/`, ne s'en sert. Le document `CARTE-MAQUETTE.md`, à la racine, dit ce que la maquette propose et ce qui reste à décider.

## Regarder la carte, sans rien installer

Ouvrir dans un navigateur l'un des fichiers du dossier `sortie/` :

| Fichier | Ce qu'il montre |
|---|---|
| `sortie/carte-telephone.svg` | la carte en hauteur, 384 points de large, comme sur un téléphone |
| `sortie/carte-ordinateur.svg` | les mêmes îles, disposées en largeur |
| `sortie/planche-pictos.svg` | les 25 pictogrammes en grand, avec le titre de chaque épisode |

Un fichier SVG est un dessin décrit par du texte : il reste net à toutes les tailles.

## Refaire les dessins

Il faut Python 3, et rien d'autre.

```
cd maquette-carte
python generer.py
```

Le programme réécrit les trois dessins et `sortie/stations.json` (la place de chaque étape sur l'image). Deux lancements donnent exactement les mêmes fichiers : le hasard qui pose les arbres et découpe les côtes repart toujours du même nombre, la « graine » de chaque île.

Le programme n'a tourné que sous Linux. Il n'utilise que Python : il devrait marcher sous Windows, mais ce n'est pas vérifié.

## Ce qu'il y a dans le dossier

| Fichier | Rôle |
|---|---|
| `generer.py` | dessine les îles, les sentiers, les étapes, la mer, les liens |
| `pictos.py` | les 25 pictogrammes, un par épisode |
| `episodes.json` | les titres et les résumés des épisodes, copiés de `Accueil.svelte` le 22 novembre 2026 |
| `remplir.py` | glisse les données des étapes dans un gabarit de planche |
| `gabarits/` | les deux planches où l'on peut toucher les étapes, avant remplissage |
| `canvas/project/` | les cinq planches telles qu'elles sont publiées sur le canevas de design |
| `sortie/` | ce que `generer.py` fabrique |

## Changer quelque chose

Tout se règle dans `generer.py`, sauf les pictogrammes.

- **Les épisodes déjà traversés.** La ligne `TRAVERSES = {...}` donne l'état imaginé pour la maquette. Le programme en déduit les épisodes ouverts (le précédent est traversé, ou c'est le premier de son île), les sentiers dorés et les liens allumés. `CHOISIE` est l'étape où se tient le pion.
- **Un sentier.** Il s'écrit en lettres, dans `fabriquer_les_iles()`. `D` descend vers la droite, `G` descend vers la gauche, `d` monte vers la droite, `g` monte vers la gauche. `*` pose une étape. `(` retient la place et `)` y revient : c'est un embranchement. Exemple : `"*DDD*"` fait deux étapes séparées par trois cases.
- **Une île.** Même fonction : son sol (`herbe`, `sable`), sa couleur, ses arbres, sa graine. Changer la graine change la côte et le décor, pas le sentier.
- **La disposition.** `TELEPHONE` et `ORDINATEUR` donnent, pour chaque île, le coin haut-gauche où la poser, puis la place des nuages, des bateaux et des banderoles.
- **Les liens entre les lignes.** La liste `LIENS` reprend les dix jonctions de `CARTE.md` qui relient des épisodes déjà codés.
- **Un pictogramme.** Dans `pictos.py`, chaque dessin tient dans un carré de 24 sur 24. Quatre sortes de traits : `t` (trait à l'encre), `p` (forme pleine, couleur de l'île), `e` (forme pleine à l'encre), `c` (forme blanche cernée).

Après un changement : `python generer.py`, puis rouvrir le fichier SVG.

## Deux règles que le programme applique seul

- **Un décor posé au hasard ne cache jamais le sentier.** Une colline ou un arbre n'est posé que sur une case qui n'a pas de case du sentier derrière elle. Les repères placés à la main (la pyramide, le phare, les colonnes, la montagne) échappent à cette règle : c'est à nous de bien les placer.
- **L'écart entre les étapes est imprimé.** À la fin, le programme donne l'écart entre les deux étapes les plus proches. Le programme ne corrige rien : en dessous de 35 points, deux pictogrammes se touchent, et il faut allonger le sentier entre elles.

## Les planches du canevas

Les fichiers `.dc.html` sont écrits pour le canevas de design de Claude, pas pour un navigateur : ouverts seuls, ils n'affichent rien. Les adresses qui commencent par `/_blob/` désignent les images déposées sur ce canevas.

Pour refaire les deux planches à toucher après un changement de la carte :

```
python generer.py
python remplir.py Main telephone
python remplir.py Ordinateur ordinateur
```

Il faut ensuite redéposer les images sur le canevas et republier les planches : cela se fait depuis une conversation avec Claude, pas depuis ce dossier.

## Ce qui peut se périmer

- `episodes.json` est une copie. Si un titre change dans `Accueil.svelte`, il faut la refaire.
- La liste `LIENS` ne contient aucune jonction de la ligne de la vague : `CARTE.md` date d'avant cette ligne.
