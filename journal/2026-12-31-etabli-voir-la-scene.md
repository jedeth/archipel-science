# L'établi : l'écran remonte au dessin quand on lance — 31 décembre 2026

Branche `etabli-voir-la-scene`, partie de `main` à `b2d4dfd`. **Ni fusionnée ni en ligne : Jérôme décide.**

Noté aussi, faute de l'avoir été ailleurs : **`b2d4dfd` (PR #131 et #132, les trois établis) est en ligne depuis
le 31/12 à 20 h 58, heure de Paris**, à la demande de Jérôme. Jeu seul, conteneur non recréé ; copie hors ligne
version `d6aedbbb6048416c`. Pas rejoué en ligne avec un compte. Retour arrière : `d2a6a59`, image
`algebre-algebre:avant-2026-12-31-1958-etablis-a-l-ecran`, données
`/root/algebre-data-avant-2026-12-31-1958-etablis-a-l-ecran` sur le serveur.

## D'où ça vient

Deux remarques de Jérôme, déposées en relisant l'établi de l'onde en ligne (« ça bloque ») :

1. « Pourquoi lorsqu'on prend un vibreur on ne peut pas voir une onde dynamique, c'est-à-dire visualiser le
   mouvement d'une excitation se propager le long de la corde vibrante »
2. « où est le bouton "Mettre en marche" »

## Ce que j'ai mesuré

- **Le bouton qui lance est plus d'un écran sous le dessin.** Dans l'onde avec le vibreur : le haut de la carte
  « La scène » est à 988 px, le bouton à 2 223 px, pour un écran de 731 px de haut (et le jeu reste une colonne
  étroite, même sur un PC). On appuie, et la corde bouge hors de vue. L'ordre est celui du prototype, que le
  brief demandait de garder. Même défaut dans le canon (« Tirer ») et les électrons (« Lancer »).
- « Mettre en marche » est le bouton « Lâcher », qui change de nom quand on choisit le vibreur.
- **L'onde, elle, part bien du vibreur** : elle traverse la corde en 0,1 s du modèle, 2 s à l'écran. Mais la
  question 5 règle le vibreur à 3 Hz, où l'onde est 3,3 fois plus longue que la corde : la corde se balance
  d'un bloc. Et le mur de droite la renvoie : après une traversée, on ne voit plus qu'une onde sur place. À
  40 masses, 15 Hz, amortissement fort, le calcul montre creux et bosses qui avancent pendant deux secondes.

## Ce qui est corrigé ici

**L'écran remonte seul au dessin** quand on touche un bouton qui lance (« Tirer », « Lâcher », « Mettre en
marche », « Reprendre », « Sauter 1 s du modèle », « Lancer »), si le dessin n'est pas en entier à l'écran. En
douceur, ou d'un coup si l'appareil demande moins d'animations. « Pause » ne fait pas défiler : le bouton reste
sous le doigt. **L'ordre des parties ne change pas.** Un fichier neuf, `src/etabli/voir.js`, sans physique.

Le banc `essais/etabli.py` le vérifie aux deux tailles : 148 vérifications, toutes bonnes. `npm test` du jeu :
5 243 verts, inchangé.

## À relire par Jérôme et claude.ai

- **Voir l'onde courir d'emblée** est un choix de contenu, pas fait ici. Trois pistes : changer la fréquence de
  départ du vibreur ; ajouter une question « Comment une onde avance-t-elle ? » (40 masses, 15 Hz,
  amortissement fort) — celle que je recommande, rien d'existant ne bouge ; ou un bout de corde qui absorbe au
  lieu d'un mur, ce qui touche au noyau.
- Pour mettre en pause un film de l'onde, il faut redescendre au bouton. Rapprocher le bouton du dessin
  changerait l'ordre du prototype.
