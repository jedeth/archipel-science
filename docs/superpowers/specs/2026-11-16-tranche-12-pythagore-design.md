# Tranche 12 — Pythagore pour Saul (bloc B de la progression de 4e), première livraison

> Écrite le 16/11/2026. Décisions de Jérôme le même jour : on commence par Pythagore ; des
> **gestes à l'atelier d'abord**, les exercices rédigés en étapes ensuite ; des longueurs
> **entières d'abord**, arrondies au dixième ensuite ; l'onglet Physique **masqué pour Saul**
> tant qu'aucun modèle de 4e n'existe. Saul teste au fur et à mesure : la tranche est livrée en
> deux fois. Programme : `docs/progression-4e-saul.md`, §2 (repères de 4e, BO du 29/05/2019).

## Première livraison (cette branche)

- **Une troisième famille de gestes, « géométrie »**, à côté de l'algèbre et de la physique :
  même moule de gabarits (nu et habillé, table d'erreurs, correction), même atelier, même
  dragon. `client/js/gabarits-geometrie.js`, `client/js/figures.js` (le triangle rectangle
  dessiné en SVG, en pur), deux gestes au registre.
- **`G_CARRES` — carrés et racines carrées** (repère de 4e : les carrés parfaits de 1 à 144) :
  `7² = ?`, `√49 = ?`, et habillé « un carré de 81 cm² : son côté ? ». Erreurs : le double au
  lieu du carré (7² = 14), la moitié au lieu de la racine (√64 = 32), l'aire divisée par 4.
- **`G_PYTHA_HYPOTENUSE` — calculer l'hypoténuse** :
  - « quelle égalité ? » sur une figure codée, avec des lettres qui changent (le côté [BC] n'est
    pas toujours l'hypoténuse) : l'hypoténuse mal choisie, les carrés oubliés ;
  - le calcul sur la figure, avec des triangles qui tombent juste (3-4-5, 5-12-13, 8-15-17…) :
    la somme des côtés, la racine oubliée ;
  - habillé : la diagonale d'un terrain, d'un écran, la longueur d'une rampe.
- **La classe de l'élève** dans son compte (`compte.js classe saul 4e`) ; la chute libre déclare
  `classe_min: '2nde'` ; l'onglet Physique disparaît quand aucun modèle n'est de la classe de
  l'élève. Un compte sans classe (Côme, Jérôme) voit tout, comme aujourd'hui.

## Seconde livraison (après le retour de Saul)

`G_PYTHA_COTE` (un côté de l'angle droit : la somme au lieu de la différence, la soustraction à
l'envers), `G_PYTHA_RECIPROQUE` (le plus grand côté mal choisi, « rectangle » conclu à tort),
les longueurs arrondies au dixième, puis les exercices rédigés en étapes.

## Ce qui ne bouge pas

L'algèbre, la physique de Côme, le détour, le serveur (sauf la classe dans `/api/compte` et
`/api/parent/eleves`). Le catalogue du dragon grandit de deux gestes : le stade déjà atteint ne
redescend jamais (la question d'un catalogue par élève reste ouverte).
