# Zone « oscillateur harmonique » — bases du parcours de découverte

Ce document complète `CADRAGE.md` et `EPISODE-6-PENDULE.md`. Rédigé le 18 novembre 2026.
État : **proposition, à valider par Jérôme**. Il ne contient aucun code et n'en autorise aucun : hors épisode 1, la règle du cadrage tient toujours (« aucun code sans feu vert de Jérôme »).

> **Note du 07/12/2026** : les épisodes 1 à 7b de ce parcours sont codés et en ligne (île « Le ressort ») ; conception réalisée. État d'ensemble : `ETAT-DE-LA-PLATEFORME.md`.


---

## 1. À quoi sert ce document

L'épisode 1 est écrit en entier. En le construisant, le parcours s'est précisé bien au-delà de la matrice en onze étapes : découpage des scènes en phases, carnet transmis de scène en scène, déclaration de l'origine de chaque valeur, liste de ce qui est admis, vérifications par Giac.

Ce document transpose ce modèle sur les épisodes suivants de la zone. Il ne réécrit pas leurs scénarios, qui sont dans le cadrage. Il ajoute, pour chacun, ce que l'épisode 1 a montré qu'il faut décider **avant** de coder.

## 2. Le modèle de parcours, tel que l'épisode 1 l'a fixé

L'ordre des étapes : accroche, dispositif, échauffement, scènes (pari, manipulation, flèches, formule, défi), trouvaille, carte souvenir, porte.

Neuf règles de fabrication sont sorties de l'épisode 1. Elles valent pour toute la zone.

1. **Une scène est une suite de phases**, et le joueur avance à son rythme : aucune phase ne se termine toute seule.
2. **La consigne énonce d'abord la situation.** Tant que le doigt tient un objet, ce qu'il faut lire est écrit en haut de l'écran : la main cache le bas.
3. **Une mauvaise réponse est montrée par sa conséquence** (« les masses descendraient »), jamais par « faux ».
4. **Toute valeur porte son origine** (lue, calculée, admise), déclarée dans un fichier du concepteur, à part du code d'affichage.
5. **Chaque scène liste ce qu'elle admet**, dans un bloc que le joueur peut ouvrir.
6. **Un carnet passe de scène en scène** : ce qu'une scène établit, les suivantes le reçoivent.
7. **Giac vérifie** chaque geste algébrique et chaque calcul avec unités. Quand les unités ne vont pas ensemble, c'est lui qui refuse, et ce refus enseigne.
8. **Une mesure faite pour le joueur est annoncée comme telle.**
9. **Les noms, les pastilles étymologiques et l'anecdote sourcée arrivent à la fin.**

## 3. Le fil de la découverte

Chaque épisode répond à la porte du précédent. Le tableau donne la question, ce que le joueur trouve, son geste algébrique et ce qu'il emporte dans son carnet.

| Épisode | Question de départ | Ce qu'il découvre | Geste algébrique | Ce qu'il emporte |
|---|---|---|---|---|
| 1. Hooke | Que cache le message codé ? | $F = k\,x$ ; le ressort a un nombre $k$ | isoler $k$ | $k$, $g$ |
| 2. Isochronisme | Tirée deux fois plus loin, la masse met-elle plus longtemps ? | la période ne dépend pas de l'amplitude | remplacer $x$ par $2x$ | une période mesurée |
| 3a. Masse et raideur | Alors, qu'est-ce qui change la période ? | $T^2$ est proportionnel à $m$ | redresser une courbe (passer à $T^2$) | le tableau $T(m)$ |
| 3b. La formule | Peut-on prévoir la période sans la mesurer ? | $T = 2\pi\sqrt{m/k}$ | décomposer le newton ; isoler $m$ | la formule |
| 4. L'ombre du cercle | Pourquoi le nombre du cercle est-il dans un ressort ? | l'oscillation est l'ombre d'un mouvement circulaire | égaler deux lois, isoler $T$ | $a = -(2\pi/T)^2\,x$ |
| 5. L'énergie | Où passe le mouvement, aux extrémités ? | $\tfrac{1}{2}m\,v^2 + \tfrac{1}{2}k\,x^2$ ne change pas | isoler $v$ | l'énergie |
| 6a. Le pendule | Est-ce le même oscillateur, déguisé ? | $T = 2\pi\sqrt{L/g}$ | remplacer $k$ par $m\,g/L$ | une mesure de $g$ |
| 6b. Hauteur contre vitesse | Où est allé l'effort de soulever la bille ? | $m\,g\,h$ | isoler $v$ | — |
| 7. La liaison-ressort | (à scénariser) | | | |

## 4. Ce que la zone demande de nouveau

### 4.1 Le temps

L'épisode 1 est statique : le monde simulé donne des positions de repos. À partir de l'épisode 2, il doit donner un mouvement, et l'application doit chronométrer (décision déjà prise). Il faut donc un monde oscillant, un chronomètre, et des courbes en fonction du temps.

Pour l'origine des valeurs, une période sera tantôt **lue** au chronomètre, tantôt **calculée** par la formule, et le jeu comparera les deux. La granularité est à choisir : chronométrer un aller-retour, ou dix puis diviser par dix.

### 4.2 Les ordres de grandeur

Avec le ressort de l'épisode 1 (20 N/m) et ses masses, les périodes sont courtes.

| Masse suspendue | 100 g | 200 g | 300 g | 400 g |
|---|---|---|---|---|
| Période $T$ | 0,44 s | 0,63 s | 0,77 s | 0,89 s |
| $T^2$ | 0,20 s² | 0,39 s² | 0,59 s² | 0,79 s² |

Moins d'une seconde par aller-retour : c'est vif pour l'œil, et trop rapide pour le « mode Galilée » au pouls de l'épisode 2. Deux voies : garder ce ressort (le joueur connaît déjà son $k$) et chronométrer dix allers-retours, ou passer à un ressort plus souple pour ralentir le mouvement.

### 4.3 Les amplitudes permises

Le monde de l'épisode 1 impose deux limites à l'oscillation verticale. Vers le haut, le ressort doit rester étiré : avec 200 g, l'amplitude ne peut pas dépasser 9,8 cm. Vers le bas, il ne faut pas franchir la limite d'élasticité de la scène 4. « Tirer deux fois plus loin » doit tenir dans cet intervalle.

### 4.4 L'arrondi de $g$ se propage jusqu'à l'épisode 3b

Dans l'épisode 1, avec $g = 10$ N/kg, le joueur trouve $k = 20{,}4$ N/m au lieu de 20,0. Dans l'épisode 3b, il divise ses périodes par $\sqrt{m/k}$ et doit reconnaître $2\pi$. Vérifié avec Giac sur 200 g et $T = 0{,}628$ s :

- avec $k = 20{,}0$ N/m, le quotient vaut 6,28 ;
- avec $k = 20{,}4$ N/m, il vaut 6,34.

Le joueur qui a gardé l'arrondi ne tombera pas sur 6,28. Soit l'épisode 3b repart de la valeur précise de $g$, soit il fait de cet écart un moment du jeu : l'arrondi de l'épisode 1 se retrouve, dilué de moitié par la racine carrée.

### 4.5 L'arbre d'expression

L'arbre de l'épisode 1 ne connaît que l'égalité, le produit, le quotient et les lettres. Voici ce que chaque épisode lui demande en plus.

| Épisode | Ce qu'il faut ajouter à l'arbre | Geste nouveau |
|---|---|---|
| 2 | les nombres | remplacer une lettre par une expression ($x$ par $2x$) |
| 3a | le carré | élever un membre au carré |
| 3b | la racine carrée, la constante $\pi$ | élever les deux membres au carré ; isoler $m$ |
| 4 | — | égaler deux expressions d'une même grandeur |
| 5 | la somme, la fraction $\tfrac{1}{2}$ | retrancher un terme des deux membres |
| 6a | — | simplifier par $m$ après remplacement |

Le cadrage range « la forme de l'arbre au-delà de l'épisode 1 » parmi les décisions à prendre avec Jérôme. Proposition : l'étendre épisode par épisode, selon ce tableau, sans moteur général.

### 4.6 Les unités, déjà vérifiées avec Giac

Trois vérifications faites le 18 novembre 2026 sur le Giac embarqué, utiles à l'épisode 3b :

- la raideur en unités de base : 20 N/m devient 20 kg·s⁻² ;
- $\sqrt{m/k}$, avec 200 g et 20 N/m, donne 0,1 s ;
- $\sqrt{m \times k}$ demandé en secondes est **refusé** par Giac.

« Une seule combinaison donne des secondes » peut donc être joué comme dans la scène 4 de l'épisode 1 : le joueur assemble, et ce sont les unités qui tranchent.

### 4.7 Les composants

Réutilisables tels quels : le montage (masses que l'on tire, flèches), le graphique (points, droites, seconde série, curseur), la question à choix, la formule touchable, les valeurs avec leur fiche d'origine, le fichier d'histoire et de sources.

À créer : le chronomètre ; la courbe en fonction du temps ; des flèches dans toutes les directions (vitesse et accélération sur le cercle, tension du fil) ; les deux jauges d'énergie ; le disque et son ombre ; le pendule.

### 4.8 Entre les épisodes

Rien n'existe encore : conserver le carnet d'un épisode à l'autre ($k$ et $g$ resservent), enregistrer la progression sur l'appareil, proposer la carte libre et le parcours guidé.

## 5. Épisode par épisode

### Épisode 2 — L'isochronisme

- **Carnet reçu** : $k$, la position de repos, le pari de la porte de l'épisode 1.
- **Phases** : le pari est déjà fait (porte) ; chronométrer à trois amplitudes ; superposer les courbes ; les flèches de deux masses côte à côte ; le contre-exemple du pendule.
- **Valeurs** : amplitude lue sur la règle ; période lue au chronomètre.
- **Ce qu'on admet** : pas de frottement ; le ressort ne pèse rien.
- **Pièges** :
  - Les « flèches de force » de la scène 3 sont celles de la **force de rappel**, la somme du poids et de la force du ressort. La force du ressort seule ne double pas quand on double l'écart : c'est la correction faite à la scène 2 de l'épisode 1.
  - Le pendule lâché à 60° : l'allongement de la période est de 7,3 %, le « environ 7 % » du cadrage est juste.
- **Scène à ajouter ici** : « la pesanteur ne fait que déplacer la position de repos ». L'épisode 1 l'a préparée : la somme des forces n'y dépend que de l'écart, pas de la masse suspendue.

### Épisode 3a — Masse et raideur

- **Carnet reçu** : $k$, la période mesurée à l'épisode 2.
- **Phases** : pari ; mesurer $T$ pour quatre masses ; essayer les trois redressements ; changer de ressort ; les flèches.
- **Valeurs** : $T$ lue ; $T^2$ calculée.
- **Piège** : avec un vrai ressort, la droite $T^2$ en fonction de $m$ ne passe pas par l'origine, parce que le ressort a lui-même une masse. Ici elle y passe : c'est l'idéalisation « le ressort ne pèse rien », à rappeler à cet endroit précis.

### Épisode 3b — La formule de la période

- **Carnet reçu** : le tableau $T(m)$, $k$.
- **Phases** : décomposer le newton ; assembler $m$ et $k$ sous la racine (Giac refuse les mauvais assemblages) ; diviser les mesures par $\sqrt{m/k}$ ; reconnaître $2\pi$ ; le défi de Skylab.
- **Valeurs** : $T$ calculée par la formule, à comparer à $T$ lue.
- **Pièges** : l'arrondi de $g$ (4.4) ; l'analyse des unités ne démontre pas, le cadrage le dit déjà.

### Épisode 4 — L'ombre du cercle

- **Carnet reçu** : $T$, la formule.
- **Phases** : régler la vitesse du disque ; les trois flèches du cercle et leurs ombres ; le cercle des vitesses ; la preuve.
- **Pièges** : l'ombre doit bouger dans la même direction que la masse, verticalement, donc le disque est vertical et la lampe éclaire à l'horizontale ; il faut des flèches obliques.
- **Carte** : Rømer mesure la vitesse de la lumière en 1676, l'année du message codé de Hooke. Un lien à vérifier puis à exploiter.

### Épisode 5 — L'énergie qui s'échange

- **Carnet reçu** : $k$, $T$, la vitesse $2\pi A/T$ de l'épisode 4.
- **Phases** : pari ; les deux jauges ; comprimer le ressort au doigt ; le triangle ; la formule ; le portrait de phase.
- **Continuité** : le triangle d'aire $\tfrac{1}{2}k\,x^2$ se dessine sous la droite « force en fonction de l'allongement ». Ce graphique existe déjà : c'est celui de la phase « pente » de la scène 3 de l'épisode 1.

### Épisode 6 — Le pendule

Scénario dans `EPISODE-6-PENDULE.md`. Un point à ajouter : dans l'épisode 1, $g$ est une valeur **admise**. Avec le pendule, le joueur peut la **mesurer** : $g = 4\pi^2 L/T^2$. La même grandeur change d'origine d'un épisode à l'autre. C'est exactement ce que le cadrage annonçait (« l'origine est attachée à chaque valeur, dans une activité donnée, pas à la grandeur »), et cela mérite d'être mis en scène.

### Épisode 7 — La liaison-ressort

À scénariser.

## 6. Décisions à prendre avec Jérôme

Tranchées le 18 novembre 2026, pour l'épisode 2 :

1. ~~Garder le ressort de 20 N/m pour toute la zone ?~~ **Non pour l'épisode 2** : un ressort plus souple, 4 N/m avec 100 g. La question se reposera pour l'épisode 3a, qui change de masse et de ressort.
3. ~~Chronométrer un aller-retour, ou dix ?~~ **Dix**, puis une division par Giac.
4. ~~Étendre l'arbre d'expression épisode par épisode ?~~ **Oui.** L'épisode 2 a ajouté le signe moins, le remplacement d'un morceau et la sortie d'un nombre.
5. ~~Comment conserver le carnet et la progression ?~~ **Pas encore** : un écran d'accueil, sans mémoire. Chaque épisode se suffit.
6. ~~Placer la scène sur la pesanteur au début de l'épisode 2 ?~~ **Oui**, sous la forme « Terre et Lune ».

Tranchée le 19 novembre 2026, pour l'épisode 3a :

8. ~~Quel ressort et quelles masses pour l'épisode 3a ?~~ **Le ressort souple de l'épisode 2 (4 N/m), avec quatre masses marquées plus légères : 25, 50, 75 et 100 g** ($T \approx$ 0,50 ; 0,70 ; 0,86 ; 0,99 s). Le point à 100 g est la période mesurée à l'épisode 2 ; la règle de 38 cm suffit. Pour la phase « changer de ressort », **un second ressort quatre fois plus raide** (16 N/m) : la période est divisée par 2.

Encore ouvertes :

2. Que faire de l'arrondi de $g$ à l'épisode 3b ? (Comme l'épisode 2 ne transmet rien, le $k$ de l'épisode 1 n'arrive plus automatiquement à l'épisode 3b : la question change de forme.)
7. Mettre en scène le changement d'origine de $g$ à l'épisode 6 ?

## 7. Ordre de travail proposé

1. Essayer l'épisode 1 sur le téléphone et le corriger : c'est le POC, et tout le reste s'appuie dessus.
2. Trancher les décisions 1 à 3, qui fixent le monde de l'épisode 2.
3. Si Jérôme donne son feu vert : le socle « temps » (monde oscillant, chronomètre, courbe), puis l'épisode 2, tranche par tranche comme l'épisode 1.
4. Les épisodes 3a et 3b ensuite, qui réutilisent ce socle et étendent l'arbre.
