# La boîte noire — valider en jouant

La découverte, phase 1 (`CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md`, § 5) : une île par semaine, jouée
par Côme, validée par Jérôme. La boîte noire est la première, lancée le 12/12/2026. Ce fichier est sa
liste de ce qui reste « à vérifier » : Claude Code la prépare et la tient à jour, et on la relit en
fin de semaine.

## 1. Où en est l'île

- **Neuf étapes du lycée** (les fonctions, en seconde), toutes en atelier, dans le monde des fonctions.
  Elles sont en ligne depuis le 09/12.
- **Neuf cartes, `boite1` à `boite9`** : toutes sont validables (`npm run registre`), et aucune n'est
  validée. Le registre est encore vide.
- **Côme n'y a pas encore joué** : le journal du jeu, sur le serveur, est vide.

| Étape | Carte | Ce que l'enfant y fait |
|---|---|---|
| boite1 | La machine à nombres | image et antécédent, avec une boîte fermée |
| boite2 | Le portrait de la machine | la courbe ; y lire des images et des antécédents |
| boite3 | Là où les courbes se croisent | f(x) = g(x) et f(x) < g(x) sur le dessin ; couper l'intervalle en deux |
| boite4 | Ça monte, ça descend | croissante, maximum, tableau de variations |
| boite5 | La parabole et l'hyperbole | x² et 1/x, la valeur interdite |
| boite6 | Le cube et la racine | x², x³ et √x, avant 1 et après 1 |
| boite7 | La courbe dans le miroir | fonction paire, impaire, ni l'une ni l'autre |
| boite8 | Le tableau des signes | signe d'un produit, d'un quotient, la double barre |
| boite9 | La courbe qui raconte | choisir un modèle, et savoir jusqu'où le croire |

## 2. Comment Côme joue, pour que la page du parent le voie

- Il ouvre le jeu **depuis l'appli de la famille** (`algebre.etabl-ia.fr`), connecté avec **son**
  compte, puis il passe par la porte « Explorer », la carte, et l'île de la boîte noire.
  **Pas depuis l'APK** : là, rien ne quitte le téléphone.
- Si le jeu demande « Cet appareil est-il à toi ? », il répond oui sur son propre appareil.
- La page du parent montre alors, dans « Jeu de sciences », les étapes traversées et les cartes
  gagnées. « Voir son écran » montre le jeu comme il le voit.
- **Ce que le journal ne dit pas** : ce que Côme a parié, les défis qu'il a ratés, l'endroit où il
  a buté. Il ne note qu'une étape traversée jusqu'au bout. Le reste se voit par-dessus son épaule, ou
  se demande à Côme après la séance (§ 5).
- Rythme (accepté par Jérôme le 12/12) : trois étapes par séance, en trois séances dans la semaine,
  en plus des quatre séances de 10 minutes de « Ma séance » du pilote. Une étape dure 10 à 15 minutes (accroche, pari,
  trois gestes, trois défis). Le pilote travaille les vecteurs, l'île les fonctions : ils ne se
  mêlent pas.

## 3. Ce que la relecture de Claude a vérifié (12/12)

- **Tous les calculs** des neuf fiches et des neuf cartes ont été refaits à la main. Ils sont justes :
  les images et antécédents de 2x + 1 et de x², les forfaits (croisement en 40 min, 30 €), x² = x + 2
  (−1 et 2), l'encadrement de √2, la balle (h(1,5) = 13,25 m, h(3) = 2 m), les rectangles d'aire 1,
  la course de √x, x² et x³, la parité de x³ − 4x, le tableau de signes (]−3 ; 2[, quatre entiers,
  ]−3 ; 2] pour le quotient), et les deux modèles du freinage (145 m et 169 m à 130 km/h, 71 km/h
  pour 50 m).
- **Chaque défi d'atelier peut être réussi** : la valeur attendue tombe sur un cran de la glissière
  (10, 0,25, 40, 1,5, 1, −3 et 2, 70 km/h). Le tableau sans recette donne bien 2 en 1, 4, 6 et 8,
  et 3 en 5 et en 0,5.
- **Les neuf étapes se jouent de bout en bout** : le script d'essai (`essais/jouer_moule.py boite`)
  les a jouées dans Chromium le 12/12, après les corrections. Aucune étape fautive, aucune erreur de
  page ; ses photos sont dans `jeu-physique/essais/vues/moule-boite*.png`.
- Ce que gèle la validation d'une carte, son **fond** : son titre, sa notion, sa règle, sa phrase,
  et, dans la fiche, l'accroche, le pari et les trois défis (avec la description des dessins).
  **Depuis le 12/12, aussi la scène de chaque atelier** : ce que le compteur affiche à chaque cran,
  pour chaque réglage proposé (« f(10) = 21 »). Sans elle, la recette d'une machine pouvait changer
  sans que le registre le voie (`REGISTRE-ET-JOURNAL.md`, « La scène d'un atelier »).
  Les pastilles, les ponts, les gestes, le « à refaire » et les mots restent libres : on peut les
  corriger après la validation.

## 4. Ce que la relecture a trouvé, et ce qui est corrigé

**Corrigé le 12/12**, sur la réponse de Jérôme (« 1 à 10 ok, option A, rythme ok »), sur la branche
`decouverte-boite-noire`. Les essais du jeu passent (3 453). Quatre textes ont été resserrés par
rapport à la proposition ci-dessous, pour tenir dans les limites que vérifient les essais (une
pastille : 190 signes au plus ; un résumé de la carte : moins de 260) :
- boite2 : « Le mot « fonction » vient de Leibniz, dès 1673 ; il se fixe en 1694, dans ses lettres à
  Jean Bernoulli. » (le « demi-siècle » est tombé) ;
- boite4 : « Le tableau à flèches est une habitude française, rare en Allemagne. » ;
- boite5 : « 1609 : Kepler trouve leur sœur, l'ellipse, dans le ciel ; 1662 : Boyle, dans un tube en
  J, p × V constant. » ;
- boite9, la phrase : « … Descartes tenait pour m v. Cinquante ans de dispute, et les deux avaient
  raison : m v est la quantité de mouvement, ½ m v² l'énergie. C'est le carré qui fait qu'à vitesse
  double, la distance de freinage quadruple. » ; et le résumé de la carte finit par « Jusqu'où
  peut-on croire la courbe ? ».

Les notes des parcours de seconde (`parcours/seconde-maths.js`, `seconde-physique-chimie.js`,
`SECONDE.md`) disaient aussi « chaque saut est une parabole » : elles disent maintenant « deux
morceaux de parabole ».

Ce qui suit est la relecture telle qu'elle a été proposée.

### 4.1 Dans le fond : à trancher avant de valider la carte

1. **boite9, le freinage.** La fiche dit « route sèche », la règle de la carte dit « distance de
   freinage », et le dessin dit « distance d'arrêt ». Or d = v² ÷ 100 (25 m à 50 km/h, 100 m à
   100 km/h) est la règle de l'auto-école pour la **distance d'arrêt** sur route sèche, qui contient
   le temps de réaction : elle n'est pas proportionnelle au carré de la vitesse. Comme **distance de
   freinage** seule, d = v² ÷ 100 correspond à une adhérence d'environ 0,4 : c'est une **route
   mouillée**. Sur route sèche, la distance de freinage vaut à peu près v² ÷ 200. Trois façons de
   réparer :
   - **A (proposée) : la route devient mouillée.** Tous les nombres restent. On écrit « route mouillée »
     dans l'accroche et dans le troisième défi (qui dit « Oui, si la route est sèche »), « distance de
     freinage » partout, et « route verglacée » là où la règle dit « route mouillée ». Le modèle est
     juste, et il n'y a que du texte à changer.
   - B : la route reste sèche et le modèle devient d = v² ÷ 200. Tous les nombres changent :
     12,5 m à 50 km/h, 50 m à 100 km/h, 84,5 m à 130 km/h, 70 km/h pour s'arrêter en 25 m.
   - C : on garde les nombres et on dit « distance d'arrêt, la règle de l'auto-école ». Mais un
     élève qui sait qu'arrêt = réaction + freinage verra la contradiction, et la phrase de la carte
     (« à vitesse double, la distance de freinage quadruple ») ne colle plus.
2. **boite9, la phrase.** « Le carré a gagné » simplifie trop. En 1743, d'Alembert juge la querelle
   des forces vives affaire de mots : m v et m v² sont deux grandeurs justes, aujourd'hui la quantité de
   mouvement et l'énergie (avec ½). Proposition : « Les deux avaient raison, chacun pour sa grandeur :
   m v deviendra la quantité de mouvement, m v² l'énergie. C'est le carré qui fait qu'à vitesse double,
   la distance de freinage quadruple. » Et retirer « Les routes en portent la trace, en mètres », qui
   reste obscur.
3. **boite5, la phrase.** « Dans Super Mario, chaque saut est une parabole […] pas un qui ait eu une
   autre forme. » C'est faux pour le premier Super Mario Bros. Le jeu tire Mario vers le bas moins
   fort tant qu'on tient le bouton et qu'il monte, plus fort à la descente : le saut est fait de deux
   morceaux de parabole, recollés au sommet. Proposition : « Dans Super Mario, un saut, c'est la
   courbe de x² la tête en bas… en deux morceaux : le jeu tire Mario plus fort vers le bas à la
   descente qu'à la montée. 1/x, lui, fait un million à l'entrée 0,000 001 : aucun jeu ne l'a jamais
   dessiné en entier. »

### 4.2 Hors du fond : des corrections libres (pastilles et gestes)

4. **boite2, pastille, « Le mot fonction est de Leibniz, 1694 (à vérifier) ».** Les sources datent
   son premier emploi de 1673 (un manuscrit), son emploi imprimé de 1692, et c'est en 1694 qu'il se
   fixe dans les lettres de Leibniz et de Jean Bernoulli. Proposition : « Le mot « fonction » vient de
   Leibniz, qui l'écrit dès 1673 ; il se fixe en 1694, dans ses lettres avec Jean Bernoulli : la
   courbe a précédé le mot d'un demi-siècle. »
5. **boite4, pastille, « Le tableau à flèches est une habitude française (à vérifier) ».** C'est
   confirmé, au moins face à l'Allemagne : un éditeur scolaire allemand le présente comme une
   particularité française, presque inconnue chez lui. Proposition : « … est une habitude de l'école
   française : en Allemagne, on ne le connaît presque pas. »
6. **boite7, pastille, « paire et impaire datent du XVIIIᵉ siècle (à vérifier) ».** C'est confirmé :
   Euler les nomme *pares* et *impares* en 1727, d'après les exposants. Proposition : « 1727 : Euler
   les appelle *pares* et *impares*, d'après les exposants de x² et de x³. »
7. **boite5, pastille, Kepler.** « 1609 : Kepler les retrouve dans le ciel, les orbites » : « les »
   désigne la parabole et l'hyperbole, mais Kepler a trouvé l'**ellipse** (l'orbite de Mars), leur
   troisième sœur. Proposition : « 1609 : Kepler trouve leur sœur, l'ellipse, dans le ciel. »
8. **boite5, pastille, Boyle.** Boyle n'avait pas de seringue : il enfermait l'air dans un **tube en
   J**, sous du mercure (1662). Proposition : « 1662 : Boyle, dans un tube en J fermé par du mercure,
   p × V constant. » La seringue bouchée du pont reste juste : c'est l'expérience de la classe.
9. **boite8, pastille, « La double barre est une habitude française ; ailleurs, des intervalles ».**
   Je n'ai trouvé aucune source. Proposition, plus prudente : « La double barre est une habitude de
   l'école française. »
10. **boite8, geste « La double barre ».** « −3 est une valeur interdite, ni positive, ni négative, ni
    nulle » : la phrase semble dire que −3 n'est pas négatif. Proposition : « En −3, le quotient
    n'existe pas : ni positif, ni négatif, ni nul. −3 est une valeur interdite. »
    Écrit au final : « Mais en −3, le dénominateur est nul, et on ne divise pas par 0 : le quotient
    n'existe pas, ni positif, ni négatif, ni nul. Le tableau porte une double barre : −3 est une
    valeur interdite. »

Vérifié et laissé tel quel : Dirichlet 1837 et Euler 1748 (boite1) ; Archimède et Descartes (boite3) ;
Leibniz 1684, six pages (boite4) ; Apollonius (boite5) ; Rudolff 1525 et la sphère d'Archimède
(boite6) ; Brahmagupta 628 (boite8) ; Leibniz 1686, Émilie du Châtelet 1740 et les billes de
's Gravesande (boite9) ; le cours des navets d'Animal Crossing, qui change deux fois par jour (boite2).

### 4.3 Après le premier passage du testeur élève (13/12)

Le testeur (`jeu-physique/essais/testeur/rapports/2026-12-13-la-boite-noire-applique.md`) a joué
l'île en entier comme un élève qui sort de 3e. Jérôme a demandé le 13/12 « corrige les crochets et
l'étape 9 ». Fait le même jour ; le reste du rapport (±∞, x ↦ x², l'étape 7) attend.

1. **Les crochets (boite4 et boite8).** Les intervalles et leurs crochets étaient employés sans
   jamais être expliqués sur le chemin de l'île (ils sont enseignés dans « Sous zéro », étape 8,
   que rien n'annonce ici), alors que les trois réponses du piège de boite8 ne diffèrent que par
   eux. Corrigé dans les gestes, que tout joueur voit avant les défis :
   - boite4, « Suivre la balle » : « h est croissante sur [0 ; 1,5], l'intervalle des nombres de
     0 à 1,5, bornes comprises […] décroissante sur [1,5 ; 3] » ; la trouvaille le redit ;
   - boite8, « La règle des signes » : « Négatif sans les bords, où il est nul : ]−3 ; 2[, les
     crochets tournés vers l'extérieur excluent −3 et 2. Négatif ou nul : [−3 ; 2], les crochets
     fermés les prennent. » Le piège reste à faire : il faut encore voir que 2 est pris et −3
     exclu ;
   - boite8, la bonne réponse du piège et la trouvaille disent aussi quel crochet exclut.
2. **boite9, jusqu'où croire le modèle.** Le geste disait « le modèle y promet » à 130 km/h, la
   trouvaille « n'est qu'une promesse », le piège « il ne promet plus rien » à 250 km/h. Un seul
   vocabulaire désormais : juste au-delà des relevés (130 km/h), **une prévision à vérifier** ;
   loin au-delà (250, 300 km/h, route verglacée), **il ne garantit plus rien**. Changés : le
   troisième geste, la réponse « b » du piège (« Non : si loin des relevés, plus rien ne le
   garantit ») et ses trois relectures, la trouvaille « Le domaine de validité », et la règle de
   la carte. Les nombres ne changent pas.

Dans le fond, mais aucune carte n'est validée : rien n'est gelé. Essais du jeu au vert (3 484).

## 5. Pendant que Côme joue : ce que Jérôme note

Une ligne par étape, après la séance. C'est ce qui décide la validation.

| Étape | Jouée le | Accroche comprise ? | Pari | Défis du premier coup | Où il a buté | Faux, obscur ou ennuyeux | Validée ? |
|---|---|---|---|---|---|---|---|
| boite1 | | | | /3 | | | |
| boite2 | | | | /3 | | | |
| boite3 | | | | /3 | | | |
| boite4 | | | | /3 | | | |
| boite5 | | | | /3 | | | |
| boite6 | | | | /3 | | | |
| boite7 | | | | /3 | | | |
| boite8 | | | | /3 | | | |
| boite9 | | | | /3 | | | |

Un pari raté n'est pas un défaut : il est fait pour surprendre. Un défaut, c'est une accroche qu'il ne
comprend pas, un défi qu'il réussit sans comprendre, ou une phrase qu'il juge fausse.

## 6. Valider une carte

Quand Jérôme dit qu'une carte est bonne, Claude Code (ou Jérôme), dans `jeu-physique/` :

```
npm run registre -- voir boite1      # montre le fond, tel qu'il sera gelé
npm run registre -- valider boite1   # l'écrit au registre, à la date du jour
```

L'outil n'écrit que `src/registre/cartes-validees.json` et ne commite rien. Avec la scène des
ateliers, une carte de l'île y ajoute environ 300 lignes, surtout des « f(x) = … » cran par cran. Le diff de ce fichier se
relit, puis il est commité. Corriger une carte validée demande ensuite
`npm run registre -- reviser boite1 --raison "…"`.

## 7. Suivi

- 12/12 : île lancée ; relecture de Claude faite (§ 3 et § 4) ; Jérôme accepte les dix corrections,
  l'option A pour le freinage et le rythme ; corrections faites le même jour, essais au vert.
  Pas encore en ligne : elles partiront avec la PR de la branche `decouverte-boite-noire`.
  En attente : les premières séances de Côme.
- 12/12, ensuite (Jérôme : « continue plutôt », sans pousser) : le registre gèle la scène des
  ateliers du monde des fonctions (proposé par Claude, gardé par Jérôme) ; les neuf étapes
  jouées par le script d'essai ; documents d'état à jour.
- 12/12 : PR #58 fusionnée par Jérôme (`520b339`) et **en ligne** (build du jeu). Côme peut jouer
  l'île : les textes corrigés sont ceux qu'il verra et que Jérôme validera.
- 13/12 : le testeur élève joue l'île (l'appliqué) ; Jérôme demande de corriger les crochets et
  l'étape 9 (§ 4.3) ; fait le même jour, sur la branche locale `testeur-sac`, **pas encore en
  ligne** : Côme voit encore les anciens textes tant que Jérôme n'a pas demandé la mise en ligne.
