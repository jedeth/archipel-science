# Tranches 12 à 14 — registre de la relecture (Pythagore, classe, astéroïdes, vaisseau)

> Relecture neuve du 16/11/2026, faite après coup sur `154a091..HEAD` (hors docs) :
> les tranches avaient été fusionnées au fil de l'eau pour que Saul les teste.
> Le relecteur a fait tourner la vraie scène du jeu dans un faux DOM (repris dans
> `test/fixtures/dom-minimal.js`). 523 tests au départ, **529** après les corrections.

## Les « Important », chacun reproduit par un test avant d'être corrigé

1. **Un second tir en vol prenait un astéroïde de la vague suivante** (138 vies perdues
   et 58 morceaux gagnés sans viser sur 200 parties sondées). Les tirs disparaissent
   avec leur vague ; un tir retiré pendant l'image ne compte plus.
2. **Des tirs touchaient des astéroïdes invisibles**, au-dessus du ciel, ou derrière le
   nez du vaisseau. `atteignable()` : seulement ce qui se voit.
3. **Les situations de Pythagore acceptaient des entiers faux** (128 pour 130) : la
   tolérance de 2 % de la physique. Plus jamais de tolérance quand un entier est attendu.
4. **L'arrondi au dixième** : « ≈ 7,55, soit 7,5 au dixième », et 7,6 accepté pour
   √57. Le juge compare les arrondis au dixième de la réponse et de la valeur EXACTE ;
   la correction écrit l'approchée avec trois décimales coupées, et « 13,0 ».

## Mineurs corrigés

Pas de trou « +0 » dans la partie bonus (différence de deux carrés) ; « Calcule la
longueur EG, arrondie au dixième » ; « la plus grande longueur » chez le maçon (pas une
diagonale) ; une partie quittée sans rien attraper n'est plus inscrite.

## Mineurs consignés

- Hors ligne, la classe n'arrive pas : l'onglet Physique réapparaît pour Saul.
- L'onglet Gestes montre toujours la section Physique à un élève de 4e (la conception
  ne parlait que de l'onglet Physique).
- À la fin d'une partie quittée par un onglet, le focus va sur un bouton caché.
