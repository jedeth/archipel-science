# Ligne « les arts du feu » (les métaux, le verre, la chaux, la céramique) — bases du parcours de découverte

Rédigé le 20 novembre 2026 par Claude (interface web), sur la branche `conception-claude-web`, à la demande de Jérôme.
État : **proposition, à valider par Jérôme**. Ce document ne contient aucun code et n'en autorise aucun.
Il prolonge `ATELIER-ET-IDEE.md` (section 3.7) et `LIGNE-OPTIQUE.md` (section 8), et complète `LIGNE-CHIMIE-EAU.md`, sans les modifier.

## Décision de Jérôme, le 20 novembre 2026

Écrire d'abord « les arts du feu », avant d'élargir la recherche historique hors d'Europe.

## À reporter dans les documents de référence, si la ligne est retenue

Ce document n'a touché à aucun d'eux. Voici ce qu'il faudrait y écrire.

- **`CARTE.md`** : une ligne de sept épisodes (section 3) ; quinze jonctions (section 8.1) ; la porte fermée « La balance », appelée par É4, C2 et C4, s'ouvre par cette ligne.
- **`CADRAGE.md`** : seconde ligne sans forces, après l'optique : l'étape « flèches » de la matrice y tombe aussi (section 4).
- **`VUE-D-ENSEMBLE.md`** : un tableau pour la ligne.
- **`PASTILLES-ETYMOLOGIQUES.md`** : les mots de la section 10, dont aucun n'est encore vérifié.

---

## 1. À quoi sert ce document

Jérôme a demandé que l'histoire des techniques entre dans le projet, et il a cité deux domaines : la métallurgie, et la chimie avec les transformations de la matière « mises à jour au fur et à mesure ». La ligne de l'eau aborde la chimie par les atomes que l'on compte. Celle-ci l'aborde par l'autre bout : des ateliers qui transforment la matière depuis des millénaires, sans théorie, et l'instrument qui en a fait une science, la balance.

## 2. Le pari de la ligne

**Le four transforme, la balance compte.** Dans chaque épisode, le joueur pèse avant et pèse après. Tout le calcul est fait de proportions et de pourcentages.

**Les ateliers savaient faire avant que quiconque sache expliquer.** On coule du bronze depuis plus de cinq mille ans. On sait pourquoi le fer devient acier depuis 1786.

**Une théorie d'atelier, fausse et utile.** Le phlogistique expliquait bien le travail du fondeur. C'est le pendant, en chimie, du calorique de la ligne de la chaleur : un fluide logique, qui n'existait pas. La balance le défait.

**La rencontre, encore.** La porcelaine d'Europe naît en 1708 d'un mathématicien-physicien, d'un apothicaire et de mineurs. C'est la lecture retenue par Jérôme : ni la technique d'abord, ni l'idée d'abord.

**Ce que la ligne laisse dehors.** Elle s'en tient aux matériaux de la maison et du chantier : métal, verre, chaux, terre cuite. Les usages militaires et les préparations dangereuses n'y figurent pas ; elle n'en a pas besoin. Aucune manipulation réelle n'est proposée : tout se fait à l'écran.

## 3. Le fil de la découverte

| Épisode | Accroche | Question de départ | Ce que le joueur découvre | Geste de calcul | L'atelier |
|---|---|---|---|---|---|
| A1. Deux métaux mous, un métal dur | l'âge du bronze | Que change la proportion ? | trois recettes, trois usages : l'outil, la cloche, le miroir | un pourcentage | le fondeur de cloches |
| A2. La pierre qui devient métal | Venise, 1540 ; Bâle, 1556 | Le métal pèse-t-il plus que sa pierre ? | 1,43 kg d'oxyde pour 1 kg de fer ; où passe le reste ? | une proportion | la mine et le fourneau |
| A3. Le sable qui devient verre | Rome, puis Murano | Pourquoi trois ingrédients ? | ce qui forme le verre, ce qui le fait fondre, ce qui le rend durable | des parts qui font 100 | le verrier |
| A4. La pierre qui perd du poids | Édimbourg, 1754-1756 | Qu'est-ce qui s'en va ? | 100 g de craie donnent 56 g de chaux ; les 44 g manquants sont un gaz | une soustraction, une proportion | le four à chaux |
| A5. Le feu a-t-il un poids ? (enquête) | de 1630 à 1774 | Un métal chauffé perd-il quelque chose ? | il gagne du poids : il a pris de l'air | une proportion | le fondeur, puis la balance |
| A6. Le potier qui mesure le feu | Angleterre, 1782 | Comment mesurer une chaleur qui ferait fondre le thermomètre ? | l'argile rétrécit ; une échelle, et son erreur | une fonction affine | le four du potier |
| A7. Un peu de charbon dans le fer | Paris, 1722 et 1786 | Qu'est-ce qui distingue le fer, l'acier et la fonte ? | quelques grammes de carbone par kilogramme | des pour-mille | la forge |

Tous les nombres de ce document ont été calculés avec python3 le 20 novembre 2026, à partir des masses atomiques admises.

## 4. La matrice à l'épreuve des arts du feu

| Étape de la matrice | Verdict | Ce qui change |
|---|---|---|
| Accroche, dispositif, échauffement, pari | tiennent | A5 est un épisode d'enquête |
| Manipulation | tient, nature nouvelle | **peser avant, chauffer, peser après** |
| Flèches | **ne s'applique pas** | pas de force ici ; comme en optique, l'étape tombe |
| Formule, défi, trouvaille, carte, porte | tiennent | la « formule » est souvent une proportion en mots |
| L'atelier | natif | l'atelier est ici le sujet même de l'épisode |

**Les trois vues liées** deviennent : le four, la balance, la proportion.

**Les modèles en boules de la ligne de l'eau** resservent dans A4 et A5 : la craie perd un groupe de trois boules, l'étain en gagne deux. Le joueur voit pourquoi la balance bouge.

**Giac** : des proportions et des pourcentages. Son rôle est mince, comme dans la ligne de l'eau.

## 5. Ce que la ligne demande de nouveau

- **Une balance à l'écran**, précise, que l'on tare. C'est l'instrument que la carte attendait : la porte « La balance » est appelée par trois épisodes déjà écrits.
- **Un four fermé**, dont on ne voit que ce qui entre et ce qui sort.

Ce que le modèle fait croire, et qu'il faudra dire :

- les minerais réels sont des mélanges ; les proportions de la ligne valent pour un corps pur ;
- les recettes d'atelier variaient d'un lieu et d'un siècle à l'autre ;
- un four est un lieu dangereux : la ligne montre des gestes de métier, elle n'invite pas à les refaire.

## 6. Épisode par épisode

### A1 — Deux métaux mous, un métal dur

- **Accroche** : on coule du bronze depuis le quatrième millénaire avant notre ère en Eurasie occidentale, depuis le deuxième en Chine. Le cuivre est mou, l'étain aussi ; leur alliage est plus dur que chacun d'eux.
- **L'atelier** : le fondeur de cloches. Il sait qu'une cloche plus riche en étain sonne plus longtemps.
- **Dispositif** : deux tas de métal, une balance, un creuset fermé ; trois objets à obtenir.
- **Échauffement** : (1) on mélange 3 verres de sirop et 9 verres d'eau : quelle part du mélange est du sirop ? ; (2) une cloche pèse 10 kg et contient 22 % d'étain : quelle masse d'étain ? ; (3) on frappe une cloche, puis une casserole : laquelle sonne le plus longtemps ? (question qui sème l'idée).
- **Pari** : on augmente la part d'étain. Le métal devient-il plus mou, plus dur et plus cassant, ou reste-t-il le même ?
- **Manipulation** : trois recettes pour 10 kg. L'outil : 8,8 kg de cuivre et 1,2 kg d'étain. La cloche : 7,8 kg et 2,2 kg. Le miroir : 6,7 kg et 3,3 kg, un métal blanc, brillant et cassant.
- **Formule** : une part, c'est une masse divisée par la masse totale.
- **Défi** : le miroir du télescope de Newton est fait de six parts de cuivre pour deux d'étain. Quel est son pourcentage d'étain ? (25 %.)
- **Trouvaille** : alliage, proportion. Le mot « bronze » vient d'un mot italien qui désignait le métal des cloches (à vérifier).
- **Porte** : « Le cuivre et l'étain ne se ramassent pas tels quels. D'où viennent-ils ? »

### A2 — La pierre qui devient métal

- **Accroche** : Venise, 1540 : Vannoccio Biringuccio publie la *Pirotechnia*, en italien, pour les gens de métier. Bâle, 1556 : le *De re metallica* de Georg Agricola décrit les mines, les fourneaux et l'essai des minerais.
- **L'atelier** : l'essayeur. Il pèse un échantillon de minerai, en tire le métal, et pèse encore. Ses livrets sont une première étape vers l'analyse chimique par la mesure.
- **Dispositif** : une pierre rouge (un oxyde de fer), du charbon de bois, le four fermé, la balance.
- **Échauffement** : (1) dans 10 kg de bronze d'outil, il y a 1,2 kg d'étain : et dans 5 kg ? ; (2) on presse 10 kg d'oranges et on obtient 4 kg de jus : quelle part de la masse est du jus ? ; (3) un clou laissé dehors devient rouge et friable : a-t-il gagné ou perdu de la matière ? (question qui sème l'idée).
- **Pari** : le métal qui sort du four pèse-t-il plus, autant, ou moins que la pierre qui y est entrée ?
- **Manipulation** : 1,43 kg d'oxyde donne 1 kg de fer : le fer fait 70 % de la masse de la pierre. Pour une pierre verte de cuivre, 57,5 %.
- **Formule** : le rendement est une proportion ; le joueur calcule la masse de pierre qu'il faut pour 5 kg de fer.
- **La question ouverte** : 0,43 kg a disparu, et le charbon aussi. Où sont-ils passés ? L'épisode ne répond pas : il prépare A4 et A5.
- **Trouvaille** : minerai, métal, rendement.
- **Carte** : le traducteur moderne du *De re metallica* écrit que la chimie vient de trois sources : l'alchimie, la médecine et la métallurgie.
- **Porte** : « Le feu ne fait pas que des métaux. Que fait-il du sable ? »

### A3 — Le sable qui devient verre

- **Accroche** : les verriers romains fondent du sable avec un sel venu d'un lac asséché d'Égypte, le natron. Plus tard, on le remplace par des cendres de plantes.
- **L'atelier** : le verrier. Il ne sait pas ce qu'est un atome ; il sait que sans le sel le sable ne fond pas, et que sans chaux le verre se défait dans l'eau.
- **Dispositif** : trois ingrédients, la balance, le four ; on retire un ingrédient à la fois.
- **Échauffement** : (1) une recette demande 7 parts de farine, 2 parts d'eau et 1 part de beurre : quel pourcentage de farine ? ; (2) dans l'épisode A1, que devient le bronze quand on augmente la part d'étain ? ; (3) on laisse un morceau de sucre dans l'eau, puis un caillou : lequel disparaît ?
- **Pari** : on fait un verre sans chaux, avec le sable et le sel seulement. Est-il plus beau, identique, ou se défait-il dans l'eau ?
- **Manipulation** : sans le sel, le sable ne fond pas à la chaleur du four. Sans la chaux, le verre se dissout peu à peu. Chaque ingrédient a un rôle : former, faire fondre, rendre durable.
- **Formule** : des parts qui font 100. Les proportions exactes sont à vérifier avant d'être affichées.
- **Trouvaille** : silice, fondant, verre. Jonction : le verre incolore de Murano, les lunettes, la lunette de Galilée, les thermomètres.
- **Carte** : dans le monde islamique, les verriers reviennent aux cendres de plantes ; en Chine, sous les Han, on fait un verre au plomb et au baryum.
- **Porte** : « La chaux rend le verre durable. D'où vient la chaux ? »

### A4 — La pierre qui perd du poids

- **Accroche** : Édimbourg, 1754. Joseph Black, étudiant en médecine, chauffe une poudre blanche et la pèse : elle a perdu plus de la moitié de son poids. Il publie en 1756. C'est le Black de la chaleur latente, dans la ligne de la chaleur.
- **L'atelier** : le four à chaux, connu des bâtisseurs romains. On y cuit la craie ; il en sort la chaux vive.
- **Dispositif** : de la craie, le four, la balance ; un flacon pour recueillir ce qui sort.
- **Échauffement** : (1) dans l'épisode A2, 1,43 kg de pierre donnait 1 kg de fer : quelle masse manquait ? ; (2) on ouvre une bouteille d'eau gazeuse posée sur une balance : la balance bouge-t-elle ? (question qui sème l'idée) ; (3) on a 100 g, il en reste 56 g : combien sont partis ?
- **Pari** : la craie perd du poids au feu. Ce qui est parti est-il de l'eau, du feu, ou un air ?
- **Manipulation** : 100 g de craie donnent 56 g de chaux vive. Il manque 44 g : c'est un gaz, que l'on recueille. Il éteint une flamme et se dissout dans l'eau. Black le nomme « air fixé », parce qu'il était fixé dans la pierre.
- **Le cycle** : la chaux reprend ce gaz, et le poids revient. Black pèse à chaque étape : c'est une série d'expériences en cercle, la balance à la main.
- **Formule** : masse de craie = masse de chaux + masse de gaz. La part du gaz : 44 %.
- **Trouvaille** : un gaz a un poids ; il existe plusieurs « airs ». Ce gaz est le dioxyde de carbone de l'épisode C3.
- **Idée transversale** : compter ce qui ne change pas.
- **Porte** : « La pierre perd du poids au feu. Et un métal ? »

### A5 — Le feu a-t-il un poids ? (épisode d'enquête)

- **Étape 1, la théorie de l'atelier** : vers 1697, Georg Stahl nomme « phlogistique » le principe du feu. Un métal chauffé à l'air devient une poudre, sa « chaux » : il a perdu son phlogistique. Chauffée avec du charbon, riche en phlogistique, la chaux redevient métal. C'est exactement ce que fait le fondeur de l'épisode A2, et la théorie l'explique bien.
- **Étape 2, la balance** : le joueur pèse. 100 g d'étain donnent 127 g de chaux d'étain. Le métal a gagné du poids en perdant quelque chose.
- **Pari** : comme les chimistes du temps. Faut-il donner au phlogistique un poids négatif, ou chercher ce que le métal a pris ?
- **Étape 3, les témoins** : un médecin français, Jean Rey, avait écrit dès 1630 que l'étain et le plomb s'alourdissent en prenant de l'air. On ne l'a pas suivi. Certains ont proposé un phlogistique de poids négatif.
- **Étape 4, Paris, 1772-1774** : Lavoisier montre que le gain de poids du métal est égal au poids de l'air absorbé.
- **Le parallèle** : le phlogistique est à la chimie ce que le calorique est à la chaleur. Les deux expliquaient bien le métier ; les deux ont cédé devant une mesure.
- **Trouvaille** : oxydation, conservation de la masse. La question d'A2 trouve sa réponse : le charbon a pris à la pierre ce que l'air avait donné au métal.
- **Porte** : vers C2, où Lavoisier refait l'eau, et vers la porte « La balance » de la carte.

### A6 — Le potier qui mesure le feu

- **Accroche** : Angleterre, 1782. Josiah Wedgwood, potier, présente à la Royal Society un thermomètre pour les très hautes chaleurs. Quand il a commencé, en 1759, on jugeait la température d'un four à la couleur des flammes et à l'expérience des ouvriers. Il est élu à la Royal Society en 1783.
- **L'atelier** : le four du potier, et derrière lui toute l'histoire de la porcelaine (section 8.4).
- **Dispositif** : de petits cylindres d'argile ; une jauge en laiton dont la rainure se resserre de 12,7 mm à 7,6 mm, graduée en 240 degrés.
- **Échauffement** : (1) un thermomètre à mercure ne dépasse pas la température où le mercure bout : que faire au-delà ? ; (2) un pull de laine lavé trop chaud : que lui arrive-t-il ? (question qui sème l'idée) ; (3) dans la ligne de la chaleur, on prolonge une droite pour trouver une température jamais mesurée : laquelle ?
- **Pari** : plus le four est chaud, le cylindre d'argile ressort-il plus gros, identique, ou plus petit ?
- **Manipulation** : le cylindre cuit glisse dans la rainure et s'arrête plus ou moins loin. Le joueur lit des « degrés Wedgwood ».
- **Formule** : Wedgwood suppose que l'argile rétrécit en proportion de la chaleur. Son zéro est le début du rouge, 581 °C ; chaque degré vaut 72 °C. Le joueur calcule le haut de l'échelle : 17 914 °C, plus de trois fois la surface du Soleil.
- **Ce que le modèle fait croire** : la proportion était fausse. Les valeurs de Wedgwood sont trop hautes d'au moins 1 400 °C. Prolonger une droite a donné le zéro absolu dans la ligne de la chaleur ; ici, cela trompe.
- **Trouvaille** : pyromètre ; une mesure repose toujours sur une hypothèse.
- **Porte** : vers la couleur du métal chaud, et vers Planck.

### A7 — Un peu de charbon dans le fer

- **Accroche** : Paris, 1722. Réaumur publie *L'Art de convertir le fer forgé en acier* : un savant étudie un métier, pour que la France fabrique l'acier qu'elle achetait. En 1786, Vandermonde, Berthollet et Monge établissent que c'est le carbone, en proportions diverses, qui fait du fer une fonte ou un acier.
- **L'atelier** : la forge. Le forgeron distingue depuis toujours le fer qui plie, l'acier qui tranche et la fonte qui casse, sans savoir ce qui les sépare.
- **Dispositif** : trois barres, une balance, et l'analyse qui donne la part de carbone.
- **Échauffement** : (1) un sirop contient 1 % de sucre : combien de grammes dans un kilogramme ? ; (2) dans l'épisode A1, un peu plus d'étain rendait le bronze plus dur et plus cassant : et ici, que pariez-vous pour le carbone ? ; (3) dans l'épisode A2, à quoi servait le charbon ?
- **Pari** : entre le fer doux et la fonte, la différence de composition est-elle de la moitié de la masse, d'un dixième, ou de quelques centièmes ?
- **Manipulation** : par kilogramme, environ 1 g de carbone dans le fer doux, 10 g dans un acier, 40 g dans une fonte (valeurs admises).
- **Formule** : des pour-cent et des pour-mille.
- **Trouvaille** : le charbon de l'épisode A2 ne servait pas qu'à chauffer. Une très petite proportion change tout.
- **Carte** : Monge et Vandermonde sont des mathématiciens.
- **Porte** : vers la liaison chimique, et vers la question de la structure.

## 7. Où mène la ligne : la balance

Les épisodes A4 et A5 conduisent à une phrase : dans une transformation, la masse totale ne change pas. La carte attendait cet instrument : la porte « La balance (masses, mole) » est appelée par É4, C2 et C4. La suite, peser pour compter les atomes, appartient à la ligne de l'eau.

## 8. Le rattachement au projet

### 8.1 Quinze jonctions

| Jonction | Ce qui relie |
|---|---|
| A1 – L2 | le bronze poli des miroirs antiques |
| A1 – L7 | le miroir de Newton : le même alliage, une autre proportion |
| A1 – V3 | la cloche et la corde : ce qui fixe une note |
| A2 – `ATELIER-ET-IDEE.md` | Biringuccio, Agricola, les essayeurs |
| A3 – L4, L5 | le verre des lunettes et de la lunette |
| A3 – F3 | le verre des thermomètres |
| A4 – F3 | Joseph Black, deux fois : l'air fixé, la chaleur latente |
| A4 – C3 | le dioxyde de carbone |
| A5 – C2 | Lavoisier et la balance qui tranche |
| A5 – F3, F4 | deux fluides qui n'existaient pas : le phlogistique, le calorique |
| A5 – É1 | un fluide que l'on compte, ou que l'on ne peut pas compter |
| A6 – F3 | mesurer une température : le thermomètre, puis le pyromètre |
| A6 – F6 | prolonger une droite : une fois cela marche, une fois cela trompe |
| A7 – M | des mathématiciens à la forge |
| section 7 – É4, C2, C4 | la porte « La balance » |

### 8.2 Les idées qui traversent

- **Compter ce qui ne change pas** : la masse (A4, A5).
- **Ce que l'expérience ne tranche pas, puis tranche** : le phlogistique (A5).
- **L'atelier et l'idée** : chaque épisode en donne un écart. Du bronze à l'explication de l'acier, plus de cinq mille ans.
- **Le même objet, déguisé** : la proportion, du bronze au carbone.

### 8.3 La rencontre de 1708

À Meissen, la porcelaine d'Europe naît de trois savoirs. Ehrenfried von Tschirnhaus, mathématicien et physicien, correspondant de Leibniz, connaît les gisements de kaolin de la région. Johann Friedrich Böttger, apothicaire et alchimiste retenu par le roi de Saxe pour faire de l'or, mène les essais. Des mineurs et des fondeurs de Freiberg étudient avec lui, une à une, les terres de Saxe. Qui a « inventé » la porcelaine ? Les sources se disputent entre Tschirnhaus et Böttger. C'est une carte « vrai ou légende ? » toute prête.

### 8.4 Les six systèmes, par la porcelaine

La céramique relie cinq des six pays du projet. La porcelaine vient de Chine, où Jingdezhen en est le grand centre. Le Japon en fabrique à Arita, et ses décors sont imités à Meissen. L'Allemagne la retrouve en 1708. La France fabrique de la porcelaine dure à Sèvres dans les années 1760. L'Angleterre a Wedgwood, potier de faïence fine, et son pyromètre. C'est la première fois qu'une ligne du projet sort d'Europe par son sujet même ; ce n'est pas encore la recherche que la question de Jérôme demande.

### 8.5 Les programmes

Relevé partiel, fait le 20 novembre 2026.

| Système | Ce qui a été relevé |
|---|---|
| France (cycle 4) | la conservation de la masse lors d'une transformation chimique ; les combustions. Parmi les compétences du programme : expliquer, par l'histoire des sciences et des techniques, comment les sciences évoluent |
| Angleterre (key stage 3) | les minerais ; le carbone qui extrait certains métaux de leur minerai ; la série de réactivité (d'après une leçon de l'Oak National Academy, non d'après le texte du programme) |
| Allemagne, États-Unis, Japon, Chine | non relevé |

Deux remarques. Le programme français nomme l'histoire des techniques à côté de celle des sciences : la demande de Jérôme y a un appui. Et l'épisode A2 est, en Angleterre, un sujet de collège.

## 9. Ce qui reste à vérifier avant toute intégration

Vérifié sur une source le 20 novembre 2026 : les dates de l'âge du bronze ; les proportions du bronze d'outil et du bronze de cloche, et l'effet de l'étain sur la durée du son ; Biringuccio en 1540, Agricola en 1556, les essayeurs ; le natron, les cendres de plantes, le rôle du fondant et de la chaux ; Black en 1754 et 1756, la perte de poids, l'« air fixé », la balance à chaque étape, le four à chaux romain ; Stahl et le phlogistique, l'explication du travail du fondeur, le gain de poids des métaux, Jean Rey en 1630, le poids négatif, Lavoisier de 1772 à 1774 ; Wedgwood en 1782 et 1783, la jauge, le zéro et le pas de son échelle, son erreur ; Réaumur en 1722 ; Vandermonde, Berthollet et Monge en 1786 ; Meissen en 1708, Tschirnhaus, Böttger, les mineurs de Freiberg, Arita, Sèvres ; les programmes de la France et de l'Angleterre.

Non vérifié, à ne pas intégrer en l'état :

- les proportions des ingrédients du verre, anciennes et modernes ;
- la composition des miroirs de bronze de l'Antiquité ;
- l'étymologie de « bronze » ;
- l'expérience précise de Lavoisier sur l'étain, et ses nombres ;
- les teneurs en carbone du fer, de l'acier et de la fonte ;
- ce que Réaumur savait du carbone : une encyclopédie lui attribue la découverte, les textes du temps la datent de 1786 ;
- le fer et la fonte en Chine, non cherchés ;
- la date d'Arita ; l'histoire de Jingdezhen ;
- la température de la surface du Soleil, citée de mémoire ;
- les programmes de quatre systèmes ;
- toutes les pastilles de la section 10 ; toutes les images, et leurs licences.

## 10. Les mots de la ligne

Chacun demande sa pastille, vérifiée dans un dictionnaire de référence. Aucune ne l'est à ce jour.

bronze, alliage, minerai, métal, fonte, acier, verre, chaux, craie, calciner, creuset, phlogistique, oxygène, porcelaine, kaolin, pyromètre, carbone.

Une piste : « calciner » et « calcul » partagent peut-être la même pierre, le caillou de chaux et le caillou qui sert à compter. À vérifier.

## 11. Décisions à prendre avec Jérôme

1. Le nom et la lettre. « Le feu » est déjà le nom provisoire de la ligne de la chaleur. Propositions : appeler celle-ci « le four », ou renommer l'autre « l'agitation ».
2. Ces sept épisodes, dans cet ordre ?
3. Faire de cette ligne celle qui ouvre la porte « La balance » ?
4. A5 comme pendant de l'enquête sur le calorique : les jouer l'une après l'autre ?
5. La porcelaine comme fil des six systèmes (section 8.4) ?
6. L'étape « flèches » de la matrice, qui tombe pour la seconde fois.
7. Par quel épisode commencer le scénario détaillé ? Recommandation : A4, le plus simple et le plus net, puis A5.

## 12. Sources lues le 20 novembre 2026

- Bronze : Encyclopædia Britannica, https://britannica.com/print/article/81000 ; https://EN.wikipedia.com/wiki/Bronze ; https://en.Wikipedia.com/wiki/Bell_metal
- Biringuccio, Agricola, les essayeurs : voir `ATELIER-ET-IDEE.md`, section 9
- Verre : Th. Rehren et I. Freestone, https://discovery.ucl.ac.uk/id/eprint/1475222/1/RehrenFreestone%202015%20Ancient%20glass%20from%20kaleidoscope%20to%20crystal%20ball%20JAS%2056.pdf ; https://EN.wikipedia.com/wiki/Roman_glass ; https://en.wikipedia.org/wiki/Forest_glass
- Black : Encyclopædia Britannica, https://www.Britannica.Com/biography/Joseph-Black ; le texte de 1756, https://web.lemoyne.edu/GIUNTA/BLACK.HTML ; Linda Hall Library, https://www.lindahall.org/joseph-black/ ; https://www.ebsco.com/research-starters/history/black-identifies-carbon-dioxide ; https://sites.google.com/ncsu.edu/rise-of-modern-science/home/outline-5/experimental-chemistry-of-airs
- Phlogistique, Rey, Lavoisier : https://www.ebsco.com/research-starters/history/stahls-phlogiston-theory ; Encyclopædia Universalis, https://www.universalis.fr/encyclopedie/chimie-histoire/3-premiere-theorisation-coherente-le-phlogistique/ ; https://www.cambridge.org/core/journals/british-journal-for-the-history-of-science/article/early-opposition-to-the-phlogiston-theory-two-anonymous-attacks/AB54B0681B6CE45656E68A68FBA3D149 ; https://uwaterloo.ca/chem13-news-magazine/node/785
- Wedgwood : Victoria and Albert Museum, https://collections.vam.ac.uk/item/O1715398/thermometer/ ; Linda Hall Library, https://www.lindahall.org/josiah-wedgwood/ ; https://en.wikipedia.org/wiki/Wedgwood_scale ; https://chemistryworld.com/opinion/wedgwoods-pyrometer/5753.article
- Fer et acier : *Journal des mines*, https://annales.org/archives/annales/1797-1798-2/115-123 ; https://www.techno-science.net/fr/definitions/histoire-de-la-production-de-l-acier ; Encyclopædia Universalis, https://www.universalis.fr/encyclopedie/reaumur-rene-antoine-ferchault-de/ ; https://www.ebsco.com/research-starters/history/reaumur-discovers-carbons-role-hardening-steel
- Porcelaine : manufacture de Meissen, https://www.meissen.com/de/geschichte ; https://www.americanscientist.org/node/948 ; https://en.wikipedia.com/wiki/Dresden_china ; https://teatimemagazine.com/chitra-collection-european-porcelains/7/amp/
- Programmes : https://webetab.ac-bordeaux.fr/WebDisc/DAET/Ien/G_Scienc/M_S/Informations/Reforme_college/college_programme_sciences_cycle_4.pdf ; https://eduscol.education.fr/document/16090/download ; Oak National Academy, https://www.thenational.academy/teachers/programmes/science-secondary-ks3/units/materials/lessons/chemical-reactions-displacement-of-metals
