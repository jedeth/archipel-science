# Ligne chimie « l'eau » — bases du parcours de découverte

Ce document complète `CADRAGE.md`, `PARCOURS-OSCILLATEUR.md`, `ZONE-ELECTRICITE.md` et `PASTILLES-ETYMOLOGIQUES.md`. Rédigé le 18 novembre 2026.
État : **proposition, à valider par Jérôme**. Il ne contient aucun code et n'en autorise aucun : seul l'essai 3D du premier jour a reçu un feu vert.

---

## 1. À quoi sert ce document

Le cadrage annonçait que la matrice des épisodes serait « mise à l'épreuve par l'épisode de chimie ». Ce document fait cette épreuve sur le papier, avec les choix de Jérôme du 18 novembre : entrer par l'eau, manipuler des modèles moléculaires en 3D dès le début, ne demander que les entiers et la multiplication.

Il essaie aussi, pour la première fois, de rattacher une ligne aux cinq exigences du projet de départ : la carte, le déblocage, l'histoire des sciences, les six systèmes d'enseignement, la cocréation des savoirs (section 7).

## 2. Le pari de la ligne

Une réaction chimique ne crée et ne détruit aucun atome : elle les redistribue. Dans cette ligne, le joueur ne l'apprend pas, il le **constate en comptant**. Il a trois gestes : accrocher, décrocher, compter.

Deux mondes sont toujours montrés ensemble : ce qu'on voit (des bulles, une flamme, de la buée) et ce qu'on compte (des boules). C'est la règle d'ancrage du cadrage, transposée : le modèle ne remplace jamais le phénomène.

Aucun niveau scolaire n'est visé. Un enfant de huit ans y arrive avec une boîte de modèles ; la section 7 montre que les six systèmes placent ce contenu entre 11 et 15 ans.

## 3. Le fil de la découverte

| Épisode | Question de départ | Ce que le joueur découvre | Geste de calcul | Ce qu'il emporte |
|---|---|---|---|---|
| C1. Défaire l'eau | Peut-on défaire l'eau ? | deux gaz, l'un en volume double ; une seule molécule d'eau ne suffit pas | multiplier par 2 | $2\,\mathrm{H_2O} \longrightarrow 2\,\mathrm{H_2} + \mathrm{O_2}$ |
| C2. Refaire l'eau | Si on la refait, que récupère-t-on ? | la même équation, lue à l'envers ; défaire coûte, refaire rend | retourner une équation | la pile à combustible |
| C3. La flamme qui fabrique de l'eau | Pourquoi une casserole froide se couvre-t-elle de buée au-dessus du gaz ? | brûler du méthane fabrique de l'eau ; sans assez d'air, autre chose | ajuster trois coefficients | $\mathrm{CH_4} + 2\,\mathrm{O_2} \longrightarrow \mathrm{CO_2} + 2\,\mathrm{H_2O}$ |
| C4. Pourquoi $\mathrm{H_2O}$ et pas $\mathrm{HO}$ ? | Qui a décidé de la formule de l'eau ? | les volumes des gaz tranchent, si l'on admet une hypothèse | comparer quatre comptages | l'atome d'oxygène pèse 16 et non 8 |

Toutes les équations de ce document ont été vérifiées en comptant les atomes de chaque côté.

## 4. La matrice à l'épreuve de la chimie

La matrice tient, à une étape près.

| Étape de la matrice | Verdict | Ce qui change |
|---|---|---|
| Accroche, dispositif, échauffement | tient | l'échauffement porte sur le comptage |
| Pari | tient | — |
| Manipulation | tient, change de nature | le joueur construit et défait des objets, il ne règle plus une grandeur |
| Flèches | **ne tient pas** | il n'y a pas de force à montrer. L'étape devient le **bilan** : un tableau des atomes avant et après, élément par élément |
| Formule | tient | la formule est l'équation de réaction ; le geste algébrique est le choix des coefficients |
| Défi, trouvaille, carte, porte | tiennent | — |

**Les trois vues liées** du cadrage (schéma, graphique, formule) deviennent : la paillasse en 3D, le tableau de comptage, l'équation. Agir sur l'une met à jour les deux autres.

**L'origine des valeurs** demande une quatrième origine : **comptée**. Un nombre d'atomes est exact, sans incertitude, ce qui le distingue d'une valeur lue. Le nombre de trous de chaque boule, lui, est une valeur **admise** : c'est une donnée du fabricant de la boîte, que seul l'épisode C4 commence à justifier.

**L'effort du joueur** garde sa place. Décrocher deux boules résiste sous le doigt ; les accrocher se fait d'un coup. C'est ainsi que « défaire coûte, refaire rend » peut se sentir avant de se dire.

## 5. Ce que la ligne demande de nouveau

### 5.1 La paillasse en 3D

L'essai du premier jour accroche des hydrogènes sur un atome central. Les épisodes demandent davantage :

- plusieurs molécules à l'écran, que l'on défait en tirant ;
- des **liaisons doubles** : le dioxygène et le dioxyde de carbone n'existent pas sans elles. Une boule d'oxygène a deux trous, et les deux servent à tenir le même voisin ;
- une fin de scène qui refuse les atomes orphelins : tant qu'une boule reste seule, la réaction n'est pas terminée. C'est la règle « pas de demi-molécule ».

**Règle proposée, la plus importante de la ligne** : le joueur n'ajoute jamais un atome seul, seulement une molécule entière de réactif. Ajouter une molécule, c'est augmenter un coefficient. La paillasse et l'équation sont alors le même objet, vu de deux façons.

### 5.2 L'équation en tuiles

L'arbre d'expression doit recevoir une flèche à la place du signe égal, une somme, et un terme chimique (un coefficient et une formule avec ses indices). KaTeX sait l'afficher sans extension.

### 5.3 La place de Giac

Elle est mince, et il vaut mieux le dire. Compter des atomes ne demande pas de calcul formel. Giac retrouve un rôle au niveau « prouver » : ajuster la combustion du méthane revient à résoudre un petit système (autant de carbone, d'hydrogène et d'oxygène de chaque côté) et à en garder la plus petite solution entière.

### 5.4 Le phénomène à côté du modèle

Chaque épisode a une vue du monde sensible : les deux tubes qui se remplissent, la flamme, la buée. Dans C1, elle donne un graphique : le volume de chaque gaz en fonction du temps, deux droites dont l'une est deux fois plus pentue. C'est la proportionnalité de l'épisode du ressort, retrouvée en chimie.

### 5.5 Ce que le modèle des boules fait croire

En application de « ce qui est admis est dit » :

- les couleurs sont une convention, née d'un jeu de croquet (carte de C3) ;
- un atome n'est pas une boule dure, une liaison n'est pas une tige ;
- les angles (104,5° pour l'eau, le tétraèdre du méthane) sont donnés, pas trouvés ;
- le nombre de trous est admis jusqu'à C4.

## 6. Épisode par épisode

### C1 — Défaire l'eau

- **Accroche** : Londres, mai 1800. Un chirurgien, Anthony Carlisle, et un ingénieur, William Nicholson, montent la pile décrite dans une lettre arrivée d'Italie, que la Royal Society n'a pas encore imprimée. Pour améliorer un contact, ils posent une goutte d'eau sur le disque du haut. Des bulles apparaissent.
- **Dispositif** : une pile, deux fils plongés dans l'eau, deux tubes retournés qui recueillent les gaz. Ce qu'on admet : l'eau pure conduit très mal, on y dissout un produit qui ne sert qu'à laisser passer le courant.
- **Échauffement** : (1) on a 3 boîtes de 6 œufs : combien d'œufs en tout ? ; (2) une voiture a 4 roues : combien de roues pour 5 voitures ? ; (3) deux enfants veulent se partager 3 billes : peuvent-ils le faire sans en casser une ? (question qui sème l'idée).
- **Pari** : le courant passe et des bulles montent dans les deux tubes. Se remplissent-ils à la même vitesse ?
- **Manipulation** : le graphique des deux volumes se construit. Puis, sur la paillasse, le joueur défait une molécule d'eau et essaie de former des gaz : il lui reste un oxygène orphelin. Il faut une seconde molécule d'eau.
- **Bilan** : 4 hydrogènes et 2 oxygènes avant, autant après.
- **Formule** : $2\,\mathrm{H_2O} \longrightarrow 2\,\mathrm{H_2} + \mathrm{O_2}$.
- **Ce qu'on admet** : deux fois plus de molécules donnent deux fois plus de volume. C'est l'hypothèse de l'épisode C4.
- **Défi** : le sous-marin. Sous la mer, l'équipage respire du dioxygène fabriqué à bord par électrolyse d'une eau purifiée ; le dihydrogène est rejeté à la mer. Pour 10 molécules de dioxygène, combien de molécules d'eau faut-il défaire, et combien de dihydrogène part à la mer ? (20 et 20.)
- **Trouvaille** : atome, molécule, électrolyse, équation de réaction, coefficient.
- **Carte** : l'expérience de 1800. La lettre de Volta est du 20 mars ; son article ne paraît qu'en septembre, après la découverte qu'il a rendue possible.
- **Porte** : « On a défait l'eau en dépensant de l'électricité. Si on la refait, que récupère-t-on ? »
- **Pièges** : avec un vrai montage, le rapport des volumes n'est pas exactement 2 (à vérifier, puis à montrer : c'est la distance entre le modèle et la mesure) ; un sous-marin n'électrolyse pas l'eau de mer telle quelle.

### C2 — Refaire l'eau

- **Accroche** : Paris, juin 1783. Lavoisier et Laplace brûlent de « l'air inflammable » et recueillent de l'eau. L'Anglais Cavendish avait réussi l'expérience avant eux, sans en conclure que l'eau est un corps composé. L'eau, élément depuis l'Antiquité, cesse d'en être un.
- **Dispositif** : la pile à combustible. Elle reçoit du dihydrogène et du dioxygène, elle rend de l'électricité et de l'eau.
- **Pari** : on fait entrer 2 molécules de dihydrogène dans la pile à combustible. Combien de molécules de dioxygène faut-il pour les accompagner ?
- **Manipulation** : il faut d'abord défaire les molécules de gaz (un effort, l'étincelle), puis les atomes s'accrochent d'un coup.
- **Formule** : l'équation de C1, retournée. Une équation de réaction a un sens, que le signe égal des mathématiques n'a pas.
- **Défi** : les piles à combustible des vaisseaux Apollo fournissaient l'électricité et l'eau que buvaient les astronautes. Pour obtenir 6 molécules d'eau, combien de molécules de chaque gaz faut-il ?
- **Trouvaille** : synthèse, décomposition, combustion. **Hydrogène**, « qui engendre l'eau » : le mot garde la trace de cette expérience.
- **Carte** : le gazomètre des expériences de Lavoisier, conçu par Meusnier, officier du génie et mathématicien, pour la grande expérience publique de février 1785.
- **Porte** : « Le gaz de la cuisinière brûle aussi. Pourquoi une casserole froide se couvre-t-elle de buée au-dessus de la flamme ? »

### C3 — La flamme qui fabrique de l'eau

- **Dispositif** : le brûleur de la gazinière, une casserole d'eau froide. Sur la paillasse, le carbone et ses quatre trous.
- **Pari** : on pose une casserole d'eau froide au-dessus du gaz allumé. Que fabrique la flamme : de la fumée, de l'eau, rien ?
- **Manipulation** : le joueur défait un méthane et un dioxygène. Il lui manque de l'oxygène : il ajoute une seconde molécule.
- **Bilan** : 1 carbone, 4 hydrogènes, 4 oxygènes de chaque côté.
- **Formule** : $\mathrm{CH_4} + 2\,\mathrm{O_2} \longrightarrow \mathrm{CO_2} + 2\,\mathrm{H_2O}$.
- **Défi** : la flamme qui manque d'air. Avec 3 dioxygènes pour 2 méthanes, le comptage donne $2\,\mathrm{CH_4} + 3\,\mathrm{O_2} \longrightarrow 2\,\mathrm{CO} + 4\,\mathrm{H_2O}$ : du monoxyde de carbone. C'est la raison pour laquelle on aère une pièce où brûle un gaz.
- **Trouvaille** : combustion, méthane, dioxyde et monoxyde de carbone, tétraèdre.
- **Carte** : Londres, 7 avril 1865. Le chimiste Hofmann montre à la Royal Institution des molécules faites de boules de croquet de table reliées par des tubes de laiton. Son méthane est plat. « Vrai ou légende ? » : les atomes ont une couleur.
- **Porte** : « Pendant cinquante ans, des chimistes ont écrit l'eau $\mathrm{HO}$. Qui a tranché ? »

### C4 — Pourquoi $\mathrm{H_2O}$ et pas $\mathrm{HO}$ ? (épisode d'enquête)

Variante de la matrice définie dans `ZONE-ELECTRICITE.md` : des étapes datées, le joueur n'a que les connaissances de l'époque, chaque étape porte un calcul.

- **Étape 1, Dalton (vers 1808)** : faute d'indice, le plus simple. Un atome de chaque : $\mathrm{HO}$. Le joueur construit cette eau-là.
- **Étape 2, Gay-Lussac (1808)** : 2 volumes d'hydrogène et 1 volume d'oxygène donnent 2 volumes de vapeur d'eau. Dalton doute de ces mesures.
- **Étape 3, Avogadro (1811)** : et si un même volume contenait toujours le même nombre de molécules ? Le joueur essaie quatre comptages.

| Hypothèse | Comptage | Volumes prévus | Volumes observés |
|---|---|---|---|
| atomes seuls, eau $\mathrm{HO}$ | $\mathrm{H} + \mathrm{O} \rightarrow \mathrm{HO}$ | 1, 1, 1 | 2, 1, 2 |
| atomes seuls, eau $\mathrm{H_2O}$ | $2\,\mathrm{H} + \mathrm{O} \rightarrow \mathrm{H_2O}$ | 2, 1, 1 | 2, 1, 2 |
| gaz en paires, eau $\mathrm{HO}$ | $\mathrm{H_2} + \mathrm{O_2} \rightarrow 2\,\mathrm{HO}$ | 1, 1, 2 | 2, 1, 2 |
| gaz en paires, eau $\mathrm{H_2O}$ | $2\,\mathrm{H_2} + \mathrm{O_2} \rightarrow 2\,\mathrm{H_2O}$ | 2, 1, 2 | 2, 1, 2 |

- **Étape 4, Karlsruhe (1860)** : l'idée d'Avogadro reste ignorée un demi-siècle. Cannizzaro la fait accepter au premier congrès international de chimie.
- **Calcul** : dans l'eau, 1 gramme d'hydrogène va avec 8 grammes d'oxygène. Si l'eau est $\mathrm{HO}$, l'atome d'oxygène pèse 8 fois l'hydrogène. Si elle est $\mathrm{H_2O}$, il pèse 16 fois. La formule et le poids de l'atome se décident ensemble.
- **Ce qu'on admet, et il faut le dire** : le comptage écarte $\mathrm{HO}$, mais ne prouve pas que les gaz vont par deux plutôt que par quatre. Il a fallu d'autres indices.
- **Idée à reprendre** : l'enveloppe scellée de la zone électricité. À la fin de C1, le joueur parie sur la formule de l'eau ; l'enveloppe s'ouvre ici.
- **Porte** : vers les masses (la balance de Lavoisier), vers le tableau périodique (pourquoi 1, 2 ou 4 trous ?), vers la liaison-ressort (épisode 7 de la zone oscillateur).

## 7. Le rattachement au projet de départ

### 7.1 La carte

Les nœuds de la ligne : eau, hydrogène, oxygène, carbone, atome, molécule, réaction, conservation, coefficient.

Les nœuds de jonction avec le reste de la carte sont l'intérêt principal :

- **la pile de Volta** (É2 de la zone électricité) ouvre C1 : sans pile, pas d'électrolyse ;
- **l'électrolyse de Faraday** (É4) et C1 sont le même phénomène, vu de deux zones ;
- **l'énergie** (épisode 5 de l'oscillateur) rejoint « défaire coûte, refaire rend » ;
- **la liaison-ressort** (épisode 7) part de la liaison que le doigt étire ici ;
- côté mathématiques : la multiplication, la proportionnalité (les deux droites de C1), le plus petit multiple commun (l'ajustement de C3), le tétraèdre, les systèmes d'équations (niveau « prouver »).

### 7.2 Le déblocage

Proposition : une porte ouvre l'épisode suivant, et un nœud de jonction s'ouvre par l'un ou l'autre de ses côtés. C1 serait accessible depuis la ligne chimie comme depuis la pile de Volta. À discuter : c'est la première règle de déblocage écrite du projet.

### 7.3 La cocréation

Trois faits à mettre en scène, parce qu'ils montrent des savoirs nés ensemble :

- la pile (physique) donne l'électrolyse (chimie) en six semaines, avant même que l'article de Volta soit imprimé ;
- la synthèse de l'eau réunit un chimiste (Lavoisier), un mathématicien (Laplace) et un ingénieur-géomètre (Meusnier) ;
- ce sont des rapports de **petits nombres entiers** entre des volumes de gaz qui ont rendu les atomes comptables. L'arithmétique a servi de preuve.

### 7.4 Les six systèmes d'enseignement

Premier relevé, fait le 18 novembre 2026 sur des extraits de programmes et de documents d'enseignants. **À consolider** sur les textes officiels complets.

| Système | Âge | Par où l'on entre | Ce qui est demandé |
|---|---|---|---|
| France (cycle 4) | 12-15 ans | les combustions, avec des modèles moléculaires | voir la réaction comme une redistribution d'atomes ; se servir d'une équation fournie (l'ajuster : en seconde) |
| Angleterre (key stage 3) | 11-14 ans | combustion, décomposition par la chaleur, oxydation | la réaction comme réarrangement d'atomes ; formules et équations |
| Allemagne (Bavière, Bade-Wurtemberg, classe de 8e) | 13-14 ans | l'analyse et la synthèse de l'eau, avec l'appareil de Hofmann | mesurer le rapport des volumes de gaz et confirmer ainsi la formule de l'eau |
| États-Unis (référentiel NGSS, middle school) | 11-14 ans | des modèles de molécules simples | montrer par un modèle que le nombre d'atomes ne change pas, **sans** équilibrer d'équation |
| Japon (2e année de collège) | 13-14 ans | les décompositions, dont l'électrolyse de l'eau | atomes, molécules, formules, équations ; égaler les nombres de chaque côté avec des modèles |
| Chine (9e année) | 14-15 ans | l'eau : sa composition, établie par électrolyse en expérience d'élèves | (à relever) |

Ce que ce relevé apprend :

- **trois systèmes sur six** (Allemagne, Japon, Chine) font entrer dans l'atome par l'électrolyse de l'eau. Le choix de Jérôme est celui de la moitié du tableau ; la France et l'Angleterre entrent par la combustion, qui est ici le troisième épisode ;
- le programme bavarois demande exactement l'enquête de C4 : confirmer la formule de l'eau par les volumes ;
- le référentiel américain sépare **compter les atomes** avec un modèle et **équilibrer une équation** écrite. C'est la séparation que fait un enfant de huit ans avec ses boules, et elle justifie « sans a priori de niveau » ;
- le ministère japonais publie un exemple où les élèves déplacent des modèles d'atomes sur une tablette pour trouver l'équation. L'idée de la ligne n'est donc pas isolée.

### 7.5 Une pastille comparée

Les mots racontent la même histoire dans plusieurs langues, et c'est une piste pour faire vivre les six systèmes dans le jeu. Lavoisier nomme l'hydrogène « qui engendre l'eau », à raison, et l'oxygène « qui engendre l'acide », à tort. L'allemand a traduit les deux (*Wasserstoff*, *Sauerstoff*). Le japonais aussi, depuis le néerlandais, dans un traité paru à partir de 1837 : 水素 (*suiso*, élément de l'eau) et 酸素 (*sanso*, élément de l'acide). L'erreur de Lavoisier se lit donc aujourd'hui en japonais. Le chinois a formé ses caractères autrement (氢, 氧) : origine à vérifier.

## 8. Ce qui reste à vérifier avant toute intégration

Vérifié sur une source le 18 novembre 2026 : les dates et les acteurs de 1800, de juin 1783 et de février 1785, de 1808, 1811 et 1860, du 7 avril 1865 ; le rejet du dihydrogène par les sous-marins ; l'eau des piles à combustible d'Apollo ; les noms japonais et leur origine néerlandaise.

Non vérifié, à ne pas intégrer en l'état :

- le rapport des volumes légèrement différent de 2 dans un vrai montage, et sa cause ;
- la découverte du méthane par Volta dans des marais en 1776, qui donnerait son accroche à C3 et relierait les deux bouts de la ligne ;
- le passage aux modèles en trois dimensions (van 't Hoff, 1874) ;
- les proportions en masse mesurées par Lavoisier et Meusnier (une source secondaire donne 85 et 15, là où le calcul moderne donne 88,9 et 11,1) ;
- l'emploi du mot « équation » par Lavoisier ;
- la station spatiale, qui recombine le dihydrogène et le dioxyde de carbone expiré en méthane et en eau ($\mathrm{CO_2} + 4\,\mathrm{H_2} \longrightarrow \mathrm{CH_4} + 2\,\mathrm{H_2O}$) : un beau défi final, connu ici par un seul document de conception ;
- un protocole d'électrolyse à refaire chez soi, et ses règles de sécurité ;
- chaque pastille (hydrogène, électrolyse, atome, molécule, méthane), à relire dans le Dictionnaire de l'Académie ;
- les images : un modèle de Hofmann est conservé à la Royal Institution, et une pile à combustible d'Apollo au Science Museum de Londres sous licence CC BY-NC-SA. La clause « pas d'usage commercial » est à examiner avant tout emploi.

## 9. Décisions à prendre avec Jérôme

1. Ces quatre épisodes, dans cet ordre ? L'enquête C4 à la fin, ou plus tôt ?
2. Remplacer l'étape « flèches » par un « bilan » dans les épisodes de chimie ?
3. Ajouter l'origine « comptée » aux trois origines des valeurs ?
4. Adopter la règle « on n'ajoute que des molécules entières » ?
5. Comment montrer une liaison double sur la paillasse ?
6. Reprendre l'enveloppe scellée entre C1 et C4 ?
7. L'énergie reste-t-elle qualitative dans cette ligne ?
8. Le vocabulaire à fixer : « dihydrogène » pour le gaz, « hydrogène » pour l'atome ?
9. Proposer une expérience à refaire chez soi, ou s'en tenir à la buée sur la casserole ?

## 10. Ordre de travail proposé

1. Lire le résultat de l'essai 3D sur le téléphone : il décide de la bibliothèque et de la finesse du toucher.
2. Trancher les décisions 2 à 5, qui fixent la paillasse.
3. Vérifier les points de la section 8 utiles à C1.
4. Si Jérôme donne son feu vert : le socle « paillasse » (défaire, liaisons doubles, molécules entières), puis C1 tranche par tranche, comme l'épisode 1.

## 11. Sources lues le 18 novembre 2026

- Électrolyse de 1800 : Electrochemical Society, https://knowledge.electrochem.org/encycl/art-p05-pillars-of-ec.htm ; Encyclopædia Britannica, https://www.britannica.com/science/electromagnetism/Foundations-of-electrochemistry-and-electrodynamics ; L. Fabbrizzi, *Pure and Applied Chemistry*, https://www.degruyterbrill.com/document/doi/10.1515/pac-2023-0504/html
- Synthèse de l'eau : notice Meusnier du *Dictionary of Scientific Biography*, https://mathshistory.st-andrews.ac.uk/DSB/meusnier.pdf ; https://www.meer.com/fr/64906-lavoisier-realise-la-synthese-de-leau ; université de Valence, https://www.uv.es/bertomeu/revquim2/web/instrume/3.htm
- De la formule HO à la formule actuelle : E. Constable, *Chimia* 75 (2021), https://chimia.ch/chimia/article/download/2021_1052/37/10594 ; Britannica, https://www.britannica.com/science/atom/The-beginnings-of-modern-atomic-theory
- Boules de croquet de Hofmann : https://en.wikipedia.org/wiki/CPK_coloring ; https://dataphys.org/list/hofmanns-croquet-ball-models/
- Sous-marins : SAE Technical Paper 2001-01-2441, https://saemobilus.sae.org/content/2001-01-2441
- Apollo : Smithsonian, https://airandspace.si.edu/apollo-astronaut-life ; Science Museum Group, https://collection.sciencemuseumgroup.org.uk/objects/co39912
- Station spatiale : SAE Technical Paper 921151, https://saemobilus.sae.org/papers/oxygen-generation-static-feedwater-electrolysis-space-station-freedom-921151
- France : https://education.gouv.fr/media/32354/download ; académie de Strasbourg, liaison collège-lycée (2018)
- Angleterre : programme de sciences du key stage 3, https://dera.ioe.ac.uk/id/eprint/18294/1/SECONDARY_national_curriculum_-_Science.pdf
- Allemagne : LehrplanPLUS Bavière, https://www.lehrplanplus.bayern.de/fachlehrplan/realschule/8/chemie
- États-Unis : NGSS MS-PS1-1 et MS-PS1-5, d'après https://www.acs.org/content/dam/acsorg/msc/downloads/chapter-6/lesson-1/ch6-l1-ngss.pdf
- Japon : ministère de l'Éducation (MEXT), https://www.mext.go.jp/content/20210830-mxt_kyoiku01-000015482_rika_cj1.pdf
- Chine : manuel de 9e année des Éditions de l'éducation du peuple, d'après son sommaire et un article sur l'expérience d'élèves, https://syjx.csust.edu.cn/syjxyyq/article/abstract/20240420007
- Noms japonais des éléments : https://ata-divisions.org/GLD/wp-content/uploads/The_Characterization_of_Chemistry.pdf
