# La première, P4b : la chimie, mesurer et transformer — 18/12/2026

**Statut :** fait sur la branche `premiere-p4b` (partie de `main` à `e4fe475`). `npm test` vert ; `brique.py` vert ; captures regardées. Pas en ligne.
**Participants :** Jérôme et Claude sur claude.ai (`PROCHAINE-TRANCHE.md`, version du 18/12 à 14 h 15), Claude Code sur le PC.

## Les décisions de Jérôme et de claude.ai

- « La chimie au propre » est fusionnée (PR #86 et #87) ; la 3D et le réglage à parts égales sont validés.
- Le curseur de `carbone3` est considéré comme réglé (non reproduit).
- La tranche : **P4b**, les sept étapes qui restent de la chimie de première, en deux blocs, sans monde neuf.

## Ce qui est fait

### Six modes dans le monde de la mole, sans monde neuf

Les six modes sont dans `src/ateliers/mondes/transformations.js`, avec son essai (`transformations.test.js`). Ils sont branchés dans `mole.js`, comme `molecules.js` l'est dans le monde de l'atome :

- `avancement` (`douzaine7`) : le tableau d'avancement de 2 H₂ + O₂ donne 2 H₂O. Le départ se choisit parmi 3 H₂ et 1 O₂, 2 et 2, ou 4 et 2. Le curseur fait avancer x de 0 à 2 mol, par 0,1 mol. Au-delà de x max, la quantité devenue négative s'écrit en rouge : impossible.
- `volume` (`douzaine10`) : un ballon de H₂, O₂ ou CO₂, de 0 à 48 L, à 20 °C, 0 °C ou 100 °C. Le compteur donne n = V ÷ Vm et la masse m = n × M.
- `titrage` (`douzaine8`), avec **la burette** : 10 mL d'acide chlorhydrique (bécher A, B ou C) et de la soude à 0,10 mol/L, versée de 0 à 20 mL par 0,5 mL. Le bleu de bromothymol est jaune avant l'équivalence, vert pile à l'équivalence (12, 8 ou 15 mL), bleu après. Deux barres montrent l'acide restant et la soude en trop.
- `couple` (`chou8`) : **la même burette** verse de la soude, dose par dose, dans l'acide éthanoïque ou l'ion ammonium. Chaque dose change un acide en sa base conjuguée ; les dix particules sont comptées.
- `demi` (`rouille7`, et `rouille6`) : deux demi-équations (Zn et Cu²⁺, Cu et Ag⁺, Al et Cu²⁺). Le curseur essaie les multiplicateurs de chacune, de 1 à 3 (neuf essais). Les électrons cédés par le réducteur et captés par l'oxydant sont dessinés en points. Quand ils sont autant, ils s'annulent et l'équation complète s'écrit.
- `carburant` (`vite7`), avec **les barres d'énergie** : l'énergie par kilogramme (ou par litre) de l'essence, du bois sec et de l'hydrogène, et E = m × Pc d'une quantité de 0 à 10 kg (ou L).

La burette et les barres sont des dessins du canevas, pas des composants Svelte. `ARCHITECTURE.md` le dit.

### Les sept cartes et les sept fiches

- **Les sept cartes** sont dans `outils/ocean/sources/lycee-13.js`, au moule de la brique, « Lycée · première ». Le résumé, l'adresse, la règle, la formule et la pastille sont ceux du brief, mot pour mot. Les dessins sont au cran 3.
- **Les sept fiches** sont dans `contenus/douzaine.js`, `rouille.js`, `chou.js` et `vite.js`. Chacune a un défi d'atelier, un défi nombre, un défi ranger ou un défi choix, et « Le piège » là où le brief le demande. L'origine des valeurs est dite dans chaque fiche :
  - on admet l'équation ajustée et les couples donnés ;
  - le volume à l'équivalence est **lu** sur la burette, la concentration **calculée** (la calculatrice est proposée dans ce défi) ;
  - les pouvoirs calorifiques sont ceux des tables, arrondis.
- **Les sept étapes se jouent**, cachées aux enfants. Elles sont inscrites dans `FICHES_DU_LYCEE` ; elles ne figurent que dans les parcours de première, en préparation, donc elles sont cachées d'office. Vingt-trois étapes sont cachées en tout.

### Le reste

- **La carte du jeu** : les résumés écrits avec la carte, tels quels, sont passés des `.suite.js` aux `.js`, avec sept pictogrammes. `douzaine.suite.js` n'a plus de résumé.
- **La carte des notions** :
  - `titrage` passe des instruments aux **opérations**, et `oxydant-reducteur` des objets aux **lois**, comme le brief le dit. Les cinq autres natures étaient déjà justes.
  - Trois noms courts sont ajoutés pour les tenons : « Le couple acide-base », « Le classement des métaux » (réclamé par `rouille6`), « Exothermique ou endothermique » (réclamé par `vite7`).
- **Le matériel** : les sept « à refaire » ont leur entrée dans `experiences/materiel.js`, dont quatre avec un adulte (l'eau très chaude, le vinaigre et le bicarbonate). Il y a trois objets neufs : un paquet de biscuits, du papier d'aluminium, une cuillère en argent.
- **Les comptes** : **397 étapes jouables, 376 cartes, 83 au moule de la brique**. La planche a vingt et une feuilles, la dernière avec trois briques. La douzaine et Le chou rouge prennent maintenant deux feuilles à imprimer.

## Les essais

- `npm test` vert : `commun` 57 ; appli 816, dont 7 sautés sous Windows ; jeu 4 202.
- `brique.py` : 1 446 vérifications, aucun raté, sur un `npm run build` fait après la dernière retouche.
- **Un aveu sur la tranche précédente.** `brique.py`, sans l'option `--dev`, sert le jeu assemblé (`dist/`) tel quel, sans le reconstruire. Le passage de « la chimie au propre » a donc vérifié l'assemblage de P4a, du 18/12 à 9 h 38 : ni la 3D, ni les espaces fines. Ses 1 362 vérifications étaient vertes, mais sur l'ancien jeu. Ce passage-ci repart d'un `npm run build` frais. `brique.py` connaît maintenant les cartes en volume : pour `carbone2`, `carbone3` et `carbone5`, il vérifie les boules de la molécule au recto et le dessin plat de la vignette.

## Les captures, regardées

- `essais/captures/p4b-<étape>-0-ouverture.png`, `…-1/2/3-geste.png` et `…-4-defi1.png` : les sept étapes, le curseur amené là où il dit quelque chose. Par exemple le vert à 12 mL, x max = 1 mol, Cu + 2 Ag⁺, 4 kg d'essence.
- `essais/vues/brique-douzaine7…vite7-recto/verso/vignette.png` : les sept cartes.

Elles ont fait corriger sept choses :

1. **Le tableau d'avancement** : à x = 0, la barre du dihydrogène cachait le « 3 » de la ligne du moment. Le tableau remonte et les barres rapetissent.
2. **Les demi-équations** : « 1 e⁻ » s'écrit maintenant « e⁻ ». La somme est remontée, elle touchait le nom du curseur.
3. **La flamme des carburants** ressemblait à une feuille : c'est une goutte, ronde en bas et pointue en haut.
4. **La marmite de l'ouverture de `vite7`** avait une bande noire, parce que le contour était rempli. C'est maintenant un trait.
5. **Les traits du dessin de la carte `rouille7`** barraient « ²⁺ + » au lieu des électrons. Ils barrent maintenant les deux « 2 e⁻ ».
6. **Les coupures de ligne au milieu d'une mesure.** Le résumé de `douzaine10` se coupait entre « 25 » et « °C ». La phrase « à essayer ce soir » coupait « 1 000 » en deux : elle dit maintenant « mille ». Dans les textes des cartes de ce lot, une espace insécable relie maintenant un nombre à son unité (voir « Pour claude.ai »).
7. **Le résumé de `douzaine8`** dépasse la cible : voir « Pour claude.ai ».

Ce qui va : aucune figure d'ouverture ne donne la réponse du pari.
- Pour `vite7`, c'est un dessin neutre (trois sacs d'un kilogramme et la marmite) : les barres d'énergie auraient répondu.
- Pour `douzaine10`, le ballon de dihydrogène seul ne dit rien des deux autres.
- Pour `rouille6`, l'ion cuivre approche du clou, sans électrons encore.

## Les décisions prises parce que le brief ne les disait pas

1. **`rouille6` a un atelier.** Une étape du lycée se joue à l'atelier, avec un défi d'atelier : c'est la décision de Jérôme du 8 décembre, et l'essai la vérifie. Le brief n'en donnait pas pour `rouille6`. L'atelier des demi-équations écrit donc les rôles (« Cu, réducteur, cède » ; « Ag⁺, oxydant, capte »). Le défi d'atelier demande l'échange où le cuivre métal est le réducteur, ce qui est justement le piège de l'étape. Les trois défis : l'atelier, le classement des trois métaux (ranger), et le piège.
2. **Une clé de réglage est commune à tous les mondes.** Ma première clé, `melange`, écrasait celle du monde de la matière et cassait `tri7`. Elle s'appelle `reactifs`. Un nom de valeur fait au plus 14 signes : « l'acide éthanoïque » est devenu « le vinaigre ».
3. **Le volume molaire du monde est celui de 20 °C, 24,0 L/mol**, pas celui de 25 °C (24,5). Voir « Pour claude.ai ».
4. **L'électron s'écrit droit** dans les deux formules de la rouille (`\mathrm{e}^-`), comme un symbole. Le brief l'écrivait en italique.
5. **Les formes d'humour.** La douzaine avait déjà sept formes sur neuf au lycée, et l'essai interdit deux fois la même forme dans une île à un même niveau.
   - `douzaine7` prend annonce, `douzaine8` histoire et `douzaine10` défi : ce dernier est déjà pris par `douzaine1`, mais au collège.
   - `rouille6` prend voix, `rouille7` défi, `chou8` annonce (la seule forme libre du chou rouge) et `vite7` chiffre.
   - La compétence, la forme et la phrase sont de moi, sans aucune référence.
6. **Le dessin de la carte `douzaine7`** nomme ses lignes « départ, cours, fin » (un mot par étiquette, au cran 3), et non « initial, en cours, final ».
7. **Les phrases d'humour, recoupées** :
   - un kilogramme d'hydrogène porte à ébullition environ 360 L d'eau partie de 20 °C (120 MJ ÷ 335 kJ) et occupe plus de dix mètres cubes à la pression de l'air (500 mol × 24 L) ;
   - avant 1830, l'argent des pièces se dosait par coupellation ; la méthode de Gay-Lussac (publiée en 1832) a mis les essayeurs d'accord.

## Pour claude.ai

- **Le résumé de `douzaine8` fait 166 signes** pour une cible de 160. Je l'ai gardé mot pour mot, et admis nommément dans `brique.test.js`. Une version plus courte possible : « Pour trouver une concentration inconnue, on verse goutte à goutte un réactif connu jusqu'à l'équivalence, où les deux sont en proportions exactes. »
- **« Environ 24 L à 25 °C »** (résumé et règle de `douzaine10`) : à 25 °C, Vm vaut 24,5 L/mol ; 24,0 est la valeur de 20 °C. Le monde dit 24,0 à 20 °C. Correction possible : « environ 24 L à 20 °C », ou « 24,5 L à 25 °C ».
- **Une espace insécable entre un nombre et son unité, pour toutes les cartes.** « 24 L », « 25 °C », « 120 MJ » ne doivent pas se couper en fin de ligne, et pourtant les sources écrivent une espace ordinaire. Je l'ai réglé pour les sept cartes de ce lot, dans `lycee-13.js`. La même règle irait dans la fabrique (`aLaFrancaise`), pour toutes les cartes, comme les espaces fines de la tranche précédente.
- **La pastille de `douzaine8`** (« Gay-Lussac met au point le titrage de précision à la burette vers 1824, pour contrôler la pureté de l'argent ») mêle deux dates. La burette est décrite par Gay-Lussac vers 1824, pour doser le chlore et les bases. Sa méthode de dosage de l'argent par voie humide est de 1830 à 1832. Correction possible : « Gay-Lussac décrit la burette en 1824 ; en 1832, il dose ainsi l'argent des monnaies. »
- **La pastille de `rouille6`** (« Lavoisier nomme l'oxydation en 1777 ») : en 1777, Lavoisier explique la combustion par l'oxygène. Les mots « oxyde » et « oxydation » viennent de la *Méthode de nomenclature chimique* de 1787. Correction possible : « Lavoisier explique en 1777 combustion et calcination par l'oxygène ; qu'il s'agisse d'un échange d'électrons ne se comprendra qu'après leur découverte, en 1897. »
- Les autres pastilles tiennent : De Donder et l'avancement, années 1920 ; Avogadro, 1811 ; Nernst, 1889 ; Brønsted et Lowry, 1923 ; Lavoisier et Laplace, le calorimètre à glace, 1783.

## Questions à Jérôme

1. **Valider** les sept cartes et les sept étapes sur le PC : `#douzaine7`, `#douzaine8`, `#douzaine10`, `#rouille6`, `#rouille7`, `#chou8`, `#vite7`. En particulier la burette qui vire au vert, les demi-équations qui s'additionnent, et les barres d'énergie.
2. **Les cinq remarques pour claude.ai** ci-dessus : un résumé trop long, le volume molaire à 25 °C, l'espace insécable entre un nombre et son unité, deux pastilles à préciser.
3. **La chimie de première est finie.** La suite que conseille claude.ai est l'écran « Aujourd'hui » (V2-C). Les autres possibilités sont P3 ou P5.
