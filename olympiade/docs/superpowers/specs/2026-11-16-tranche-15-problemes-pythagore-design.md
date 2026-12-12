# Tranche 15 — les problèmes rédigés de Pythagore, et l'onglet « Problèmes »

> Écrite le 16/11/2026, sur les décisions de Jérôme du même jour : l'onglet Physique
> devient **« Problèmes »** et liste les modèles de la classe de l'élève ; la
> **rédaction complète** en étapes, comme une copie ; les **quatre** exercices :
> l'hypoténuse, un côté de l'angle droit, la réciproque, un problème à deux triangles.

## 1. Un moteur de problèmes, plusieurs modèles

`physique.js` ne connaissait que la chute libre. Il apprend un registre de modèles :
`chute_libre` (inchangé, classe minimale 2nde) et `pythagore` (classe minimale 4e,
`client/donnees/pythagore.js`). Chaque exercice dit son modèle ; les identifiants
restent uniques (E1… pour la chute libre, P1… pour Pythagore). Ce qui dépend du
modèle — tirer les valeurs, nommer les grandeurs, dessiner la figure — vient de lui ;
le déroulé, le jugement, le détour par l'atelier, l'inscription restent communs.

Les textes des étapes (questions, options, messages, explications) acceptent des
`{clés}` remplies par les valeurs de l'exercice : `[{hyp}]`, `{c1} = {a} cm`. C'est ce
qui permet d'écrire des options qui dépendent des lettres du triangle tiré.

## 2. Les quatre exercices (rédaction complète)

**P1 — calculer l'hypoténuse** (figure codée, triangle tiré, longueurs entières) :
1. lecture : quel triangle est rectangle, et en quel sommet (sur le codage) ;
2. lecture : quelle est son hypoténuse ;
3. geste : l'égalité de Pythagore (le gabarit « quelle égalité ? ») ;
4. geste : remplacer et calculer le carré, `BC² = 3² + 4² = ?` (nouveau gabarit) ;
5. geste : calculer BC (la racine) ;
6. lecture : la phrase qui conclut (avec l'unité ; le carré au lieu de la longueur).

**P2 — calculer un côté de l'angle droit** : les mêmes six étapes, avec la différence.

**P3 — la réciproque** : le plus grand côté (lecture) ; son carré (geste « carrés ») ;
la somme des carrés des deux autres (nouveau gabarit) ; la conclusion (le gabarit de la
réciproque : rectangle en … ou pas).

**P4 — deux triangles** : ABC rectangle en B, puis ACD rectangle en C ; on connaît AB,
BC et CD, on cherche AD. Par quel triangle commencer (lecture) ; AC dans ABC (geste) ;
dans quel triangle continuer (lecture) ; AD dans ACD (geste) ; la conclusion.

Un échec de geste sur un geste non maîtrisé propose le détour par l'atelier, comme en
physique. Les nouveaux gabarits (`BC² = ?`, `AB² = ?`, `a² + b² = ?`) s'entraînent aussi
à l'atelier.

## 3. L'écran

- L'onglet s'appelle **Problèmes** ; il apparaît dès qu'un modèle convient à la classe
  (Saul, en 4e : Pythagore ; Côme, sans classe : les deux ; un CM2 : aucun).
- L'accueil liste les modèles, chacun avec « Commencer » et « Relire la fiche ».
- La figure de l'exercice s'affiche au-dessus des étapes, tout du long.
- Chaque modèle a sa fiche, montrée d'office la première fois qu'on commence ce modèle.
  La fiche de Pythagore : le théorème, la réciproque, la rédaction type, les carrés
  parfaits de 1 à 144.

## 4. Ce qui ne bouge pas

La chute libre de Côme (mêmes exercices, mêmes valeurs, même fiche), le détour, la
progression (`physique.exercices` par identifiant d'exercice ; `fiches_vues` par
modèle, la date de la chute libre reprise de `fiche_vue_le`).
