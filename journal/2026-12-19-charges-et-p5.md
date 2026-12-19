# La fin de P5 et l'île « Les charges » — 19/12/2026

**Statut :** fait sur la branche `charges-et-p5` (partie de `main` à `eb9c9ac`). `npm test` vert ; contrôle des parcours à 0 défaut ; `brique.py` vert ; les trois étapes jouées de bout en bout par `jouer_moule.py` ; captures regardées. Pas en ligne.
**Participants :** Jérôme et Claude sur claude.ai (`PROCHAINE-TRANCHE.md` du 19/12, « P5 (fin) et l'île Les charges »), Claude Code sur le PC.

## Les décisions de claude.ai et de Jérôme

- P3 (PR #92), « Mon album » (PR #90) et le tableau de bord du parent (PR #91) sont fusionnés.
- **`pousser4` sort de la première** : c'est la deuxième loi de Newton, que la décision 1 de `PREMIERE.md` laisse en terminale. Elle n'est pas construite.
- **Le champ électrique quitte l'île de l'aimant** pour une île neuve, **« Les charges »**, troisième île de L'Étincelle.

## Ce qui est fait

### A. Les deux étapes de P5 sur des îles existantes

Leurs modes sont en paquets, dans `src/ateliers/mondes/travail-et-capteur.js` (essais dans `champ-et-capteur.test.js`), branchés par `brancherLesModes` comme ceux de P3 :

- **`chaud9`, « Le fouet qui chauffe l'eau »**, mode `travail` dans le monde de la matière. C'est l'expérience de Joule :
  - un poids de 5, 10 ou 20 kg tombe de 2 m et fait tourner des palettes dans un bol isolé de 250 g, 500 g ou 1 kg d'eau ;
  - le curseur compte les chutes, de 0 à 20 ;
  - le compteur écrit W = n m g h et l'échauffement ΔT = W ÷ (m c), avec c = 4 180 J/(kg·°C). Vingt chutes de 10 kg chauffent 500 g d'eau de 1,88 °C ;
  - deux barres, le travail W et la chaleur m c ΔT, ont la même hauteur.
- **`circuit11`, « Le capteur »**, mode `pont` dans le monde du circuit. C'est le pont diviseur :
  - une pile de 5 V, R₁ = 10 kΩ et un capteur R₂, au choix une photorésistance (de la nuit au plein jour) ou une thermistance CTN (de 0 à 100 °C) ;
  - le compteur écrit R₂ et U₂ = U × R₂ ÷ (R₁ + R₂) ;
  - avec la photorésistance, la lampe du jardin s'allume au-dessus de 2,5 V ;
  - les lois des deux capteurs sont admises, aux valeurs typiques, et la fiche le dit : 100 kΩ dans le noir, 1 kΩ en plein jour ; 10 kΩ à 25 °C et B = 3 950 K.

### B. L'île « Les charges », et ce qui a bougé sur l'aimant

Seule la **queue non construite** de l'aimant a bougé : `aimant1` à `aimant8` ne bougent pas.

| Avant | Après | Où |
|---|---|---|
| `aimant9`, le transformateur | `aimant9`, inchangé | l'aimant |
| `aimant10`, « Les lignes invisibles » (le champ électrique) | **`charges1`**, construit ici | l'île des charges |
| `aimant11`, « La particule dans le couloir » | **`charges3`**, en construction (terminale) | l'île des charges |
| `aimant12`, « L'étincelle à distance » (les ondes électromagnétiques) | **`aimant10`**, à sa place, après le transformateur | l'aimant |
| l'aCreer `aimant13` du parcours (la loi de Coulomb) | **`charges2`**, « La force entre deux charges », en construction | l'île des charges |

Les endroits touchés :
- **`outils/ocean/sources/iles-physique.js`** : deux étapes retirées de l'aimant, et l'île `charges` ajoutée, telle que le brief la donne.
  - Dans `monde.js`, la boîte de L'Étincelle est élargie de 1 210 à 1 250, et les trois îles sont replacées.
  - Le catalogue, les cartes et les titres du jeu ont été **refaits par les fabriques**.
- **La carte du jeu** :
  - `aimant.suite.js` ne garde que `aimant9` et `aimant10` (les ondes électromagnétiques) ;
  - `charges.js` et `charges.suite.js` sont neufs. Les résumés de `charges1` et `charges3` sont ceux d'avant (`aimant10` et `aimant11`), mot pour mot ; celui de `charges2` est de moi ;
  - l'île a son dessin (`iles-de-l-ocean.js` : trois étoiles, un sol de roche) ;
  - le sentier de l'aimant passe à dix étoiles.
- **`notions/etapes.js`** : `aimant10` touche maintenant `ondes-electromagnetiques`. Les étapes `charges1`, `charges2` et `charges3` touchent `champ-electrique`, `loi-de-coulomb` et `charge-champ-uniforme`.
- **La loi de Coulomb sort des talons** : elle reçoit son étape. Elle passe de `talons.js` à `physique.js`, comme `tests-chimiques` le 14/12. Il reste 277 talons.
- **Le parcours de physique-chimie de première** :
  - le chapitre des champs a pour étapes `ciel6`, `charges2`, `charges1`, `aimant8` : Coulomb avant le champ, dans l'ordre du programme ;
  - l'aCreer `aimant13` est retiré ;
  - le pont « Deux champs, une même loi en 1/d² » relie `charges1` et `ciel6` ;
  - `controlerLesParcours()` donne **0 défaut**.
- **Le filet** : `git grep -nE "aimant1[0-3]"` sur `src` et `outils` ne trouve plus que des commentaires et le nouvel `aimant10` (les ondes électromagnétiques).
- **Aucune trace de joueur ne pointe vers les anciennes clés** : `aimant10` à `aimant12` n'ont jamais été jouables. Le fait `etape-en-construction` (PR #91) n'est pas encore en ligne, donc personne n'a pu les toucher.

### C. Le champ électrique, `charges1`, dans un monde neuf

**`src/ateliers/mondes/champ.js`** a deux modes :
- **`lignes`** :
  - on pose une charge +, une charge −, un dipôle + et −, ou deux + ;
  - la poudre dessine les lignes, suivies pas à pas le long de E, depuis les charges +, ou vers les − quand il n'y a pas de + ;
  - une charge d'essai de 1 nC glisse sur une ligne à 4 cm au-dessus, et la flèche montre F = qE ;
  - le champ est **calculé** par la loi de Coulomb.
- **`plaques`** : deux plaques à 4 cm, sous 100, 200 ou 400 V. Le champ est uniforme, E = U ÷ d, et presque nul hors des plaques.

Je n'ai pas réutilisé le moteur de dessin de l'aimant, que le brief permettait de reprendre : la limaille y est dessinée pour un aimant, et les lignes d'une charge se calculent mieux par Coulomb.

**La fiche** (`contenus/charges.js`, fichier neuf) a trois défis :
- **le défi d'atelier** : avec une + et une −, trouver le point où la force est parallèle aux deux charges. Il n'y en a qu'un, à mi-chemin, en x = 16 cm, et l'essai le vérifie ;
- **un nombre** : F = qE en µN ;
- **le piège** : l'électron entre les plaques, qui monte à l'opposé du champ.

### Les trois cartes (`lycee-15.js`)

Elles sont au moule de la brique, « Lycée · première », avec des dessins au cran 3. Le texte est celui du brief, mot pour mot, avec cinq écarts :
1. **Trois textes raccourcis au plus juste** pour tenir dans le moule. Les essais les refusaient :
   - le résumé de `circuit11` (178 signes pour 160) : « le cœur des capteurs » est retiré ;
   - le résumé de `charges1` (170) : « en chaque point » est retiré ;
   - la règle de `charges1` (336 pour 330) : « qu'on y place » devient « placée là », et « représente » devient « dessine ».
2. **La pastille de `circuit11` est corrigée.** « Les premiers posemètres s'en servaient » est inexact : les premiers posemètres, dans les années 1930, avaient une cellule au sélénium. La photorésistance au sulfure de cadmium ne s'est répandue qu'au début des années 1960. La pastille dit maintenant : « Vers 1960, les posemètres des photographes passent de la cellule au sélénium à la photorésistance au sulfure de cadmium, plus sensible… »
3. **Les deux autres pastilles** sont recoupées, et leur marque « [à vérifier] » est retirée : Joule, la roue à palettes, de 1845 à 1850 ; Coulomb, la balance de torsion, le mémoire de 1785. Celle de Coulomb commence maintenant par « 1785 : », pour que le pied de la carte écrive la date.
4. **Les formes** : `chaud9` prend question (L'île n'avait que pique au lycée), `circuit11` pince (annonce, voix et question étaient prises), `charges1` question.
5. **Un nom court** pour le tenon que réclame `charges1` : `force-vecteur` devient « La force, une flèche ».

### Les comptes

**583 étapes dessinées, 407 jouables, 386 cartes, 93 au moule de la brique, 55 îles.** L'Étincelle a trois îles. Le circuit et le chaud et le froid prennent deux feuilles à imprimer (13 cartes chacun) ; la planche des briques passe à 24 feuilles.

## Les essais

- **`npm test`** est vert : `commun` 57 ; appli 829, dont 7 sautés sous Windows ; jeu 4 283.
- **Le contrôle des parcours** : 0 défaut.
- **`jouer_moule.py`** (avec `PYTHONUTF8=1`) joue `chaud9`, `circuit11` et `charges1` de bout en bout. C'est le banc qui ouvre l'île des charges et joue le champ électrique : aucune étape fautive.
- **`brique.py`** connaît les trois cartes neuves : 1 566 vérifications, aucun raté.
- **`photographier_regions.py`** : L'Étincelle, en portrait et en paysage.

Un essai a dû changer pour l'île des charges : il voulait au moins sept étapes par île. Il fait maintenant une exception nommée pour cette île, ouverte avec trois étapes comme le brief le dit.

## Ce que les captures ont fait corriger

- **L'ouverture de `charges1`** montrait déjà la flèche de la force sur la charge d'essai, pointée loin de la charge : elle soufflait la forme en rayons du pari. La flèche n'apparaît qu'une fois la poudre semée.
- **L'obélisque de l'aimant** flottait seul sur un îlot : il était posé près du bout de l'ancien sentier, qui a perdu deux étoiles. Il suit maintenant le nouveau bout.
- **La carte de `circuit11`** : les deux rayons de lumière traversaient les fils du voltmètre. Le voltmètre est branché plus bas, sur les bords de R₂.
- **`photographier_regions.py` ne trouvait plus la carte** : depuis « Aujourd'hui », l'accueil n'est plus la carte. Il ouvre maintenant `#carte` directement.

Avant les captures, les essais ont fait corriger :
- le sentier de l'aimant, qui avait encore douze étoiles : le dessin de la carte plantait faute de pictogramme pour `aimant11` ;
- une réponse du piège de `charges1`, longue de plus de 70 signes ;
- l'oubli de l'île des charges dans le registre des défis (`defis-du-moule.js`).

## Une réparation : l'index du journal et l'état

La fusion de la PR #92 (le commit `57287a4`, « Merge branch 'main' into premiere-p3 ») a résolu le conflit en gardant le côté de P3. Elle a fait disparaître :
- l'entrée du 19/12 sur le tableau de bord du parent, dans `journal/README.md` ;
- sa question ouverte ;
- la ligne `parent-f1` d'`ETAT-DE-LA-PLATEFORME.md`.

Le code de la PR #91 est intact. Je les ai remises, reprises mot pour mot de `00b801e`, et j'ai marqué fusionnées `mon-album`, `parent-f1` et `premiere-p3`.

## Questions à Jérôme

1. **Valider** les trois cartes et les trois étapes : `#chaud9`, `#circuit11`, `#charges1` pour jouer, `#brique-<étape>` pour la carte.
2. **La loi de Coulomb (`charges2`)** : la construire bientôt ou la laisser en préparation ? Elle se construirait dans le même monde du champ, en peu de temps : deux charges, la force mesurée à la balance de torsion, la loi en 1 ÷ r². Mais la pastille de Coulomb (1785) est déjà sur `charges1`. Si `charges2` est construite, il faudra lui en trouver une autre, ou faire passer celle-là sur `charges2` et en donner une neuve au champ (Faraday et ses lignes de force, par exemple).
3. **L'île des charges n'a que trois étapes.** Les suites naturelles (le potentiel et le condensateur, le théorème de Gauss) sont du supérieur sur la carte des notions. Faut-il lui donner plus tard des étapes du collège ou du primaire, comme le ballon frotté (`aimant1`) ? `aimant1` resterait sur l'aimant, puisqu'on ne renomme pas une étape construite.

## Pour claude.ai

- **Trois textes du brief dépassaient le moule** (voir « Les trois cartes », écart 1). Je les ai raccourcis au plus juste, et la version courte est à relire.
- **La pastille de `circuit11`** était inexacte, et elle est corrigée (écart 2).
