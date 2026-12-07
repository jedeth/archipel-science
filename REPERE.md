# Le repère : courbes, points et vecteurs, calculs exacts par Giac

> 7 décembre 2026. L'étape 1 du plan de l'Olympiade de seconde (page
> https://claude.ai/artifact/Q98kaEqpkLBLDXckiTvoSp, sept réponses « oui » de Jérôme le même jour), et le
> « mini GeoGebra maison » demandé le 2 décembre. **Fait, en ligne depuis le 7 décembre 2026.** Un outil, pas une étape :
> rien n'est noté dans le journal du joueur.

## 1. Ce que le joueur voit

Dans la liste du jeu, rubrique « À l'essai », « Le repère · outil » ; sur l'ordinateur, `#repere` à la
fin de l'adresse. Un repère orthonormé carré, une grille, des graduations rondes (le pas suit le zoom),
des boutons pour zoomer et glisser, « Recentrer ». Deux modes :

- **Courbes.** On tape f(x) (les virgules, ², ³, √, × sont compris ; sept touches insèrent les morceaux
  usuels), et g(x) en option ; « Tracer ». On glisse le doigt : un point suit la courbe de f, et au
  lâcher Giac donne sa valeur exacte (f(−1) = 5). On demande : les zéros de f, les extremums (là où la
  pente s'annule, avec f de ce point), f et g se croisent, le tableau de variations, le tableau de
  signes, l'image d'un nombre, les antécédents d'un nombre. Les réponses sont exactes et écrites en
  LaTeX (x = ½(3 − √5)), avec leur valeur approchée ; les points trouvés se marquent sur le dessin.
- **Vecteurs.** On touche le repère pour poser A, B puis C (ils tombent sur la grille), on glisse un
  point pour le déplacer. On demande : le vecteur AB, la longueur AB (3√2, Pythagore), le milieu de
  [AB], la droite (AB) (équation cartésienne et équation réduite, ou « x = … » si elle est verticale),
  AB + AC (le quatrième sommet D du parallélogramme), AB et AC colinéaires ? (le déterminant), le
  centre de gravité de ABC (G(2 ; 8/3), la moyenne des trois sommets). Le dessin montre les flèches, les
  segments, la droite, les points trouvés.

## 2. Comment c'est fait

| Fichier | Rôle |
|---|---|
| `jeu-physique/src/repere/repere.js` | la logique pure : le cadre (passage maths ↔ écran, graduations, zoom, glissement, arrondi à la grille), l'écriture des commandes Giac (`COMMANDES`), la lecture des réponses (`lireListe`, `lireSolutions`, `lireTableau`, `lireCouple`, `nettoyer`, `enFrancais`) |
| `jeu-physique/src/repere/repere.test.js` | onze essais, sans Giac, sur les commandes écrites et sur les réponses relevées dans le jeu |
| `jeu-physique/src/repere/Repere.svelte` | l'écran : le SVG, les deux modes, le panneau des demandes et des réponses (KaTeX par `Formule.svelte`) |
| `src/App.svelte`, `src/episodes/Accueil.svelte` | l'entrée « repere » dans les écrans, la carte « Le repère · outil » dans la liste |

Giac (`src/lib/giac.js`, chargé au démarrage du jeu) reçoit du texte et rend du texte. Les commandes
employées et ce qu'elles rendent, relevé le 7 décembre : `seq(evalf(subst(f,x,t)),t,a,b,pas)` pour les
points d'une courbe (un trou à l'infini, rien pour un complexe : la courbe lève le crayon) ;
`solve(f=0,x)`, `solve(diff(f,x)=0,x)`, `solve(f=g,x)`, `solve(f=k,x)` ; `normal(subst(f,x,a))` ;
`tabvar(f,x)` et `tabsign(f,x)` (des listes de listes, lues par `lireTableau`) ; `latex(…)` ;
`evalf(…,6)` ; pour les vecteurs, l'arithmétique des couples `[x,y]`, `normal`, `simplify(sqrt(…))`,
et l'équation de droite par `(y − yA)(xB − xA) − (x − xA)(yB − yA)`. Une réponse « exact=approché »
(−5/4=−1.25) est coupée à l'exact. Une équation sans solution exacte (f = 1/x) rend un `rootof` :
on montre alors la valeur approchée. Chaque appel prend de 10 à 300 ms.

Photos : `jeu-physique/essais/vues/repere-*.png` (courbes, croisement, vecteurs, en portrait et en
paysage). Essai Chrome : `repere-essai.py` dans le scratchpad de la session.

## 3. Ce qui vient ensuite (le plan, étapes 2 à 5)

Les gabarits de vecteurs (étape 2) poseront leur figure dans ce repère et corrigeront par Giac ; les
gabarits de fonctions (étape 3) de même ; puis les trois portes et la page de chapitre (étape 4). Un
chantier ultérieur, noté le 7 décembre : une génération d'exercices plus réflexive, puis
interdisciplinaire, au-delà du QCM.
