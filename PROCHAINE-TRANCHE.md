# PROCHAINE TRANCHE — L'entraînement de 4e, lot 1 : les puissances, et le chapitre du moment

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code (qui construit). Écrit par claude.ai le 23/12/2026, depuis `main` à `2968a60`. « Lis PROCHAINE-TRANCHE.md et fais-le ». Le plan d'ensemble est dans `ENTRAINEMENT-4E-MATHS.md`, à verser au dépôt avec cette branche. Rien en ligne sans l'accord de Jérôme.*

*(Posé dans le clone par Jérôme le 23/12, fait par Claude Code le même jour sur la branche `4e-puissances`, avec ses deux choix (« à l'envers » depuis une puissance de 10 seulement ; « deux rangs » entre voisins de mille seulement). Le bilan, les écarts et les questions : `journal/2026-12-23-4e-puissances.md`. Écarts : le bloc du parent est sous le tableau de bord ; boite6 a quatre gestes (le moule en permettait trois) et le geste n'offre que quatre fonctions, sans 2x + 1 (un réglage a quatre valeurs au plus). La version précédente de ce fichier : `git show 2968a60:PROCHAINE-TRANCHE.md`.)*

## Où on en est

La PR #109 (le tableau de valeurs, les finitions de l'arcade) est fusionnée et relue : 875 essais relancés par claude.ai sur les dossiers touchés, tous verts. Les réponses à ses questions :

1. **Changer de fonction** : claude.ai avait écrit que ce réglage était « déjà là » ; il ne l'était dans aucune étape. C'est la partie D.
2. **Le tableau dans les défis** : on le laisse. Une ligne n'apparaît que si l'élève a essayé ce x.
3. **À côté du repère sur ordinateur** : pas maintenant ; à voir avec la mise en page des étapes.
4. **Quatre décimales** avant de passer en fraction : on garde, on regardera avec Côme.
5. **Milieu et centre de gravité dans l'arcade** : non. L'arcade reste aux entiers.
6. L'arcade reste hors de la page du parent, et le record de l'ancienne appli n'est pas repris.

Les réponses 2, 3, 4 et 6 sont des choix par défaut de claude.ai : Jérôme peut les changer.

## Pourquoi maintenant

Saul a commencé **les puissances** en classe et vient de finir **Pythagore**. Son entraînement doit suivre sa classe : les puissances au centre, Pythagore en rappel. Le brief suit le cours de son professeur, que claude.ai a lu. **Le dépôt est public : ni le PDF du cours, ni le nom du professeur n'y entrent.**

**Décidé par Jérôme (23/12)** : le chapitre du moment se choisit sur la page du parent. Les réponses arrondies seront permises pour le cosinus seulement (pas dans ce lot).

## PARTIE A — Le chapitre du moment

**1. Cinq chapitres, bâtis d'abord avec les gabarits existants** (`seance/programmes.js`), pour la 4e seule :

| Clé | Nom | Compétences |
|---|---|---|
| `4e-puissances` | les puissances | les dix de la partie B, dans son ordre |
| `4e-litteral` | le calcul littéral | `lit-valeur`, `lit-reduire`, `lit-developper` |
| `4e-equations` | les équations | `eq-premier-degre`, `eq-deux-membres` |
| `4e-proportions` | la proportionnalité | `prop-quatrieme`, `prop-pourcentage` |
| `4e-triangles` | Pythagore | `pyth-hypotenuse`, `pyth-cote`, `pyth-reciproque` |

`quatrieme` garde sa clé et ses 14 compétences ; la 3e s'en sert comme avant. Une compétence est donc maintenant dans deux programmes : retirer les doublons de `TOUTES_LES_COMPETENCES`, et vérifier tout ce qui appelle `programmeDuGabarit`, qui ne rend que le premier.

**2. Le réglage du parent.** Pour un élève de 4e, chaque chapitre a trois états : **pas encore**, **en ce moment** (un seul), **vu en classe**. Le réglage suit le chemin de `lectureAVoixHaute` : `parent.html`, `parent.js`, une route dans `serveur.js`, la lecture de l'hôte (`lib/hote.js`), gardée pour le hors-ligne. Une valeur inconnue est ignorée.

**3. La séance : 7 exercices du chapitre, 3 rappels.** Les rappels viennent des chapitres « vus en classe ». L'engin choisit dans chaque groupe avec ses règles d'aujourd'hui (poids, espacement, nombres neufs). Les rappels sont répartis dans la séance, pas tous à la fin. Sans chapitre « vu », les dix viennent du chapitre du moment.

**4. Sans réglage, rien ne change** : la 4e garde le programme `quatrieme`.

**5. Pas de porte à franchir.** Le chapitre choisi est ouvert en entier, même si Saul n'a pas traversé les étapes de l'océan : sa classe l'a enseigné. « Aujourd'hui » peut lui proposer comme découverte la prochaine étape de l'île « Géants et minuscules », sans l'imposer.

## PARTIE B — Les puissances

Dix compétences, dans l'ordre du cours. Cinq existent ; cinq sont à écrire, au moule de `quatrieme.js` (tirage, erreurs nommées, messages, messages de chasse, libellés, démarches quand la réponse est un nombre).

| | Compétence | Exemple → réponse | Erreurs nommées |
|---|---|---|---|
| | `pui-valeur` | existe | |
| **neuf** | `pui-base-negative` | (−2)⁵ → **−32** ; (−3)⁴ → **81** ; −3⁴ → **−81** | le signe ; la base multipliée par l'exposant (−10) ; −3⁴ lu (−3)⁴ |
| **neuf** | `pui-petits-exposants` | 7⁰ → **1** ; 5¹ → **5** ; 2⁻³ → **1/8** | 7⁰ pris pour 0, ou pour 7 ; 5¹ pris pour 1 ; 2⁻³ pris pour −8, ou pour −6 |
| | `pui-dix-negatif` | existe | |
| | `pui-produit`, `pui-quotient` | existent | |
| **neuf** | `pui-puissance` | (10²)³ = 10^☐ → **6** | exposants ajoutés : 5 ; 2 élevé à la puissance 3 : 8 |
| **neuf** | `pui-prefixe` | 1 µg = 10^☐ g → **−6** ; 2 Go = ☐ Mo → **2 000** | le signe : 6 ; le préfixe voisin : −3 ; deux rangs de préfixe au lieu d'un : 2 000 000 |
| | `pui-scientifique` | existe (l'exposant seul) | |
| **neuf** | `pui-sci-ecrire` | 45 000 = ☐ × 10^☐ → **4,5 et 4** ; 0,45 × 10³ → **4,5 et 2** | égal, mais pas scientifique : 45 et 3, 0,45 et 5 ; la virgule compensée à l'envers : 4,5 et 4 |

Précisions :

- **`pui-puissance`** : ne pas tirer n = p = 2, où ajouter et multiplier donnent 4 tous les deux. Plus largement, aucune erreur ne doit valoir la bonne réponse.
- **`pui-prefixe`** : de giga à nano seulement, ceux que le cours demande de connaître : giga, méga, kilo, hecto, déca, déci, centi, milli, micro, nano.
- **`pui-sci-ecrire`** : deux cases, « ☐ × 10^☐ », donc une écriture de plus dans `SaisieMath` et `latexDe`, à côté de « affine ». La mantisse s'affiche en décimal (4,5), jamais en fraction (9/2). « 45 × 10³ » a la bonne valeur : le message le dit (« C'est bien égal, mais le premier nombre doit être entre 1 et 10, 10 exclu »).
- **Les mots des messages** : `pui-valeur` dit « 2 multiplié par lui-même 5 fois ». Au sens strict, cela ferait six facteurs. Écrire « un produit de 5 facteurs égaux à 2 », le mot du cours. Seul le texte change.

**La virgule qui glisse**, la figure interactive de `pui-sci-ecrire`. Le nombre est écrit en grands chiffres ; on tire la virgule du doigt ou aux flèches, et de petits arcs marquent chaque rang franchi. **Elle n'écrit pas l'exposant** : l'élève compte les arcs et choisit le signe. Elle reprend l'idée du mode `valise` (`ateliers/mondes/puissances.js`), dans un composant léger et réutilisable.

**L'étape `geants6`, « Empiler les exposants »**, enseigne les règles de calcul que ce cours contient, mais le parcours de 4e ne la propose pas. L'ajouter au chapitre « Les puissances » de `quatrieme-maths.js`, avec la notion `regles-puissances`. Elle ne montre aujourd'hui que le produit : dire au journal s'il faut y ajouter le quotient et la puissance d'une puissance.

## PARTIE C — Pythagore en rappel

Un gabarit neuf, **`pyth-reciproque`** : un triangle de côtés 6, 8 et 11 ; écrire le carré du plus grand côté, puis la somme des carrés des deux autres → **121 et 100**. La correction conclut : « différents, donc le triangle n'est pas rectangle ». Tirer à peu près autant de triangles rectangles (7, 24, 25) que non rectangles. Erreurs : les longueurs ajoutées au lieu des carrés (11 et 14) ; le plus grand côté mis dans la somme.

## PARTIE D — Changer de fonction dans le tableau de valeurs (Côme)

Ajouter à **boite6** un quatrième geste, « **Une fonction, deux visages** » : le mode `portrait` avec la courbe, et le réglage `machine` offert à l'élève avec des noms : « 2x + 1 » (1), « x² » (2), « 1/x » (4), « x³ » (5), « √x » (6). Pas la machine 3, qui n'a pas de recette. Départ sur x². Le tableau se recalcule à chaque changement, par `garder`, qui existe déjà.

Le texte du geste invite à comparer : lâcher −2, 0 et 2 sur x², puis passer à x³ et à 1/x, et lire dans le tableau ce qui change (le signe) et ce qui disparaît (l'image de 0). Le reste de boite6 ne bouge pas. Si les fenêtres des machines font perdre trop de points au passage, le dire au journal.

## Ce qu'on ne fait pas

Les autres gabarits du plan ; les figures de triangles ; l'arrondi du cosinus ; aucune modification d'un identifiant ou d'une réponse attendue existante.

## La vérification

- Chaque gabarit neuf sur 600 tirages : attendu recalculé par un autre chemin, aucune erreur égale à la bonne réponse, messages présents. Puis Giac sur des tirages.
- Le vrai serveur, données jetables : un élève de 4e **sans réglage** retrouve la séance d'aujourd'hui ; avec « les puissances en ce moment, Pythagore vu », une séance compte 7 et 3 ; le réglage tient hors ligne ; un élève de 3e et un de 2nde ne voient aucun changement.
- Partie D, sur la vraie étape boite6, à 390 px : poser trois points sur x², changer de fonction, voir le tableau et la courbe suivre ; « — » pour 1/x en 0.
- La progression déjà gagnée sur les cinq `pui-*` existants est gardée.
- La virgule qui glisse au doigt et au clavier, à 390 px, avec captures. `npm test` vert.

## Les règles (rappel)

Clés, compétences et codes d'erreur : on ajoute, on ne renomme jamais. Giac vérifie. Pas de score, de verrou, de chrono. Hors ligne. Commentaires en français. Dater par `git log`. Jamais les comptes des enfants. Une branche, un journal, une PR.

## Le journal

`journal/2026-12-??-4e-puissances.md` : où vit le réglage, comment se compose le 7 + 3, ce qui a changé autour de `programmeDuGabarit`, ce que devient le tableau quand on change de fonction, les écarts au brief, et tes questions.
