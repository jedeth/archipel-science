# Du ressort à Hamilton — un parcours pour qui lit le langage mathématique

Ce document complète `CADRAGE.md`, `PARCOURS-OSCILLATEUR.md`, `LIGNE-ONDES.md` et `MATHS-FIL-CHANGEMENT.md`. Rédigé le 22 novembre 2026.
État : **proposition, à valider par Jérôme**. Il ne contient aucun code et n'en autorise aucun.

Tous les nombres ont été calculés avec python3 le 22 novembre 2026. Toutes les réponses de Giac citées ont été obtenues ce jour-là avec le Giac du jeu (celui de `src/lib/giac.js`), et recopiées telles quelles.

---

## 0. Ce que Jérôme a demandé, le 22 novembre 2026

- Garder le modèle du jeu (une carte, des activités, l'histoire des sciences, l'étymologie), pour un public qui lit le langage mathématique.
- Suivre cet ordre d'idées : formation de l'équation différentielle de l'oscillateur, amortissement, pulsation propre, résonance de l'oscillateur forcé, coordonnées réduites pour passer du mécanique à l'électrique, couplage, chaînes, équation aux dérivées partielles, ondes stationnaires.
- Amener les outils mathématiques au fur et à mesure, dans leur histoire. Giac dérive et résout ; le joueur ne vise aucune performance.
- Premier objectif : que les activités **montrent l'intérêt de la mécanique analytique**, lagrangienne puis hamiltonienne. L'équation de Schrödinger reste une visée lointaine.
- La limite des dix minutes par épisode n'est plus centrale ici.
- Le contexte : ouvrir la curiosité de ses enfants. L'aîné est en seconde et pourrait aller en classe préparatoire. L'idée de Jérôme est que ceux qui y réussissent ont déjà parcouru les notions avant d'arriver, sans avoir pratiqué les calculs.
- Dire ce qui manque à sa liste.

## 1. Le pari

### 1.1 Faire sentir le besoin avant de donner l'outil

Un cours de mécanique analytique commence souvent par le principe de moindre action, puis déroule. L'étudiant reçoit une réponse à une question qu'il ne s'est pas posée. C'est sans doute ce que Jérôme appelle « prendre l'hamiltonien dans la face ».

Le parcours fait l'inverse. Il installe d'abord une gêne : un montage simple à dessiner, le double pendule, pour lequel l'écriture avec les forces demande de calculer deux tensions que personne ne veut connaître. Ce montage est visible sur la carte dès le début, comme une montagne au loin (état « en vue »). Le joueur y arrive après avoir écrit plusieurs équations du mouvement à la manière de Newton, et il mesure ce qu'elles coûtent. La recette de Lagrange arrive alors comme un soulagement, et on peut la vérifier sur tout ce qu'on a déjà fait.

### 1.2 Ce que la mécanique analytique rapporte, et où le joueur le voit

| Ce qu'elle rapporte | Où le joueur le constate |
|---|---|
| Les forces de liaison (la tension d'un fil, la réaction d'un rail) n'apparaissent plus | D1 : le pendule sans tension ; D2 : le double pendule |
| Une seule recette pour toutes les coordonnées et tous les systèmes | D1 : la même recette donne l'équation d'un ressort et celle d'un circuit |
| Ce qui se conserve se lit dans la fonction, sans résoudre | D4 : la loi des aires en une ligne |
| L'état du système devient un point, et le mouvement une courbe | E1 : le portrait |
| Les bons calculs par petits pas respectent une propriété géométrique | E3 : le pas qui triche et le pas qui tient |
| Le vocabulaire que la physique statistique et la physique quantique réutilisent | E4 et la porte de sortie |

### 1.3 Ce qu'elle ne rapporte pas

Deux choses sont à dire dans le jeu, parce qu'un cours les tait souvent.

- Pour un seul oscillateur, Newton va plus vite. Le profit commence quand il y a des liaisons ou plusieurs coordonnées.
- La recette de Lagrange ne sait pas traiter le frottement sans un ajout. Toute l'île de l'amortissement se fait donc avec les forces.

### 1.4 L'idée de « balayer avant »

Jérôme part de son expérience : les étudiants à l'aise avaient déjà rencontré les notions. Des travaux de psychologie de l'apprentissage vont dans ce sens pour un délai court. Schwartz et Bransford (1998) montrent qu'une activité d'exploration prépare à tirer parti d'un exposé donné ensuite. Des études plus récentes sur des simulations explorées avant le cours trouvent un gain de compréhension, et pas de gain sur les faits simples.

Ces études portent sur une exploration suivie d'un cours dans l'heure ou dans la semaine. Elles ne disent rien d'un délai de deux ou trois ans. L'idée de Jérôme reste donc une hypothèse raisonnable, que le parcours peut servir, sans preuve directe.

Un risque existe dans l'autre sens : avoir tout vu peut donner l'impression de savoir. Le parcours y répond par un geste à la main dans chaque station (section 2).

## 2. Ce qui est gardé du jeu, et ce qui change

**Gardé.** La situation physique est posée avant toute question. Ce qui est admis est dit. Toute valeur affichée a une origine (lue, calculée, admise). Aucune note. Une mauvaise réponse se voit par sa conséquence. Le nom d'une notion n'arrive qu'à la trouvaille : aucun titre de station ne nomme la notion ni le savant. L'histoire et l'étymologie sont vérifiées avant d'entrer.

**Ce qui change.**

- **La durée est libre.** Une station peut prendre une demi-heure et se reprendre le lendemain. Le téléphone retient déjà les épisodes traversés ; il faudra retenir aussi l'endroit où l'on s'est arrêté dans une station.
- **Le joueur lit et écrit des formules.** L'écran principal devient une page de calcul dont les lignes restent visibles, à côté de la simulation.
- **Giac change de rôle.** Dans le jeu actuel il vérifie. Ici il est un instrument posé sur la paillasse : le joueur lui demande une dérivée ou une résolution, comme il lit un chronomètre.
- **Un geste à la main par station.** Chaque station isole un calcul court que le joueur fait lui-même une fois. Giac fait les répétitions et les calculs longs. La section 5 nomme ce geste pour chaque station.
- **Refaire le geste.** Sans note, le jeu peut proposer de refaire le geste d'une station une semaine plus tard, sur un autre montage. C'est le seul moyen que je vois de distinguer « j'ai vu » de « je sais refaire ».

## 3. Les outils mathématiques, et le bagage qu'ils demandent

Le critère est celui de `MATHS-FIL-CHANGEMENT.md` : le seuil est le bagage de calcul qu'il faut, quel que soit le niveau scolaire. La dernière colonne est donnée de mémoire, le texte des programmes du lycée n'ayant pas été relu aujourd'hui.

| Outil | Entre à la station | Bagage nécessaire | Au lycée français (de mémoire, à vérifier) |
|---|---|---|---|
| différence, puis différence de différences | A1 | les quatre opérations | — |
| dérivée | A1, A2 | une limite « quand le pas rétrécit » | première, spécialité |
| cosinus et sinus comme fonctions du temps | A2 | l'ombre du cercle (épisode 4 du jeu) | première, spécialité |
| dérivée d'un carré, d'un produit | A3 | la dérivée | première, terminale |
| développement près de zéro | A4 | la dérivée | après le bac |
| grandeurs sans dimension | A5 | les unités | — |
| exponentielle | B1 | une multiplication répétée (nœud C5 du fil) | première, spécialité |
| nombres complexes, exponentielle complexe | B2 | la flèche qui tourne (épisode 4) | terminale, option |
| tableau de nombres, valeurs propres | C1 | une somme et une différence | terminale, option ; après le bac |
| dérivée partielle | C3, D1 | dériver en gelant les autres lettres | après le bac |
| intégrale | D3 | l'aire sous une courbe (nœud C3 du fil) | terminale |
| fonction d'une fonction (l'action) | D3 | l'intégrale | après le bac |

Pour un élève de seconde, quatre objets sont à construire avant l'île de Lagrange : la dérivée, le cosinus comme fonction, la dérivée partielle et l'intégrale. Les nombres complexes ne servent qu'à l'île de l'amortissement. C'est ce qui justifie une route courte (section 4.2).

## 4. La carte

### 4.1 Cinq îles et une porte

| Île | Ce qu'on y fait | Stations |
|---|---|---|
| **A. Écrire le mouvement** | une équation dont l'inconnue est un mouvement | A1 à A5 |
| **B. Amortir, forcer** | le frottement, puis une poussée régulière | B1 à B3 |
| **C. Coupler** | deux oscillateurs, puis une file, puis une corde | C1 à C4 |
| **D. Poser autrement** | une seule fonction, et une recette | D0 à D5 |
| **E. L'espace des états** | position et impulsion côte à côte | E1 à E4 |
| **La porte** | trois belvédères vers l'onde de matière | section 6 |

Les îles A et C recouvrent des épisodes existants (le ressort, V1, V2, V3). Elles ne les remplacent pas : le jeu actuel fait trouver les lois par la mesure, ce parcours les réécrit en équations. Sur la carte, ce serait un second étage au-dessus des mêmes lieux.

### 4.2 Deux routes

- **La route courte**, sans nombres complexes : A1, A2, A3, A4, A5, puis C1, puis D0 à D4, puis E1 à E3. Quatorze stations. Elle suffit pour le premier objectif.
- **Le grand tour** ajoute l'île B, les stations C2 à C4, D5 et E4. Il couvre tout l'ordre d'idées de Jérôme.

### 4.3 Le parcours en un tableau

| Station | La situation | La question | L'outil qui naît | Le calcul qu'on emporte |
|---|---|---|---|---|
| A1. Le film image par image | une masse au bout d'un ressort, filmée | peut-on prévoir l'image suivante ? | la dérivée, l'équation différentielle | $m\,\ddot x = -k\,x$ |
| A2. Le mouvement deviné | la même, et l'ombre du cercle | quelle fonction convient ? | la solution, les conditions de départ | $x = A\cos(\omega_0 t + \varphi)$, $\omega_0 = \sqrt{k/m}$ |
| A3. Une équation dans les jauges | les deux jauges d'énergie | que dit une somme qui ne change pas ? | dériver une énergie | $\dot x\,(m\ddot x + kx) = 0$ |
| A4. Un seul nombre pour la bille | une bille au bout d'un fil | quelle coordonnée choisir ? | le degré de liberté, le développement près de zéro | $l\,\ddot\theta + g\sin\theta = 0$ |
| A5. Trois costumes | ressort, pendule, circuit | est-ce la même équation ? | les grandeurs sans dimension | $u'' + u = 0$ |
| B1. La cloche qui s'éteint | la masse dans l'huile | quelle fonction essayer ? | l'exponentielle comme essai | $r^2 + 2\lambda r + \omega_0^2 = 0$ |
| B2. La flèche qui rétrécit | un frottement faible | que faire d'une racine de nombre négatif ? | l'exponentielle complexe | $e^{i\theta} = \cos\theta + i\sin\theta$ |
| B3. Pousser au bon rythme | le support secoué | à quel rythme la réponse est-elle la plus grande ? | la réponse complexe | $X = \dfrac{a}{\omega_0^2 - \Omega^2 + 2i\lambda\Omega}$ |
| C1. Deux horloges, relues | deux masses, un petit ressort | existe-t-il des mouvements d'un seul rythme ? | les modes, les valeurs propres | $\omega_1^2 = k/m$, $\omega_2^2 = (k+2c)/m$ |
| C2. La file, relue | des masses à la file | quel rythme pour quelle ondulation ? | la relation entre rythme et longueur | $\omega = 2\sqrt{k/m}\,\lvert\sin(q/2)\rvert$ |
| C3. Quand les masses se touchent | la file de plus en plus serrée | que devient la règle des voisins ? | la dérivée partielle | $\partial_t^2 u = c^2\,\partial_x^2 u$ |
| C4. La corde tenue aux deux bouts | une corde fixée | quels mouvements gardent leur forme ? | les ondes stationnaires, la somme de modes | $f_n = n\,c/(2L)$ |
| D0. Le problème qui fâche | deux pendules accrochés l'un à l'autre | combien d'inconnues, avec les forces ? | la liaison, les coordonnées libres | un inventaire : 6 inconnues, 2 utiles |
| D1. La recette | ressort, pendule, circuit, déjà connus | la recette redonne-t-elle leurs équations ? | la fonction $L = T - V$ | $\dfrac{d}{dt}\dfrac{\partial L}{\partial \dot q} - \dfrac{\partial L}{\partial q} = 0$ |
| D2. Le problème qui fâche, résolu | le double pendule | quelles équations, et quels rythmes ? | la recette à deux coordonnées | $\omega^2 = (2 \pm \sqrt2)\,g/l$ |
| D3. Tous les voyages possibles | une balle lancée qui retombe | qu'a de particulier le vrai trajet ? | l'action, le calcul des variations | $S(\varepsilon) = S_0 + \tfrac16\,m\,\tau^3\varepsilon^2$, où $\tau$ est la durée |
| D4. Ce qui ne bouge pas | une masse attirée vers un centre | que se passe-t-il quand une coordonnée manque dans $L$ ? | l'impulsion associée | $m\,r^2\dot\varphi = \text{constante}$ |
| D5. La file en une ligne | la file de C2 | la recette avale-t-elle cent masses ? | une fonction pour un milieu | l'équation de C2, puis celle de C3 |
| E1. Le portrait | le ressort, le pendule | à quoi ressemble un mouvement vu en position et en élan ? | l'espace des états | une ellipse par énergie |
| E2. La vitesse cède sa place | les mêmes | peut-on tout écrire avec l'élan ? | la fonction $H$ | $\dot q = \partial H/\partial p$, $\dot p = -\partial H/\partial q$ |
| E3. Le pas qui triche, le pas qui tient | le ressort calculé par petits pas | pourquoi l'un des calculs s'emballe-t-il ? | la conservation de l'aire | un déterminant égal à 1 |
| E4. Deux grandeurs, une opération | deux grandeurs quelconques | comment savoir si une grandeur se conserve ? | le crochet | $\dot f = \{f, H\}$, $\{x, p\} = 1$ |

## 5. Station par station

Chaque station dit la situation, la question, le geste à la main, ce que fait Giac, les noms donnés à la trouvaille, le repère d'histoire avec son état de vérification, les jonctions avec le jeu, et l'endroit où le calcul reviendra dans un cursus.

Le ressort et la masse sont ceux du jeu : $k = 4$ N/m et $m = 100$ g, soit $\omega_0 = 6{,}32$ rad/s et une période de $0{,}994$ s.

### Île A — Écrire le mouvement

#### A1 — Le film image par image

**Situation.** La masse est filmée. On relève sa position toutes les $h = 0{,}05$ s.

**Question.** Avec les deux dernières images, peut-on prévoir la suivante ?

**À la main.** La vitesse entre deux images est une différence divisée par $h$. Le changement de vitesse est une différence de différences. La loi du ressort (épisode 1) et la loi du mouvement donnent la règle

$$x_{n+1} = 2x_n - x_{n-1} - \frac{k}{m}\,h^2\,x_n .$$

Ici $\frac{k}{m}h^2 = 0{,}1$, donc $x_{n+1} = 1{,}9\,x_n - x_{n-1}$. Le joueur calcule trois images.

| Image | 0 | 1 | 2 | 3 | 4 | 5 | 10 |
|---|---|---|---|---|---|---|---|
| Règle (cm) | 5,000 | 4,750 | 4,025 | 2,897 | 1,480 | −0,085 | −4,997 |
| Formule de A2 (cm) | 5,000 | 4,752 | 4,033 | 2,914 | 1,506 | −0,052 | −4,999 |

La règle donne une période de $0{,}9893$ s, contre $0{,}9935$ s : un écart de 0,4 %.

**Trouvaille.** Quand le pas rétrécit, la règle devient $m\,\ddot x = -k\,x$. Noms : *dérivée*, *dérivée seconde*, *équation différentielle*.

**Admis.** L'image 1 vaut $0{,}95 \times x_0$ pour une masse lâchée sans vitesse.

**Histoire.** Non vérifiée pour cette station : la date à laquelle la loi du mouvement s'écrit comme une équation entre dérivées, et par qui.

**Jonctions.** Épisode 1 (la loi du ressort) ; nœuds C2, C6 et C7 du fil du changement. La station E3 montrera que cette règle est déjà « le pas qui tient ».

**Plus tard.** L'oscillateur harmonique est au programme de première année de classe préparatoire.

#### A2 — Le mouvement deviné

**Situation.** La même masse, et le disque de l'épisode 4 dont l'ombre va et vient.

**Question.** Quelle fonction, dérivée deux fois, redonne elle-même avec un signe moins ?

**À la main.** Sur le cercle, dériver revient à tourner la flèche d'un quart de tour et à la multiplier par $\omega$. Deux fois : un demi-tour et $\omega^2$. Le joueur en tire $\ddot x = -\omega^2 x$ pour $x = A\cos(\omega t + \varphi)$.

**Giac.**
- `simplify(diff(A*cos(w*t+p),t,2)+w^2*A*cos(w*t+p))` → `0`
- `solve(-m*w^2+k=0,w)` → `list[-sqrt(k*m)/m,sqrt(k*m)/m]`
- `desolve(diff(y(t),t,2)+w^2*y(t)=0,y(t))` → `c_0*cos(w*t)-c_1*sin(w*t)`
- `desolve([y''+4*y=0,y(0)=1,y'(0)=0],y)` → `cos(2*x)`

**Trouvaille.** Le rythme ne dépend que de $k$ et de $m$. Deux nombres restent libres, et ce sont la position et la vitesse de départ. Noms : *pulsation propre*, *conditions initiales*, *phase*.

**Histoire (vérifiée).** En 1743, Euler publie la méthode pour les équations linéaires à coefficients constants : essayer $e^{zx}$ ramène l'équation différentielle à une équation algébrique. Il la connaissait dès 1739, par sa correspondance avec Jean Bernoulli. Selon l'historien Katz (1987), c'est en cherchant les solutions de ces équations qu'Euler a été amené à traiter le sinus et le cosinus comme des fonctions que l'on dérive. La trigonométrie des fonctions serait donc née d'un problème d'équations différentielles.

**Jonctions.** Épisodes 3b et 4.

**Plus tard.** Première année.

#### A3 — Une équation dans les jauges

**Situation.** Les deux jauges de l'épisode 5 : l'énergie du mouvement et celle du ressort. Leur somme ne bouge pas.

**Question.** Si la somme ne change pas, que vaut sa dérivée, instant après instant ?

**À la main.** Dériver $E = \tfrac12 m\,\dot x^2 + \tfrac12 k\,x^2$.

**Giac.** `factor(diff(1/2*m*diff(x(t),t)^2+1/2*k*x(t)^2,t))` → `diff(x(t),t)*(m*diff(x(t),t,2)+k*x(t))`

**Trouvaille.** L'équation du mouvement était contenue dans l'énergie. Une seule fonction suffit donc à dire le mouvement.

**Ce que la station prépare.** Avec deux coordonnées, une somme constante ne donne qu'une équation pour deux inconnues. Il faudra une autre fonction : ce sera celle de D1.

**Histoire.** Déjà dans le jeu : 's Gravesande, Leyde, 1722 (épisode 5).

**Jonctions.** Épisodes 5a et 5b.

#### A4 — Un seul nombre pour la bille

**Situation.** Une bille au bout d'un fil de 1 m.

**Question.** La bille a deux coordonnées, $x$ et $y$, liées par la longueur du fil. Quel nombre unique dit où elle est ?

**À la main.** Avec l'angle $\theta$ : $E = \tfrac12 m\,l^2\dot\theta^2 + m\,g\,l\,(1 - \cos\theta)$. Dériver comme en A3.

**Giac.**
- la dérivée de l'énergie, factorisée → `diff(th(t),t)*l*(diff(th(t),t,2)*l+g*sin(th(t)))*m`
- `taylor(sin(x),x=0,5)` → `x-1/6*x^3+1/120*x^5+x^6*order_size(x)`
- `taylor(m*g*l*(1-cos(x)),x=0,3)` → `g*l*m/2*x^2+x^4*order_size(x)`

**Trouvaille.** $l\,\ddot\theta + g\sin\theta = 0$. Aux petits angles, $\sin\theta \approx \theta$ et l'on retrouve le ressort. Le fond de n'importe quel creux ressemble à une parabole, et c'est pour cela que l'oscillateur est partout. La tension du fil n'est apparue nulle part. Noms : *degré de liberté*, *petites oscillations*, *linéariser*.

| Angle de lâcher | 5° | 20° | 45° | 90° |
|---|---|---|---|---|
| Période calculée par petits pas | 2,007 s | 2,021 s | 2,086 s | 2,368 s |

La formule des petits angles donne $2{,}006$ s. L'isochronisme de l'épisode 2 n'est donc qu'approché.

**Histoire.** Non vérifiée : Huygens et la cycloïde ; Taylor et le développement.

**Jonctions.** Épisodes 2, 6a, 6b. Pour la liaison chimique de l'épisode 7, Giac donne `taylor(D*(1-exp(-a*x))^2,x=0,3)` → `D*a^2*x^2-D*a^3*x^3+x^4*order_size(x)` : la raideur d'une liaison est $2Da^2$, ce que `lib/liaison.js` utilise déjà.

#### A5 — Trois costumes

**Situation.** Le ressort, le pendule aux petits angles, et un circuit fait d'une bobine et d'un condensateur.

**Question.** Peut-on écrire les trois équations avec les mêmes lettres ?

**À la main.** Ranger les trois équations, puis mesurer le temps en unités de $1/\omega_0$ et l'écart en unités de l'écart de départ.

| | Ressort | Pendule | Circuit |
|---|---|---|---|
| Équation | $m\ddot x + kx = 0$ | $l\ddot\theta + g\theta = 0$ | $L\ddot q + q/C = 0$ |
| Ce qui résiste au changement | $m$ | $l$ | $L$ |
| Ce qui rappelle | $k$ | $g$ | $1/C$ |
| $\omega_0$ | $\sqrt{k/m}$ | $\sqrt{g/l}$ | $1/\sqrt{LC}$ |
| Énergie du mouvement | $\tfrac12 m\dot x^2$ | $\tfrac12 ml^2\dot\theta^2$ | $\tfrac12 L\,i^2$ |
| Énergie de position | $\tfrac12 kx^2$ | $\tfrac12 mgl\,\theta^2$ | $q^2/(2C)$ |

**Giac.**
- `mksa(sqrt(4_(N/m)/0.1_kg))` → `6.32455532034_(s^-1.0)`
- `mksa(1/sqrt(0.1_H*10e-6_F))` → `1000.0_(s^-1.0)`

**Trouvaille.** Une seule équation, $u'' + u = 0$. Noms : *grandeur sans dimension*, *analogie*.

**Sur les mots de Jérôme.** « Coordonnées réduites » recouvre ici deux choses : des grandeurs sans dimension, et un dictionnaire entre mécanique et électricité. Les *coordonnées généralisées* de Lagrange sont une troisième chose (D0), et les *coordonnées normales* une quatrième (C1). Le parcours gagne à les séparer.

**Histoire (vérifiée).** Savary remarque le premier, en 1827, qu'une décharge peut osciller. Kelvin en donne la théorie en 1853. Feddersen montre par l'expérience, en 1859, qu'une étincelle de décharge est faite d'oscillations amorties.

**Jonctions.** `ZONE-ELECTRICITE.md`.

**Plus tard.** Première année : circuit LC et système masse-ressort sont traités ensemble.

### Île B — Amortir, forcer

Cette île se fait avec les forces. La recette de l'île D ne la simplifierait pas.

#### B1 — La cloche qui s'éteint

**Situation.** La masse oscille dans l'huile. Le frottement est proportionnel à la vitesse : $-\alpha\,\dot x$.

**Question.** Le cosinus ne convient plus. Quelle fonction essayer ?

**À la main.** Poser $2\lambda = \alpha/m$, essayer $e^{rt}$, mettre $e^{rt}$ en facteur.

**Giac.**
- `factor(diff(exp(r*t),t,2)+2*la*diff(exp(r*t),t)+w0^2*exp(r*t))` → `(2*la*r+r^2+w0^2)*exp(r*t)`
- `csolve(r^2+2*la*r+w0^2=0,r)` → `list[-la+sqrt(la^2-w0^2),-la-sqrt(la^2-w0^2)]`
- la dérivée de l'énergie le long du mouvement → `-al*(diff(x(t),t))^2`

**Trouvaille.** Une équation différentielle est devenue une équation du second degré. Si le frottement est fort, deux racines négatives : la masse revient sans osciller. Avec le ressort du jeu, la frontière est à $\alpha = 1{,}26$ kg/s. L'énergie, elle, diminue comme $-\alpha\,\dot x^2$. Noms : *équation caractéristique*, *régime apériodique*, *régime critique*.

**Où va l'énergie.** Elle chauffe l'huile. C'est la jonction avec `LIGNE-CHALEUR.md`, et le point auquel Jérôme tient : garder le frottement, c'est garder l'entrée de la thermodynamique.

**Histoire.** Voir A2 (Euler, 1743).

**Plus tard.** Première année : oscillateurs amortis, circuit RLC.

#### B2 — La flèche qui rétrécit

**Situation.** Un frottement faible, $\alpha = 0{,}1$ kg/s. La racine carrée de B1 porte alors sur un nombre négatif.

**Question.** Sur une équation d'essai, $\ddot y + 2\dot y + 5y = 0$, les racines sont $-1 \pm 2i$. Que veut dire $e^{(-1+2i)t}$ ?

**À la main.** Vérifier que $\cos\theta + i\sin\theta$, dérivé, est multiplié par $i$. C'est la propriété d'une exponentielle. La flèche de l'épisode 4 tourne, et le facteur $e^{-\lambda t}$ la raccourcit.

**Giac.**
- `csolve(r^2+2*r+5=0,r)` → `list[-1+2*i,-1-2*i]`
- `diff(exp(i*x),x)` → `i*exp(i*x)`
- `exp2trig(exp(i*x))` → `cos(x)+i*sin(x)`
- `desolve([y''+2*y'+5*y=0,y(0)=1,y'(0)=0],y)` → `exp(-x)*(cos(2*x)+1/2*sin(2*x))`

**Trouvaille.** Le mouvement est un cosinus dont l'amplitude fond. Avec $\alpha = 0{,}1$ kg/s : pseudo-période $0{,}997$ s, amplitude divisée par $1{,}65$ à chaque aller-retour, facteur de qualité $6{,}3$. Noms : *nombre complexe*, *régime pseudo-périodique*, *facteur de qualité*.

**Histoire (vérifiée).** La formule paraît en 1748 dans l'*Introductio in analysin infinitorum* d'Euler. Roger Cotes en connaissait une forme inverse dès 1714. Ni l'un ni l'autre ne la relie au cercle : il faut attendre le plan complexe de Wessel, Argand et Gauss, vers 1800. L'image de la flèche qui tourne est donc postérieure à la formule d'un demi-siècle.

**Jonctions.** Épisode 4.

#### B3 — Pousser au bon rythme

**Situation.** Le support du ressort est secoué régulièrement, à la pulsation $\Omega$.

**Question.** Après un moment, à quel rythme bouge la masse, et de combien ?

**À la main.** Essayer $X\,e^{i\Omega t}$ dans $\ddot x + 2\lambda\dot x + \omega_0^2 x = a\,e^{i\Omega t}$ : dériver revient à multiplier par $i\Omega$.

**Giac.**
- `abs(a/(w0^2-W^2+2*i*la*W))` → `abs(a)/sqrt((w0^2-W^2)^2+(2*la*W)^2)`
- `solve(diff((w0^2-W^2)^2+4*la^2*W^2,W)=0,W)` → `list[0,-sqrt(-2*la^2+w0^2),sqrt(-2*la^2+w0^2)]`
- `desolve(y''+2*y'+5*y=cos(2*x),y)` → `exp(-x)*(c_0*cos(2*x)+c_1*sin(2*x))+(cos(2*x)+4*sin(2*x))/17`
- sans frottement, au rythme propre, départ au repos : `desolve([y''+y=cos(x),y(0)=0,y'(0)=0],y)`, puis `normal` → `1/2*x*sin(x)`

**Trouvaille.** La réponse est la somme d'un mouvement qui s'éteint et d'un mouvement qui dure, au rythme de la poussée. L'amplitude passe par un maximum près de $\omega_0$ : avec $\alpha = 0{,}1$ kg/s, à $6{,}29$ rad/s, et elle vaut $6{,}3$ fois le déplacement obtenu en poussant très lentement. Sans frottement, elle grandit sans fin, comme $\tfrac12 t\sin t$. Noms : *régime transitoire*, *régime permanent*, *résonance*.

**À dire.** Le maximum d'amplitude n'existe que si $\lambda < \omega_0/\sqrt2$. Et comme l'équation est linéaire, la réponse à deux poussées est la somme des deux réponses.

**Histoire (vérifiée).** Euler écrit en 1739 un mémoire, publié en 1750, où figure la première équation différentielle d'un oscillateur poussé par une force sinusoïdale ; la résonance y sort du calcul. Il y est conduit par un rapport de Krafft sur deux horloges posées sur le même support, qui s'influençaient, alors qu'il travaillait sur les marées. Le mémoire est resté longtemps ignoré.

**Jonctions.** Épisode 7a (pousser une molécule au bon rythme), V3 (les cadences où la corde s'emballe), V1 (les deux horloges de Huygens).

**Plus tard.** Première année : régime sinusoïdal forcé, notation complexe, résonance.

### Île C — Coupler

#### C1 — Deux horloges, relues

**Situation.** Le montage de V1 : deux masses de 100 g, deux ressorts de 4 N/m, un petit ressort de 0,5 N/m entre elles.

**Question.** Existe-t-il des mouvements où les deux masses gardent le même rythme ?

**À la main.** Écrire les deux équations, les additionner, puis les soustraire. La somme $s = x_1 + x_2$ et la différence $d = x_1 - x_2$ obéissent chacune à l'équation d'un ressort seul.

**Giac.**
- `eigenvals([[k+c,-c],[-c,k+c]])` → `k,k+2*c`
- `egv([[k+c,-c],[-c,k+c]])` → `[[-1,1],[-1,-1]]`

**Trouvaille.** Deux rythmes : $6{,}32$ rad/s (ensemble) et $7{,}07$ rad/s (en opposition). Tout mouvement est un mélange des deux, et l'énergie passe d'une masse à l'autre en $4{,}2$ s, ce que V1 a fait mesurer. Noms : *mode propre*, *coordonnées normales*, *valeur propre*, *battement*.

**Histoire (vérifiée).** Lagrange traite les petites oscillations d'un système dans un mémoire écrit entre 1762 et 1765, puis dans son livre de 1788. L'équation qui donne les rythmes prendra le nom d'« équation séculaire », venu des lentes inégalités des planètes. Non vérifié : l'origine du mot allemand *Eigenwert*.

**Jonctions.** V1.

#### C2 — La file, relue

**Situation.** La file de V2. La masse numéro $n$ est tirée par ses deux voisines.

**Question.** Si la file ondule comme un sinus, à quel rythme le fait-elle ?

**À la main.** Écrire $m\,\ddot u_n = k\,(u_{n+1} - 2u_n + u_{n-1})$, la « règle des voisins », et essayer $u_n = \sin(nq)\cos(\omega t)$.

**Giac.**
- `trigsimplify(texpand(-4*k*sin(q/2)^2*sin(n*q)-k*(sin((n+1)*q)-2*sin(n*q)+sin((n-1)*q))))` → `0`
- trois masses entre deux murs : `eigenvals([[2,-1,0],[-1,2,-1],[0,-1,2]])` → `sqrt(2)+2,2,-sqrt(2)+2`
- `taylor(2*sqrt(40)*sin(q/2),q=0,3)` → `2*sqrt(10)*q-sqrt(10)/12*q^3+q^4*order_size(q)`

**Trouvaille.** $\omega = 2\sqrt{k/m}\,\lvert\sin(q/2)\rvert$. Les grandes ondulations vont toutes à la même vitesse ; les courtes sont plus lentes. Nom : *relation de dispersion*.

**Histoire (vérifiée).** En 1759, Lagrange étudie la corde chargée de masses et en donne la solution ; son passage à la limite d'une infinité de masses est jugé fautif par Truesdell. Déjà dans le jeu : Jean Bernoulli, Bâle, 1727.

**Jonctions.** V2.

#### C3 — Quand les masses se touchent

**Situation.** La file de plus en plus serrée, jusqu'à la corde.

**Question.** Que devient la règle des voisins quand l'écart $a$ entre deux masses rétrécit ?

**À la main.** Sur un sinus, calculer la différence de différences et la diviser par $a^2$.

**Giac.**
- `series(sin(x+a)-2*sin(x)+sin(x-a),a=0,4)` → `-sin(x)*a^2+1/12*sin(x)*a^4+a^5*order_size(a)`
- une bosse qui glisse : `simplify(diff(exp(-(x-c*t)^2),t,2)-c^2*diff(exp(-(x-c*t)^2),x,2))` → `0`

**Trouvaille.** La règle des voisins devient une dérivée seconde par rapport à la place. L'inconnue $u(x,t)$ dépend de deux variables : $\partial_t^2 u = c^2\,\partial_x^2 u$. Noms : *dérivée partielle*, *équation des ondes*.

**Histoire (vérifiée).** D'Alembert publie ses deux mémoires sur la corde vibrante en 1747, à l'Académie de Berlin.

**Jonctions.** V2, V3, M6 ; nœud C8 du fil du changement.

**Plus tard.** Deuxième année, filière PC : établir l'équation de d'Alembert pour la corde.

#### C4 — La corde tenue aux deux bouts

**Situation.** La corde de V3, fixée à ses deux extrémités.

**Question.** Quels mouvements gardent leur forme ?

**À la main.** Ajouter deux ondes qui vont en sens contraires ; imposer que les bouts ne bougent pas.

**Giac.** `simplify(texpand(sin(q*x-w*t)+sin(q*x+w*t)-2*sin(q*x)*cos(w*t)))` → `0`

**Trouvaille.** Seules certaines formes tiennent, avec un nombre entier de fuseaux : $f_n = n\,c/(2L)$. Tout mouvement de la corde est une somme de ces formes. Noms : *onde stationnaire*, *nœud*, *ventre*, *harmonique*.

**Histoire (vérifiée).** En 1753, Daniel Bernoulli soutient que les courbes de d'Alembert et d'Euler ne sont que des combinaisons de vibrations simples. Euler salue son travail sur le son, et doute qu'une somme de sinus puisse donner toutes les formes. La dispute dure des décennies.

**Jonctions.** V3, M6 ; nœud C9.

**Plus tard.** Première année : modes propres d'une corde fixée. Le programme s'en sert, par analogie, pour introduire les niveaux d'énergie quantiques.

### Île D — Poser autrement

#### D0 — Le problème qui fâche

**Situation.** Un pendule accroché sous un autre. Deux billes de même masse, deux tiges de même longueur.

**Question.** Avec les forces, combien d'inconnues ?

**À la main.** Un inventaire, sans calcul. Quatre coordonnées, deux longueurs imposées, deux tensions inconnues : six inconnues, dont deux seulement décrivent le mouvement. Le joueur écrit les quatre équations de Newton et constate que tout le travail consiste à se débarrasser des tensions.

**Trouvaille.** Deux angles suffisent à dire où est le système. Noms : *liaison*, *coordonnées généralisées*.

**Histoire (vérifiée).** En 1743, d'Alembert donne dans son *Traité de dynamique* un principe général pour le mouvement de corps liés entre eux. Lagrange le reformule avec la méthode des déplacements virtuels et en tire ses équations. Son livre de 1788, la *Méchanique analitique*, annonce dès l'avertissement qu'on n'y trouvera aucune figure.

**Jonctions.** A4, où la tension avait déjà disparu sans qu'on le remarque.

#### D1 — La recette

**Situation.** Les systèmes déjà résolus : le ressort, le pendule, le circuit, les deux masses couplées.

**Question.** Une recette est proposée. Redonne-t-elle les équations connues ?

**La recette, admise à ce stade.** Choisir les coordonnées $q$. Écrire l'énergie du mouvement $T$ et l'énergie de position $V$. Former $L = T - V$. Pour chaque coordonnée, écrire

$$\frac{d}{dt}\frac{\partial L}{\partial \dot q} - \frac{\partial L}{\partial q} = 0 .$$

**À la main.** Le ressort : $L = \tfrac12 m\dot x^2 - \tfrac12 kx^2$. Dériver par rapport à $\dot x$ en la traitant comme une lettre à part, puis par rapport à $x$. On retrouve $m\ddot x + kx = 0$.

**Giac.** La vitesse est d'abord une lettre ; on la remplace par une dérivée après coup (`subst`).
- le pendule, $L = \tfrac12 m l^2 w^2 + m g l\cos a$ → `g*l*m*sin(A(t))+l^2*m*diff(A(t),t,2)`
- le circuit, $L = \tfrac12 b\,\dot q^2 - q^2/(2c_0)$ → `(b*c0*diff(Q(t),t,2)+Q(t))/c0`
- les deux masses couplées, écrites avec $s$ et $d$ → `-1/2*c*d^2-1/4*d^2*k-1/4*k*s^2+1/4*m*vd^2+1/4*m*vs^2` : la fonction se sépare en deux morceaux indépendants.

**Trouvaille.** La recette redonne tout, y compris pour un circuit, où il n'y a ni masse ni force. Pour le pendule, la tension n'est jamais écrite. Noms : *lagrangien*, *équations de Lagrange*.

**Ce qui reste admis.** Pourquoi $T - V$ et non $T + V$. La réponse est en D3.

**Plus tard.** Troisième année de licence ou école. Je n'ai trouvé la mécanique analytique dans aucun extrait de programme de classe préparatoire.

#### D2 — Le problème qui fâche, résolu

**Situation.** Le double pendule de D0.

**Question.** Quelles sont ses équations, et à quels rythmes oscille-t-il doucement ?

**À la main.** Écrire $T$ et $V$. La vitesse de la seconde bille est la somme de deux flèches :

$$L = m l^2\dot\theta_1^2 + \tfrac12 m l^2\dot\theta_2^2 + m l^2\dot\theta_1\dot\theta_2\cos(\theta_1 - \theta_2) + 2mgl\cos\theta_1 + mgl\cos\theta_2 .$$

**Giac.** Avec `normal` :
- première équation → `2*g*l*m*sin(A1(t))+l^2*m*cos(A1(t)-(A2(t)))*diff(A2(t),t,2)+2*l^2*m*diff(A1(t),t,2)+l^2*m*(diff(A2(t),t))^2*sin(A1(t)-(A2(t)))`
- seconde équation → `g*l*m*sin(A2(t))+l^2*m*cos(A1(t)-(A2(t)))*diff(A1(t),t,2)-l^2*m*(diff(A1(t),t))^2*sin(A1(t)-(A2(t)))+l^2*m*diff(A2(t),t,2)`
- aux petits angles : `solve(det([[2*(g/l-s),-s],[-s,g/l-s]])=0,s)` → $(2 \pm \sqrt2)\,g/l$

**Trouvaille.** Deux équations, obtenues sans une seule tension. Aux petits angles, deux modes, comme en C1 : pour des tiges de 1 m, des périodes de $2{,}62$ s et $1{,}09$ s, que le joueur chronomètre sur la simulation. Aux grands angles, personne ne sait écrire la solution. On revient aux petits pas de A1, et deux lâchers presque identiques se séparent vite.

**À dire.** La recette donne les équations. Elle ne les résout pas.

**Jonctions.** C1 ; le moteur de dessin en volume de l'essai M4 pourrait montrer le montage.

#### D3 — Tous les voyages possibles

**Situation.** Une balle lancée vers le haut retombe dans la main après une durée $\tau$ (la lettre `T` dans les commandes de cette station).

**Question.** Parmi tous les trajets qui partent et arrivent au même endroit aux mêmes instants, qu'a de particulier celui que suit la balle ?

**À la main.** Pour chaque trajet, on calcule un nombre : la somme, tout au long du voyage, de la fonction $L$ de D1. Le vrai trajet est $x = \tfrac12 g\,t\,(\tau-t)$. On lui ajoute une bosse $\varepsilon\,t\,(\tau-t)$ et l'on intègre des polynômes. Le calcul général, pour une bosse quelconque, demande une intégration par parties ; il est montré une fois, ligne à ligne.

**Giac.**
- la balle : `normal(int(1/2*m*diff(X,t)^2-m*g*X,t,0,T))` avec la bosse → `1/6*T^3*eps^2*m-1/24*T^3*g^2*m`
- le ressort, avec une bosse $\varepsilon\sin(\pi t/T)$ : pente en $\varepsilon = 0$ → `0` ; coefficient de $\varepsilon^2$ → `(-T^2*m*w^2+m*pi^2)/(4*T)`

**Trouvaille.** Pour la balle, $S(\varepsilon) = S_0 + \tfrac16\,m\,\tau^3\varepsilon^2$. Toute bosse, dans un sens ou dans l'autre, augmente le nombre : le vrai trajet est au fond d'une cuvette. En demandant que la pente soit nulle pour toutes les bosses possibles, on retrouve la recette de D1, et le signe moins qui sépare les deux énergies dans $L$ s'explique. Noms : *action*, *calcul des variations*.

**À dire.** Pour le ressort du jeu, le coefficient vaut $+0{,}74$ pour un voyage de $0{,}25$ s, $0$ pour $0{,}497$ s (une demi-période) et $-0{,}42$ pour $0{,}75$ s. L'action n'est donc « la moindre » que pour les voyages courts. Le mot juste est *stationnaire*.

**Histoire (vérifiée).** Jean Bernoulli pose en juin 1696 le problème de la courbe de descente la plus rapide ; cinq solutions paraissent en mai 1697. Euler généralise la méthode en 1744. Maupertuis lit son mémoire le 15 avril 1744, en partant d'un problème d'optique, la réfraction, et l'étend à la mécanique en 1746. Lagrange invente son algorithme des variations en 1755. Hamilton publie sa méthode générale en 1834 et 1835, en reprenant des outils qu'il avait créés pour l'optique. Naissance par un défi, puis par l'optique.

**Jonctions.** `LIGNE-OPTIQUE.md` (le chemin de la lumière) ; nœud C3 du fil.

#### D4 — Ce qui ne bouge pas

**Situation.** Une masse glisse sur une table, attirée vers un trou central. On la repère par sa distance $r$ et son angle $\varphi$.

**Question.** L'angle $\varphi$ n'apparaît pas dans $L$. Qu'est-ce que la recette en tire ?

**À la main.** $L = \tfrac12 m(\dot r^2 + r^2\dot\varphi^2) + K/r$. La dérivée par rapport à $\varphi$ est nulle.

**Giac.**
- `diff(1/2*m*(vr^2+r^2*vph^2)-V(r),ph)` → `0`
- `diff(1/2*m*(vr^2+r^2*vph^2)-V(r),vph)` → `1/2*m*r^2*2*vph`
- l'équation en $r$, pour l'attraction en $K/r$ → `(K+m*diff(R(t),t,2)*(R(t))^2-m*(R(t))^3*(W(t))^2)/(R(t))^2`

**Trouvaille.** $m\,r^2\dot\varphi$ reste constant : la loi des aires, en une ligne. Tourner la table ne change rien au problème, et une grandeur se conserve. Si $L$ ne dépend pas du temps, c'est l'énergie qui se conserve. Noms : *coordonnée cyclique*, *moment conjugué*.

**Histoire (vérifiée).** Emmy Noether donne l'énoncé général en 1918 : son mémoire est présenté à Göttingen par Felix Klein en juillet. Les sources lues hésitent entre le 16 et le 26.

**Jonctions.** Épisode 4 (les lunes de Jupiter).

#### D5 — La file en une ligne

**Situation.** La file de C2, avec autant de masses qu'on veut.

**Question.** La recette supporte-t-elle cent coordonnées ?

**À la main.** $L = \sum \tfrac12 m\,\dot u_n^2 - \sum \tfrac12 k\,(u_{n+1} - u_n)^2$. Appliquer la recette à la masse $n$.

**Trouvaille.** L'équation de C2 sort en une ligne. En serrant les masses, $L$ devient une somme sur toute la corde, et la recette donne l'équation des ondes de C3. C'est par là qu'on décrit un milieu continu, puis un champ.

**Vérification.** Non essayée dans Giac.

### Île E — L'espace des états

#### E1 — Le portrait

**Situation.** Le ressort, puis le pendule. On porte la position à l'horizontale et l'élan $p = m\,\dot x$ à la verticale.

**Question.** À quoi ressemble un mouvement ?

**À la main.** Tracer la courbe d'énergie constante $p^2/(2m) + kx^2/2 = E$.

**Trouvaille.** Pour le ressort, une ellipse par énergie. Un point du dessin dit tout de l'état, et deux mouvements différents ne passent jamais par le même point. Pour le pendule, des boucles fermées quand il oscille, des vagues quand il tourne, et une courbe frontière entre les deux. Noms : *espace des phases*, *portrait de phase*.

**Histoire (vérifiée).** Les manuels attribuent l'espace des phases à Liouville, en 1838. Son article ne parle ni d'espace des phases ni de mécanique : c'est un résultat sur des équations différentielles, que Jacobi puis Boltzmann appliquent ensuite au mouvement.

#### E2 — La vitesse cède sa place

**Situation.** Les mêmes systèmes.

**Question.** Peut-on écrire le mouvement avec la position et l'élan, sans la vitesse ?

**À la main.** Définir $p = \partial L/\partial \dot q$, puis $H = p\,\dot q - L$, et remplacer $\dot q$ par son expression en $p$.

**Giac.**
- le ressort : `normal(subst(p*v-(1/2*m*v^2-1/2*k*x^2),v=p/m))` → `(k*m*x^2+p^2)/(2*m)`
- ses équations → `[2*p/(2*m),-k*2*x/2]`, soit $\dot x = p/m$ et $\dot p = -kx$
- le pendule : → `(-2*g*l^3*m^2*cos(a)+p^2)/(2*l^2*m)`, puis `[2*p/(2*m*l^2),-m*g*l*sin(a)]`

**Trouvaille.** $H$ est l'énergie, écrite avec $p$. Une équation du second ordre devient deux équations du premier ordre, presque symétriques : $\dot q = \partial H/\partial p$ et $\dot p = -\partial H/\partial q$. Noms : *hamiltonien*, *équations canoniques*.

**Histoire.** Hamilton, 1834 et 1835 (vérifié en D3). Non vérifié : Legendre et le nom de la transformation.

#### E3 — Le pas qui triche et le pas qui tient

**Situation.** On calcule le ressort par petits pas, de deux façons. Dans la première, la position et l'élan avancent ensemble, à partir des anciennes valeurs. Dans la seconde, la position avance d'abord, et l'élan utilise la nouvelle position.

**Question.** Pourquoi le premier calcul s'emballe-t-il ?

**À la main.** Chaque pas transforme un petit carré du portrait en un parallélogramme. Calculer son aire, c'est calculer un déterminant.

**Giac.**
- premier pas : `det([[1,h/m],[-h*k,1]])` → `(h^2*k+m)/m`
- second pas : `det([[1,h/m],[-h*k,1-h^2*k/m]])` → `1`

**Trouvaille.** Le premier pas agrandit les aires à chaque fois, et l'énergie avec elles. Le second les garde.

| Pas de temps | Premier calcul, après dix périodes | Second calcul, sur dix périodes |
|---|---|---|
| 0,05 s | énergie multipliée par 170 millions | entre 0,86 et 1,19 fois l'énergie de départ |
| 0,01 s | énergie multipliée par 53 | entre 0,97 et 1,03 fois |

Le vrai mouvement conserve les aires du portrait. Un calcul qui respecte cette propriété ne dérive pas. Le second pas est exactement la règle de A1 : le joueur l'utilisait depuis le début. Noms : *conservation de l'aire*, *théorème de Liouville*.

**Pourquoi cette station compte.** C'est l'endroit où Hamilton sert à quelqu'un qui programme, et où le moteur du jeu devient un objet d'étude.

**Jonctions.** A1 ; nœud C7 du fil ; les modules de `src/lib/`.

#### E4 — Deux grandeurs, une opération

**Situation.** Deux grandeurs quelconques, fonctions de la position et de l'élan.

**Question.** Comment savoir, sans résoudre, si une grandeur se conserve ?

**À la main.** Définir $\{f, g\} = \dfrac{\partial f}{\partial x}\dfrac{\partial g}{\partial p} - \dfrac{\partial f}{\partial p}\dfrac{\partial g}{\partial x}$ et calculer $\{x, p\}$.

**Giac.** Après `pb(f,g):=diff(f,x)*diff(g,p)-diff(f,p)*diff(g,x)` :
- `pb(x,p)` → `1`
- `pb(p,p^2/(2*m)+k*x^2/2)` → `-k*2*x/2`
- le crochet de l'énergie avec elle-même, avec `normal` → `0`

**Trouvaille.** La dérivée de toute grandeur est son crochet avec $H$. Une grandeur se conserve quand ce crochet est nul. Nom : *crochet de Poisson*.

**Histoire (vérifiée).** Poisson lit son mémoire à l'Académie des sciences le 16 octobre 1809. Le crochet y naît d'un calcul de perturbations planétaires, dans le prolongement de la méthode de Lagrange. Jacobi en éclaire la structure une trentaine d'années plus tard.

**Jonctions.** Le dossier de Jérôme « Le crochet de Poisson ».

## 6. La porte : trois belvédères vers l'onde de matière

Ce ne sont pas des stations. Ce sont trois endroits d'où l'on voit la suite.

- **Depuis C4.** Une onde enfermée ne peut vibrer qu'à certaines fréquences. Le programme de première année de classe préparatoire emploie cette analogie pour les niveaux d'énergie.
- **Depuis D3.** L'action. Hamilton a construit sa mécanique avec des outils d'optique : la mécanique des trajectoires est à une mécanique d'ondes ce que l'optique des rayons est à l'optique des ondes.
- **Depuis E4.** Le crochet $\{x, p\} = 1$ a un descendant en mécanique quantique.

La suite est écrite dans les dossiers de Jérôme (« La rampe expérimentale », « L'équation de Schrödinger construite »). Les repères de 1924 à 1926 n'ont pas été vérifiés ici.

## 7. Ce qui manquait à la liste de Jérôme

Sa liste suit l'ordre d'un cours d'ondes. Pour atteindre Lagrange et Hamilton, il manque ceci.

1. **L'énergie comme seconde route vers l'équation** (A3). C'est la passerelle vers $L$.
2. **Les petites oscillations** (A4). Elles expliquent pourquoi l'oscillateur est partout, et où il cesse de l'être.
3. **Les conditions de départ** (A2). Une équation différentielle a une famille de solutions ; deux nombres en choisissent une.
4. **La linéarité** (B3, C4). Additionner des solutions est permis pour le ressort, et interdit pour le double pendule.
5. **L'exponentielle complexe** (B2). Sans elle, les calculs de l'amortissement et de la résonance prennent des pages.
6. **Le transitoire, le permanent et le facteur de qualité** (B2, B3).
7. **La relation de dispersion** (C2). Elle resservira pour les paquets d'ondes.
8. **Les liaisons et les degrés de liberté** (D0). Sans eux, Lagrange n'a pas de raison d'être.
9. **Le calcul des variations** (D3) : chercher une fonction, et non plus un nombre.
10. **Symétrie et conservation** (D4).
11. **L'espace des états et le changement de la vitesse en élan** (E1, E2).
12. **Le calcul par petits pas, comme outil à part entière** (A1, D2, E3).
13. **Les quatre sens du mot « coordonnées »** : sans dimension, analogues, généralisées, normales (A5).

**Laissé hors du parcours**, pour ne pas l'alourdir : le solide en rotation, le problème de Kepler complet, les transformations canoniques, l'équation de Hamilton-Jacobi, la résonance paramétrique (la balançoire qu'on pompe), les oscillateurs non linéaires au-delà du pendule, et le traitement du frottement dans le cadre de Lagrange.

## 8. Ce que le parcours prépare dans un cursus

Relevé fait le 22 novembre 2026 sur des extraits de programmes et de plans de cours, pas sur les textes officiels entiers.

| Stations | Où le calcul revient |
|---|---|
| A1 à A5 | première année de classe préparatoire : oscillateur harmonique, circuit LC et masse-ressort |
| B1 à B3 | première année : oscillateurs amortis, circuit RLC, régime sinusoïdal forcé, notation complexe, résonance, facteur de qualité |
| C4 | première année : théorème de Fourier, modes propres d'une corde fixée, introduction au monde quantique |
| C3, C4 | deuxième année, filière PC : équation de d'Alembert, relation de dispersion, ondes stationnaires, corde de Melde ; puis équation de Schrödinger et états stationnaires |
| C1, C2 | non vérifié pour les classes préparatoires |
| D0 à E4 | troisième année de licence, écoles, agrégation |

Les îles A, B et C préparent donc la classe préparatoire au sens strict. Les îles D et E préparent ce qui vient après. Elles répondent à l'autre moitié de l'objectif : donner le sens de ce que les premières années font calculer.

## 9. Les limites

- **Rien n'a été joué.** Aucune station n'a été essayée par un élève. La première chose à apprendre est le temps que prend A1 pour quelqu'un qui n'a jamais dérivé.
- **L'attente est longue.** Sur le grand tour, treize stations précèdent la recette. Sur la route courte, sept. Si l'intérêt de la mécanique analytique est le premier objectif, la route courte devrait être la route par défaut.
- **Le bagage.** Quatre objets mathématiques nouveaux avant l'île D pour un élève de seconde. Je ne sais pas à quel rythme ils peuvent s'installer.
- **Deux vérités moins flatteuses**, qui doivent être dites dans le jeu : Lagrange n'aide pas pour le frottement, et l'action n'est pas toujours la plus petite.
- **Le double pendule** impressionne, et ses équations sont longues. Un montage plus sobre ferait peut-être mieux sentir le gain. Voir la question 2.
- **Les pièges de Giac**, relevés le 22 novembre. Le jeu devra les envelopper.

| Piège | Ce qui se passe | Contournement |
|---|---|---|
| la lettre `i` | c'est le nombre imaginaire | ne jamais l'employer comme indice ou comme courant |
| les noms `Li` et `cap` | `Li` est une fonction, `cap` vaut `0.0` | prendre d'autres lettres |
| `simplify(exp(i*x)-cos(x)-i*sin(x))` | ne rend pas `0` | `normal(exp2trig(...))` |
| une fonction inconnue, `f(x-c*t)` ou `V(r)` | réponse fausse ou `infinity` après substitution | donner une fonction explicite |
| `simplify` sur le double pendule | réécrit tout en tangentes d'angle moitié | `normal` |
| `taylor` avec `sqrt(k/m)` | fait apparaître `abs(m)` | mettre des nombres |
| un rapport de deux grandeurs avec unités | reste non simplifié | `mksa(...)` |
| dériver par rapport à une vitesse | impossible si la vitesse est déjà une dérivée | une lettre d'abord, `subst` ensuite |

- **Le recouvrement avec les dossiers de Jérôme.** Les quatre dossiers « Le chaînon manquant » couvrent Newton, Hamilton, le crochet, la rampe et Schrödinger. Je ne les ai pas relus : ils ne sont pas dans les documents du projet. Le parcours devrait en reprendre les formulations plutôt que les refaire.

## 10. Vérifié, non vérifié

**Vérifié sur une source le 22 novembre 2026** (extraits de recherche, pages non lues en entier) : les programmes de la section 8 ; Euler et la résonance (écrit en 1739, publié en 1750, Krafft, les marées) ; Euler 1743 et l'essai de l'exponentielle ; la thèse de Katz ; la formule d'Euler (1748, Cotes 1714, le plan complexe vers 1800) ; Lagrange (1755, mémoire de 1762-1765, 1759, 1788, l'absence de figures, l'équation séculaire) ; la brachistochrone (1696-1697) ; Euler 1744 ; Maupertuis (15 avril 1744, 1746) ; Hamilton (1834, 1835) ; Savary 1827, Kelvin 1853, Feddersen 1859 ; Noether 1918 ; d'Alembert (les mémoires de 1747, le traité de 1743) ; Daniel Bernoulli 1753 et la réponse d'Euler ; Poisson, 16 octobre 1809 ; Liouville 1838 et la mise au point sur l'espace des phases ; Schwartz et Bransford 1998.

**Non vérifié, à ne pas intégrer en l'état :**

- qui écrit le premier la loi du mouvement comme une équation entre dérivées (A1) ;
- Huygens et la cycloïde, Taylor et le développement (A4) ;
- l'origine d'*Eigenwert* et de « valeur propre » (C1) ;
- Legendre et sa transformation (E2) ;
- le passage du crochet à la mécanique quantique, de Broglie 1924, Schrödinger 1926 (section 6) ;
- la conférence de Feynman sur la moindre action, qui serait un bon modèle de ton pour D3 ;
- toutes les étymologies des noms introduits : pulsation, résonance, amortir, mode, action, phase, canonique, lagrangien, hamiltonien. Aucune pastille n'est écrite ;
- la colonne « lycée » de la section 3 ;
- la place des oscillateurs couplés en classe préparatoire.

## 11. Questions pour Jérôme

1. **L'entrée.** Commencer par le film image par image (A1), donc par les petits pas avant la dérivée, ou supposer la dérivée connue ?
2. **Le problème qui fâche.** Le double pendule, ou un montage plus sobre : un pendule dont le point d'attache glisse sur un rail, une perle sur un cerceau qui tourne ? Lequel vous a manqué, étudiant ?
3. **L'ordre de l'île D.** La recette d'abord, vérifiée sur des cas connus, puis l'action (ma proposition) ; ou l'action d'abord, comme dans la plupart des cours ?
4. **La route par défaut.** La route courte, avec l'île B en option ?
5. **La forme.** Garder la suite d'étapes des épisodes (accroche, pari, manipulation, trouvaille), ou passer à une page de calcul dont les lignes restent, à côté de la simulation ?
6. **Vos dossiers.** Pouvez-vous les ajouter au projet, pour que le parcours reprenne vos formulations ?
7. **Le premier essai.** Scénariser en détail A1 à A3, pour mesurer le temps d'un élève de seconde, ou D0 à D2, qui portent l'objectif ?

## 12. Sources

Lues le 22 novembre 2026, par extraits.

- Euler 1743 et la thèse de Katz : https://old.maa.org/node/665681 ; https://old.maa.org/press/periodicals/convergence/solving-linear-higher-order-differential-equations-with-euler-and-johann-bernoulli-a-mini-primary
- La formule d'Euler : https://en.wikipedia.org/wiki/Euler%27s_formula ; https://www.theoremoftheday.org/GeometryAndTrigonometry/EulerCircle/TotDEulerFormula.pdf
- Euler et la résonance : https://arxiv.org/abs/2105.03319 ; https://arxiv.org/abs/1811.08353 ; Euler Archive, notice E126
- Lagrange, les petites oscillations et l'équation séculaire : https://arxiv.org/abs/0704.2931
- Lagrange, 1759 : https://arxiv.org/abs/2307.06347
- Lagrange 1755, la brachistochrone, Euler 1744 : MacTutor, https://mathshistory.st-andrews.ac.uk (adresses exactes non conservées)
- Lagrange 1788, Maupertuis, Hamilton, Noether, Savary, Kelvin, Feddersen : articles de Wikipédia en anglais (adresses exactes non conservées)
- D'Alembert, 1743 : https://www.universalis.fr/encyclopedie/alembert-jean-le-rond-d/2-le-physicien-et-le-mathematicien/ ; https://cfraser.artsci.utoronto.ca/Dalembert.pdf
- D'Alembert 1747 et la corde : https://arxiv.org/pdf/1711.01755
- Daniel Bernoulli, 1753 : https://www.britannica.com/science/analysis-mathematics/Trigonometric-series-solutions ; https://arxiv.org/pdf/1710.03982
- Poisson, 1809 : https://arxiv.org/pdf/0902.0685 ; https://rd.springer.com/chapter/10.1007/978-3-662-05650-9_3
- Liouville et l'espace des phases : https://physicstoday.aip.org/features/the-tangled-tale-of-phase-space ; https://arxiv.org/pdf/cond-mat/0601210
- Explorer avant le cours : https://doi.org/10.1207/s1532690xci1604_4 ; https://par.nsf.gov//servlets/purl/10333905
- Programmes de classes préparatoires : documents de cahier-de-prepa.fr (adresses exactes non conservées)
