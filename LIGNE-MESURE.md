# Ligne des mathématiques « la mesure » — scénarios M1 à M6

Ce document complète `CARTE.md` (sections 2, 4, 5 et 11), `CADRAGE.md` (matrice, règles, origine des valeurs), `SIX-SYSTEMES-GEOMETRIE-ALGEBRE.md`, `CONNAISSANCES-ET-MEMOIRE.md`, `PASTILLES-ETYMOLOGIQUES.md` et les neuf règles de fabrication de `PARCOURS-OSCILLATEUR.md`.
Rédigé le 19 novembre 2026.
État : **proposition, à valider par Jérôme**. Ce document ne contient aucun code et n'en autorise aucun.

---

## 0. Résumé en quinze lignes

1. Six épisodes, dans l'ordre des dates : Pythagore (vers 1800 av. J.-C.), Thalès (vers 600), Euclide (vers 300), Apollonius (vers 200), Hipparque (vers 140), Euler (1748).
2. M1 est écrit phase par phase, pour Saul : le théorème, sa réciproque et sa contraposée, sur une vraie tablette (Plimpton 322).
3. Son défi : retrouver le nombre que le scribe n'a pas écrit, puis démasquer une erreur de copie grâce à la contraposée.
4. Son niveau « prouver » : la diagonale du carré se lit 1,41, se calcule $\sqrt{2}$, et l'on démontre qu'aucun décimal, puis aucune fraction, ne lui est égal.
5. Chaque épisode a un pouvoir nouveau, une naissance racontée et sa part d'origine « démontrée ».
6. Chaque jonction avec la physique dit ce qui est exact dans la figure et approché dans le monde (pénombre de 2 m au bout de l'ombre de Khéops, jet d'eau freiné par l'air, corde raide).
7. Tous les nombres ont été calculés avec python3 ; tous les gestes algébriques ont été passés dans le Giac du dépôt (copie lue, rien modifié).
8. Giac a trois manies à connaître : il faut `usimplify` pour les unités, `assume(c>0)` pour la racine, `normal` après `expand`.
9. Les dix points d'histoire demandés, et une vingtaine d'autres, ont été vérifiés en ligne, avec leurs adresses (section 10).
10. Trois légendes sont confirmées comme telles : la corde à 12 nœuds des Égyptiens, Hippase noyé pour $\sqrt{2}$, les marteaux du forgeron de Pythagore.
11. La date de la corde vibrante est tranchée : d'Alembert écrit et envoie son mémoire en 1746 ; le volume est daté de 1747 ; il est imprimé en 1749.
12. Le mot « sinus » vient bien d'une confusion entre deux mots arabes écrits de la même façon ; le premier traducteur reste discuté.
13. Les treize pastilles demandées, plus le *gou-gu* chinois, sont vérifiées dans le TLF et l'Académie (section 11).
14. Le nouveau programme de cycle 4 (BO du 5 mars 2026) colle à cette ligne, mais n'arrive en quatrième qu'en 2027 : Saul suit encore celui de 2020.
15. Dix-sept décisions sont posées à Jérôme, chacune avec une recommandation (section 14).

---

## 1. Conventions

### 1.1 La matrice et les règles

Chaque épisode suit les 11 étapes de `CADRAGE.md` (section 4) : accroche, dispositif, échauffement, pari, manipulation, flèches, formule, défi, trouvaille, carte souvenir, porte. Il obéit aux neuf règles de fabrication : phases au rythme du joueur, consigne en haut de l'écran, mauvaise réponse montrée par sa conséquence, origine de chaque valeur, bloc « ce qui est admis », carnet, Giac qui vérifie, mesure annoncée, noms à la fin.

**L'étape « flèches » ne tient pas en géométrie**, comme elle ne tenait pas en chimie. Il n'y a pas de force à montrer. Elle devient, selon l'épisode : le **découpage** (M1), les **rayons** (M2), les **pas de la preuve** (M3), les **deux distances égales** (M4), la **demi-corde** (M5), les **formes superposées** (M6). Elle garde son rôle : expliquer ce que la manipulation a montré.

### 1.2 Les origines des valeurs

| Origine | Exemple dans la ligne | D'où vient-elle |
|---|---|---|
| lue | une ombre au décamètre, un côté à la règle | `CADRAGE` |
| calculée | une hauteur par une proportion | `CADRAGE` |
| admise | les rayons du Soleil sont parallèles | `CADRAGE` |
| comptée | les carreaux d'un carré sur un géoplan | `LIGNE-CHIMIE-EAU` |
| **démontrée** | aucune fraction n'égale $\sqrt{2}$ | `CARTE` 2.2, proposée |

Une valeur démontrée n'a pas d'incertitude, comme une valeur comptée. La différence : on compte des objets ; on démontre pour **tous** les cas, même ceux qu'on ne dessinera jamais.

### 1.3 Les marques

- **Vérifié** : lu sur la source citée en section 10, le 19 novembre 2026.
- **À vérifier** : non confirmé ce jour. Ne pas intégrer sans contrôle.
- **Giac** : la commande a été évaluée par le Giac du dépôt (une copie de `public/vendor/giac/giacwasm.js`, chargée dans Node). La réponse citée est celle de Giac, mot pour mot.

### 1.4 Trois manies de Giac relevées ce jour

| Commande | Réponse brute | Ce qu'il faut faire |
|---|---|---|
| `sqrt((3_m)^2+(4_m)^2)` | `(sqrt(25))_m` | passer par `usimplify(...)`, qui rend `5.0_m` |
| `solve(a^2+b^2=c^2,c)` | les deux racines, $\pm\sqrt{a^2+b^2}$ | déclarer `assume(c>0)` : une longueur est positive. C'est un « admis » à dire au joueur |
| `expand((b-a)^2+4*(a*b/2))` | `b^2+(-a)^2` | ajouter `normal(...)`, qui rend `a^2+b^2` |

Et une quatrième : `solve(h/(2_m)=(60.77_m+115.15_m)/(2.4_m),h)` rend `146.6_(m*m^-1.0*m^1.0)`. Avec `usimplify`, on obtient `146.6_m`.

---

## 2. Le fil de la ligne

| Épisode | Question de départ | Ce que le joueur trouve | Geste algébrique | Ce qu'il emporte | La part démontrée |
|---|---|---|---|---|---|
| M1. Le carré de la diagonale | Quel nombre le scribe n'a-t-il pas écrit ? | $a^2 + b^2 = c^2$, et seulement pour l'angle droit | isoler $c$, puis $b$ | le théorème, sa réciproque | aucune fraction n'égale $\sqrt{2}$ |
| M2. L'ombre de la pyramide | Comment mesurer ce qu'on ne peut pas grimper ? | deux ombres et deux hauteurs ont le même rapport | produit en croix, isoler $H$ | la quatrième proportionnelle | les rapports sont égaux pour tout triangle semblable (admis ici, prouvé en M3) |
| M3. La figure qui prouve | Un million d'essais font-ils une preuve ? | une suite de pas justifiés vaut pour tous les cas | développer $(a+b)^2$ | la démonstration | le théorème de M1, cette fois prouvé |
| M4. Le cône coupé | Que donne un cône coupé de biais ? | trois courbes, une seule ouverte d'un côté : la parabole | isoler $x$ dans $y = x^2/(4f)$ | le foyer | chaque point est à égale distance du foyer et de la directrice |
| M5. La table des cordes | Comment mesurer le ciel ? | la corde ne double pas quand l'angle double | isoler $h$ dans $\tan\alpha = h/d$ | une table, le sinus | $\mathrm{crd}(\alpha)^2 + \mathrm{crd}(180°-\alpha)^2 = (2R)^2$ |
| M6. La machine à prévoir | Une formule pour une forme quelconque ? | une fonction prévoit des valeurs jamais mesurées | isoler $T$ dans la loi des cordes | la notion de fonction | une fonction est une règle, pas une mesure |

---

## 3. M1 — Le carré de la diagonale (épisode détaillé, prêt à coder)

### 3.1 Pourquoi M1 est pour Saul

- Saul vient de travailler le théorème de Pythagore **et sa réciproque**. Cet épisode les fait jouer ensemble, et ajoute la **contraposée**, qu'il n'a peut-être pas encore nommée.
- Le programme de cycle 4 qu'il suit cette année est celui de 2020. Il demande « le théorème de Pythagore et sa réciproque » et signale que les élèves « peuvent rencontrer des nombres irrationnels, par exemple dans l'utilisation du théorème de Pythagore » (vérifié, section 10.13).
- Le nouveau programme (BO n° 10 du 5 mars 2026) demande en quatrième : « Connaitre le théorème de Pythagore, sa réciproque, sa contraposée. Mener un travail de logique sur la réciproque et la contraposée. » Il n'entre en quatrième qu'à la rentrée 2027 (article 3 de l'arrêté). L'épisode vise donc les deux programmes à la fois.
- Le même BO propose, en prolongement historique de la racine carrée : « $\sqrt{2}$ n'est pas décimal (démonstration par l'absurde en considérant le chiffre des unités) ». C'est la preuve que l'épisode donne à Saul. Celle de seconde, par la parité, est pour Côme.

### 3.2 Le pouvoir nouveau

**Calculer une longueur qu'on ne peut pas mesurer** : la diagonale d'un champ que traverse un étang, la hauteur qu'atteint une échelle, le côté qu'un scribe n'a pas écrit. Avant : il fallait tendre une corde. Après : deux mesures et un calcul suffisent.

Et un second pouvoir, grâce à la réciproque : **savoir si un angle est droit sans équerre**, seulement avec trois longueurs.

### 3.3 La naissance racontée

L'objet est né d'un **besoin pratique, mais on ne sait pas lequel avec certitude**. Les tablettes de l'époque de Hammurabi calculent des diagonales de carrés (YBC 7289) et alignent des triangles rectangles à côtés entiers (Plimpton 322). Pour Plimpton 322, la lecture la plus suivie aujourd'hui est celle d'Eleanor Robson : une liste préparée par un maître pour fabriquer des exercices. D'autres y voient une table de trigonométrie (Neugebauer en 1945, Mansfield et Wildberger en 2017), lecture que Robson juge anachronique. L'épisode le dit : « on ne sait pas à quoi servait cette tablette ; on sait ce qu'elle contient ».

Le nom de Pythagore arrive mille ans plus tard, et les témoignages qui le lui attribuent sont encore plus tardifs (Heath, section 10.5).

### 3.4 Les onze étapes, phase par phase

Notations à l'écran : les deux côtés de l'angle droit s'appellent $a$ et $b$, le côté opposé $c$. Le mot « hypoténuse » n'arrive qu'à la trouvaille.

#### Étape 1 — Accroche (une phase)

- **Consigne** : « Larsa, en Mésopotamie, vers 1800 avant notre ère. Un scribe grave dans l'argile un tableau de quinze lignes. Sur chaque ligne, deux nombres. Touche une ligne pour la lire. »
- **Geste** : toucher une ligne de la tablette dessinée.
- **Ce qu'on voit** : les clous cunéiformes, puis leur traduction en chiffres de base dix. Ligne 1 : 119 et 169. Ligne 11 : 45 et 75. Ligne 5 : 65 et 97.
- **La question posée** : « Ces deux nombres sont deux côtés d'un même rectangle : sa largeur et sa diagonale. Le scribe n'a pas écrit la longueur. Pouvait-il la connaître sans la mesurer ? »
- **Pas de mauvaise réponse** : c'est une accroche.
- **Admis** (bloc ouvrable) : la traduction des clous en base dix est faite par l'application. Les Babyloniens comptaient en base soixante : 169 s'écrit « 2 ; 49 », c'est-à-dire $2 \times 60 + 49$.

#### Étape 2 — Dispositif (une phase)

- **Consigne** : « Voici un champ rectangulaire vu d'en haut. Un arpenteur peut tendre une corde le long d'un bord, ou en travers, d'un coin à l'autre. »
- **Geste** : glisser le doigt d'un coin à l'autre ; la corde se tend.
- **Ce qu'on voit** : le rectangle, sa diagonale, et le triangle rectangle qu'elle découpe. Sous le champ, un quadrillage (un géoplan) dont chaque carreau fait une unité.
- **Ce qu'on néglige, annoncé** : « Ici, le champ est parfaitement plat, la corde n'a pas d'épaisseur et ne s'allonge pas. »

#### Étape 3 — Échauffement (trois questions)

Règle du troisième (`CONNAISSANCES-ET-MEMOIRE` 5.3) : la question 3 vient d'une autre ligne, l'épisode O5 de l'énergie, qui suppose ce que M1 enseigne. Ici, elle n'est pas posée en rappel mais en semence : M1 est le premier épisode de la ligne.

| Question | Situation et consigne | Bonne réponse | Mauvaise réponse et sa conséquence |
|---|---|---|---|
| 1 | Un carré de 3 carreaux de côté est dessiné sur le géoplan. « Combien de carreaux faut-il pour le remplir ? » | 9 | 12 (le périmètre) : l'application pose 12 carreaux ; 3 débordent du carré. 6 (le double) : 3 cases restent vides |
| 2 | « Un carré est rempli par 25 carreaux. Combien de carreaux mesure son côté ? » | 5 | 12,5 : l'application dessine un carré de 12,5 de côté ; il faudrait 156 carreaux pour le remplir. Détour court : la racine carrée remonte de l'aire au côté |
| 3 | Un triangle rectangle de côtés 3 et 4 est posé sur le géoplan. Un carré est construit sur chacun de ses trois côtés. « Compte les carreaux des deux petits carrés. » | 9 et 16 | Pas de piège : le joueur compte en touchant. **Cette question sème l'idée clé** : le troisième carré n'est pas encore compté |

#### Étape 4 — Pari (une phase)

- **Consigne** (en haut, car le doigt va couvrir le bas) : « Le grand carré, posé sur le côté le plus long, contient-il moins de carreaux que les deux petits réunis, autant, ou plus ? »
- **Geste** : toucher l'un des trois boutons.
- **Ce qu'on voit** : le pari est noté dans le carnet. Aucune réponse n'est jugée à ce moment.

#### Étape 5 — Manipulation (quatre phases)

**Phase 5.1, compter.** Le grand carré est sur le géoplan, penché. Ses carreaux ne tombent pas sur la grille.
- **Consigne** : « Le grand carré est penché : ses carreaux ne sont pas entiers. Découpe-le en morceaux que tu sais compter. »
- **Geste** : toucher les quatre triangles d'angle qui entourent le grand carré dans un carré de $7 \times 7$ carreaux.
- **Ce qu'on voit** : $49 - 4 \times 6 = 25$. Le carnet reçoit « grand carré : 25 carreaux, valeur comptée ».
- **Mauvaise réponse** : si le joueur compte seulement les carreaux entiers à l'intérieur (il en trouve nettement moins de 25), l'application recolle les morceaux restants en blanc : il manque visiblement de la surface.

**Phase 5.2, la jauge.** Une jauge à deux colonnes compare « deux petits carrés » et « grand carré ».
- **Consigne** : « Les deux colonnes ont la même hauteur. Était-ce ton pari ? »
- **Ce qu'on voit** : $9 + 16 = 25$. Le pari est rappelé, sans commentaire.

**Phase 5.3, ouvrir l'angle.** C'est la phase la plus importante : elle fait naître la réciproque.
- **Consigne** : « Pousse le sommet de l'angle droit. Les deux côtés gardent leur longueur, 3 et 4. Regarde la jauge. »
- **Geste** : glisser le sommet ; l'angle varie de 60° à 120°.
- **Ce qu'on voit** : la jauge penche. À 80°, le grand carré vaut 20,8 carreaux ; à 90°, 25 ; à 100°, 29,2. Ces valeurs sont **calculées par l'application**, et c'est annoncé (règle 8) : « je compte pour toi, les carreaux ne sont plus entiers ».
- **Ce que le joueur doit voir** : l'égalité ne tient qu'à un seul angle, l'angle droit. Angle plus fermé : grand carré plus petit. Angle plus ouvert : plus grand.

**Phase 5.4, l'expérience inverse.** On donne trois longueurs, le joueur construit le triangle.
- **Consigne** : « Trois baguettes mesurent 5, 12 et 13. Assemble-les en triangle. »
- **Ce qu'on voit** : un angle droit apparaît, signalé par l'équerre qui s'y pose d'elle-même. Puis 4, 5 et 6 : l'équerre ne se pose pas.
- **Ce qui est admis** (bloc ouvrable) : « avec trois longueurs données, on ne peut construire qu'un seul triangle, au retournement près ». C'est la proposition I.8 d'Euclide, que M3 utilise.

#### Étape 6 — Flèches, devenues « le découpage » (deux phases)

Le joueur ne doit pas seulement constater l'égalité : il doit voir **pourquoi** elle tient. Le découpage est celui du *xian tu*, la « figure de l'hypoténuse » du *Zhoubi suanjing*.

**Phase 6.1, le grand carré.** Un carré de côté $a + b$ contient quatre copies du triangle et, au milieu, le carré penché de côté $c$.
- **Consigne** : « Quatre triangles identiques sont posés dans un grand cadre carré. Ce qui reste au milieu, c'est le carré sur le côté le plus long. »

**Phase 6.2, le déplacement.**
- **Consigne** : « Fais glisser les triangles dans le même cadre, sans les retourner, pour libérer deux carrés. »
- **Geste** : glisser deux triangles.
- **Ce qu'on voit** : le cadre n'a pas changé, les quatre triangles non plus ; ce qui reste est maintenant le carré de $a$ et le carré de $b$. Donc $a^2 + b^2 = c^2$.
- **Mauvaise réponse** : un triangle mal placé chevauche un autre ; l'application montre la zone en double en rouge, et la zone vide en blanc : « il y a autant de surface en trop qu'en moins ».

#### Étape 7 — Formule (trois phases)

**Phase 7.1, en mots.** « Dans un triangle rectangle, le carré du côté opposé à l'angle droit est égal à la somme des carrés des deux autres côtés. » Le joueur remet les mots dans l'ordre (tuiles de mots).

**Phase 7.2, en tuiles.** $a^2 + b^2 = c^2$. Le joueur assemble les tuiles.

**Phase 7.3, le geste : isoler $c$, puis isoler $b$.**
- Isoler $c$ : le joueur choisit « prendre la racine des deux membres ». L'application demande : « $c$ est une longueur : peut-elle être négative ? » La réponse « non » ajoute au bloc des admis : « une longueur est positive ». Résultat : $c = \sqrt{a^2 + b^2}$.
- **Giac** : `assume(c>0);solve(a^2+b^2=c^2,c)` rend `list[sqrt(a^2+b^2)]`. Sans `assume`, il rend aussi la racine négative : c'est la conséquence montrée si le joueur répond « oui ».
- Isoler $b$ : soustraire $a^2$ des deux membres, puis prendre la racine : $b = \sqrt{c^2 - a^2}$.
- **Giac** : `solve(a^2+b^2=c^2,b)` rend `list[sqrt(-a^2+c^2),-sqrt(-a^2+c^2)]`.
- **Mauvaise réponse classique** : $b = c - a$. L'application l'essaie sur le triangle 3, 4, 5 : $5 - 3 = 2$, et dessine un côté de 2 : le triangle ne se ferme pas.

**Phase 7.4, la réciproque et la contraposée, en tuiles de logique** (voir 3.6).
- « Si l'angle est droit, alors $a^2 + b^2 = c^2$. » C'est le théorème.
- « Si $a^2 + b^2 = c^2$, alors l'angle est droit. » C'est la réciproque (Euclide, I.48). La phase 5.4 l'a montrée.
- « Si $a^2 + b^2 \neq c^2$, alors l'angle n'est pas droit. » C'est la contraposée du théorème. Elle sert au défi.
- **Mauvaise réponse** : le joueur pose « si l'angle n'est pas droit, alors $a^2 + b^2 = c^2$ ». L'application rejoue la phase 5.3 à 100° : 29,2 carreaux contre 25.

#### Étape 8 — Défi (trois phases)

**Phase 8.1, le nombre manquant.** Retour à la tablette, ligne 1.
- **Consigne** : « Largeur 119, diagonale 169. Quelle est la longueur que le scribe n'a pas écrite ? »
- **Geste** : le joueur choisit la formule $b = \sqrt{c^2 - a^2}$ dans son carnet, puis remplace.
- **Giac** : `sqrt(169^2-119^2)` rend `120`.
- **Ce qu'on voit** : 120, un nombre entier. En base soixante, « 2 ; 0 » : un nombre rond pour le scribe.
- **Deuxième ligne, au choix du joueur** : ligne 11, $\sqrt{75^2 - 45^2} = 60$ (c'est 3, 4, 5 multiplié par 15) ; ligne 13, $\sqrt{289^2 - 161^2} = 240$.

**Phase 8.2, l'erreur du scribe.** La tablette porte, ligne 9, « 9 ; 1 » et « 12 ; 49 », soit 541 et 769.
- **Consigne** : « Ligne 9 : largeur 541, diagonale 769. Calcule la longueur. »
- **Giac** : `sqrt(769^2-541^2)` rend `2*sqrt(74670)=546.516239466`.
- **Ce qu'on voit** : un nombre à virgule, alors que toutes les autres lignes donnent un entier rond. Puis la question : « Et si le scribe avait mis un clou de trop ? Essaie 481 (« 8 ; 1 ») au lieu de 541. »
- **Giac** : `481^2+600^2==769^2` rend `true` ; `541^2+600^2==769^2` rend `false`.
- **Ce que le joueur emporte** : la contraposée a démasqué une erreur de copie vieille de 3800 ans. « 9 » s'écrit avec un clou de plus que « 8 ».
- **Vérifié** : l'erreur de la ligne 9 (« 9 written for 8 ») et celle de la ligne 13 (le carré de 161, soit 25921, écrit à la place de 161) sont relevées par les historiens (Wikipedia, section 10.1).

**Phase 8.3, chez soi : l'écran du téléphone.**
- **Consigne** : « Les écrans se vendent par leur diagonale, en pouces. Mesure la largeur et la hauteur de l'écran de ce téléphone avec une règle. »
- **Nombres d'exemple** (calculés) : un écran de 6,1 pouces au format 19,5 : 9 mesure 6,49 cm sur 14,07 cm. **Giac** : `evalf(sqrt(6.49^2+14.07^2))` rend `15.4946765052` ; `6.1*2.54` rend `15.494`.
- **Ce qui est exact dans la figure, approché dans le monde** : les coins de l'écran sont arrondis. La diagonale annoncée est celle du rectangle complet, que l'écran n'a pas.

#### Étape 9 — Trouvaille

Les noms arrivent : **hypoténuse**, **théorème**, **réciproque**, **contraposée**, **triplet pythagoricien** (trois entiers comme 3, 4, 5). Pastilles en section 11 : géométrie, hypoténuse, théorème, et le *gou-gu* chinois.

#### Étape 10 — Carte souvenir

- **Carte principale** : la tablette Plimpton 322. Columbia University, vers 1800 av. J.-C., probablement de Larsa (Senkereh), 13 cm de large. Quinze lignes, chacune liée à un triplet de Pythagore. « On ne sait pas à quoi elle servait. » Image : à chercher sur Wikimedia Commons, licence **à vérifier**.
- **Carte bonus** : YBC 7289, Yale. Un carré, ses diagonales, et le nombre « 1 ; 24, 51, 10 » : $1 + \frac{24}{60} + \frac{51}{60^2} + \frac{10}{60^3} \approx 1{,}414\,213$. L'écart à $\sqrt{2}$ est d'environ $6 \times 10^{-7}$ (python3 et Giac). À côté, pour un côté de 30, la diagonale « 42 ; 25, 35 », soit $30 \times 1{,}414\,213 = 42{,}426$.
- **Vrai ou légende ?** (voir 3.9).

#### Étape 11 — Porte

« Le scribe connaissait deux côtés et en calculait un troisième. Mais comment mesurer la hauteur d'une pyramide, quand on ne peut ni y grimper ni toucher son sommet, et qu'on ne connaît aucun de ses côtés penchés ? »

### 3.5 Le niveau « prouver » de M1 (facultatif) : la diagonale du carré de côté 1

C'est l'exemple de `CARTE.md` 2.2. Une scène, trois temps, trois origines.

| Temps | Origine | Ce que fait le joueur | Ce qu'il obtient |
|---|---|---|---|
| Lire | **lue** | il mesure la diagonale d'un carré de 10 cm à la règle | 14,1 cm, donc 1,41 pour un côté 1 |
| Calculer | **calculée** | il applique le théorème : $c^2 = 1^2 + 1^2 = 2$ | $c = \sqrt{2}$ |
| Démontrer | **démontrée** | il suit une preuve par l'absurde | aucun décimal, puis aucune fraction, n'est égal à $\sqrt{2}$ |

**Pour Saul : $\sqrt{2}$ n'est pas un nombre décimal** (preuve citée par le BO de 2026, par le chiffre des unités).
1. $1^2 = 1$ et $2^2 = 4$, donc $\sqrt{2}$ est entre 1 et 2 : ce n'est pas un entier.
2. Supposons que $\sqrt{2}$ soit un décimal. Il a alors un dernier chiffre après la virgule, non nul. Appelons-le $k$.
3. Le dernier chiffre de son carré est le dernier chiffre de $k^2$. Le joueur remplit le tableau des carrés de 1 à 9 : les derniers chiffres sont 1, 4, 9, 6, 5, 6, 9, 4, 1. Jamais 0.
4. Donc le carré a encore un chiffre non nul après la virgule : ce n'est pas un entier. Or il devrait valoir 2. Contradiction.
- **Python3** : l'ensemble des derniers chiffres des carrés de 1 à 9 est $\{1, 4, 5, 6, 9\}$.
- **Mauvaise réponse montrée par sa conséquence** : le joueur propose 1,41. L'application calcule $1{,}41^2 = 1{,}9881$ ; il propose 1,42 : $2{,}0164$. **Giac** : `1.41^2` rend `1.9881`, `1.42^2` rend `2.0164`. Le carré « saute » par-dessus 2.

**Pour Côme : $\sqrt{2}$ n'est pas une fraction** (démonstration exigible en seconde).
1. Supposons $\sqrt{2} = \frac{a}{b}$, fraction irréductible. Alors $a^2 = 2b^2$.
2. $a^2$ est pair, donc $a$ est pair : $a = 2k$.
3. **Geste et Giac** : `subst(a^2=2*b^2,a=2*k)` rend `(2*k)^2=(2*b^2)`, soit $4k^2 = 2b^2$, donc $b^2 = 2k^2$.
4. Donc $b$ est pair aussi. La fraction n'était pas irréductible. Contradiction.
- **Ce que Giac ne fait pas** : il ne démontre pas. Il vérifie chaque substitution. Le raisonnement, lui, appartient au joueur. C'est la différence entre « calculée » et « démontrée », et l'épisode la dit.
- **Rapprochement** : la fraction $\frac{17}{12}$ que la méthode babylonienne donne au deuxième pas (python3 : $\frac{3}{2}, \frac{17}{12}, \frac{577}{408}, \ldots$) s'approche de $\sqrt{2}$ sans l'atteindre. Les Égyptiens connaissaient aussi le rapport 17 : 12 (Schaffer, Bridges 2025, section 10.3 ; **à vérifier** dans une source égyptologique).

### 3.6 Où joue l'origine « démontrée » dans M1

- Le théorème lui-même n'est **pas** démontré dans M1 au niveau « voir » : le découpage le fait voir, M3 le démontre. Le bloc des admis le dit.
- La **réciproque** est observée (phase 5.4) et admise. La preuve d'Euclide (I.48) tient en deux lignes et s'appuie sur le théorème lui-même et sur I.8 ; elle est proposée en M3.
- La **contraposée** est la seule chose que le joueur démontre au niveau « voir » : elle découle du théorème par la logique seule. C'est exactement ce que le programme de 2026 appelle « mener un travail de logique ».
- L'**irrationalité de $\sqrt{2}$** est démontrée au niveau « prouver ».

### 3.7 Ce qui est exact dans la figure, approché dans le monde

- La phase 8.2 l'inverse : sur la tablette, ce sont des nombres exacts, et c'est une erreur de **copie**, pas de mesure, que le théorème démasque.
- **Jonction M1–O5** (l'énergie qui s'échange) : au niveau « prouver » de O5, la conservation de l'énergie est le théorème de Pythagore sur le cercle du portrait de phase. Le théorème est exact ; l'énergie ne se conserve qu'en l'absence de frottement. Un vrai ressort s'arrête : le cercle devient une spirale. Qui existait d'abord : les mathématiques, de trente-cinq siècles.
- **Prérequis caché** : l'échauffement de O5 demande déjà « un triangle rectangle a des côtés de 3 et 4 : combien mesure l'hypoténuse ? ». M1 enseigne ce que O5 suppose. À noter dans la carte des connaissances.
- **Le champ réel** : sur un terrain de football de 105 m sur 68 m, la diagonale calculée vaut 125,10 m (python3). Une erreur d'un mètre sur chaque côté change la diagonale d'environ 1,2 m.

### 3.8 Les valeurs et leur origine (fichier du concepteur, règle 4)

| Valeur | Origine | D'où |
|---|---|---|
| 119, 169 (ligne 1) | admise | donnée de la tablette, traduite |
| 120 | calculée | théorème, à partir de 119 et 169 |
| 541 (ligne 9) | admise, puis corrigée | donnée de la tablette ; erreur de copie |
| 9, 16, 25 carreaux | comptée | géoplan |
| 20,8 et 29,2 carreaux | calculée par l'application, annoncée | angle de 80° et 100° |
| 1,41 | lue | règle |
| $\sqrt{2}$ | calculée | théorème |
| « aucune fraction n'égale $\sqrt{2}$ » | démontrée | preuve par l'absurde |
| 6,49 cm et 14,07 cm | lue | règle, sur le téléphone |

### 3.9 Anecdotes et cartes « vrai ou légende ? » de M1

| Carte | Verdict | Ce qu'en disent les sources |
|---|---|---|
| « Les arpenteurs égyptiens tendaient une corde à 12 nœuds pour former un triangle 3, 4, 5 et obtenir un angle droit. » | **Légende moderne** | L'idée vient de l'historien Moritz Cantor (1882). Heath : on peut admettre que les Égyptiens savaient que $3^2 + 4^2 = 5^2$, « mais il ne semble y avoir aucune preuve qu'ils savaient que le triangle (3, 4, 5) est rectangle », et selon Peet (1923) rien dans leurs mathématiques ne le suggère. Struik parle d'« histoires sans fondement ». Roger Cooke : « aucune preuve qu'ils l'aient utilisé pour construire des angles droits ». Ce qui est vrai : les « tendeurs de corde » existaient, et des peintures de tombes thébaines les montrent |
| « Pythagore sacrifia un bœuf pour fêter son théorème. » | **Légende** | Proclus (Ve siècle) la rapporte en prenant ses distances (« si l'on écoute ceux qui racontent l'histoire ancienne… »). Cicéron doutait du sacrifice, pas de la découverte (Heath). Diogène Laërce raconte la même chose de Thalès, pour le triangle dans le demi-cercle (carte de M3) |
| « Hippase fut noyé pour avoir révélé que $\sqrt{2}$ n'est pas une fraction. » | **Légende** | Aucun auteur ancien n'attribue à Hippase la découverte des irrationnels. Jamblique donne plusieurs versions contradictoires (noyé pour le dodécaèdre, ou simplement exclu) ; Pappus parle d'un noyé sans le nommer (Wikipedia, section 10.4) |
| « Un président des États-Unis a trouvé sa propre preuve. » | **Vrai** | James Garfield, alors député, la publie le 1er avril 1876 dans le *New-England Journal of Education* : un trapèze découpé en trois triangles. **Giac** : `expand((a+b)/2*(a+b)-2*(a*b/2))` rend `1/2*a^2+1/2*b^2`, soit la moitié de $c^2$ |
| « Les Chinois l'appellent le théorème *gou-gu*. » | **Vrai** | *Gou*, le crochet, et *gu*, la cuisse : les deux côtés de l'équerre du charpentier. Le *xian tu* est attribué à Zhen Luan (535–566), qui le commente à propos du texte de Zhao Shuang (IIIe siècle). On ne sait pas si la preuve est de Zhao ou plus ancienne |

### 3.10 Points fragiles de M1

- **Dix minutes** : avec le niveau « prouver », l'épisode dépasse sans doute le temps. Proposition : la scène 3.5 devient une carte « prouver » à part, jouable plus tard (décision 8).
- La phase 5.1 (compter un carré penché) peut bloquer. Prévoir un indice : le cadre de $7 \times 7$ s'allume.
- Le passage du géoplan (carreaux entiers) aux angles quelconques (phase 5.3) change l'origine des valeurs : comptées, puis calculées par l'application. Il faut le montrer, comme l'épisode O1 montrait le changement d'origine de $x$.
- La base soixante peut fasciner ou décourager. Elle reste au toucher, jamais imposée (décision 11).

### 3.11 Cartes pour la boîte (recto / verso)

| Sorte | Recto | Verso |
|---|---|---|
| Formule | Un triangle a un angle droit. Ses deux petits côtés mesurent 6 et 8. Combien mesure le troisième, et pourquoi ? | 10, car $6^2 + 8^2 = 100 = 10^2$. Pour retrouver : quatre triangles dans un cadre carré (*xian tu*). (M1) |
| Logique | Trois baguettes mesurent 5, 12 et 13. Forment-elles un angle droit ? | Oui : $25 + 144 = 169$. C'est la réciproque. (M1) |
| Logique | Un scribe a écrit 541 et 769 pour la largeur et la diagonale d'un rectangle de longueur 600. Que dire ? | $541^2 + 600^2 \neq 769^2$ : ce n'est pas un rectangle, donc il y a une erreur. C'était 481. (M1, contraposée) |
| Mot | Le côté opposé à l'angle droit porte un nom grec qui décrit une corde. Lequel ? | L'hypoténuse, « tendue sous » l'angle. (M1) |

---

## 4. M2 — L'ombre de la pyramide (la proportionnalité, Thalès)

**Pouvoir nouveau** : trouver une quatrième valeur à partir de trois ; mesurer une hauteur qu'on ne peut pas atteindre, sans connaître aucun côté penché.
**Naissance** : un besoin de comparer, ici des ombres. Mais la proportion est plus ancienne que Thalès : les Égyptiens donnaient la pente des pyramides par un rapport, le *seked*, nombre de paumes horizontales pour une coudée de hauteur. Celui de Khéops vaut 5 paumes et demie pour 7, soit une pente de 51,84° (Giac : `evalf(atan(7/5.5)*180/pi)` rend `51.8427734126`).

### 4.1 Les onze étapes

1. **Accroche** : Gizeh, vers 600 avant notre ère. Un voyageur de Milet, Thalès, mesure la plus haute construction du monde sans aucun instrument. Question : « Comment ? »
2. **Dispositif** : la pyramide vue de côté, un bâton de 2 m planté verticalement, un décamètre, le Soleil que le joueur déplace (heure et jour). Ce qu'on néglige, annoncé : « ici, le sol est plat ; les rayons du Soleil sont parallèles (admis) ; le Soleil est un point ».
3. **Échauffement** :
   - (1) compléter 2 → 6, 5 → 15, 8 → ? (règle du troisième : la même question que l'échauffement de O1) ;
   - (2) un bâton de 1 m a une ombre de 1,5 m ; un poteau de 2 m, au même instant ? (sème l'idée) ;
   - (3) un triangle rectangle de côtés 6 et 8 : son hypoténuse ? (M1 ; c'est 3, 4, 5 agrandi deux fois, ce qui sème la similitude).
4. **Pari** : « À l'instant où l'ombre du bâton est aussi longue que le bâton, l'ombre de la pyramide est-elle aussi longue que sa hauteur ? »
5. **Manipulation** : deux phases.
   - **La méthode d'Hiéronyme.** Le joueur règle le Soleil jusqu'à ombre du bâton = 2 m. Il mesure l'ombre de la pyramide au-delà de son pied : 31,5 m. Il croit avoir fini. **Mauvaise réponse et sa conséquence** : « 31,5 m de haut » ; l'application dessine une pyramide de 31,5 m à côté de la vraie, quatre fois plus petite. L'ombre commence sous la pyramide : il faut ajouter la demi-base, 115,15 m. Total : 146,6 m (python3, soleil à 45°).
   - **La méthode de Plutarque.** À n'importe quelle heure : bâton 2 m, ombre 2,40 m ; ombre de la pyramide au-delà du pied 60,77 m (soleil à 40° environ). Le joueur fait plusieurs mesures à des heures différentes ; les points (ombre, hauteur) se placent sur une droite qui passe par zéro. **Si le joueur oublie la demi-base**, la droite ne passe pas par zéro : la conséquence se voit sur le graphique.
6. **Flèches, devenues « les rayons »** : les rayons parallèles sont dessinés ; deux triangles apparaissent, l'un petit (bâton), l'autre grand (pyramide), de même forme.
7. **Formule** : en mots, « la hauteur est à l'ombre ce que le bâton est à son ombre » ; en tuiles, $\frac{H}{b} = \frac{S}{s}$. **Geste** : isoler $H$ (produit en croix), $H = \frac{b \cdot S}{s}$. **Giac** : `solve(H/b=S/s,H)` rend `list[S*b/s]` ; avec les mesures, `solve(h/2=(60.77+115.15)/2.4,h)` rend `list[146.6]`.
8. **Défi** : la hauteur d'un arbre, d'un lampadaire, de l'immeuble. **Chez soi** : un manche à balai de longueur connue, un mètre ruban, un jour de soleil. Variante d'Hiéronyme : attendre l'heure où l'ombre de quelqu'un est égale à sa taille.
9. **Trouvaille** : proportion, rapport, quatrième proportionnelle, triangles semblables. Pastille : proportion.
10. **Carte souvenir** : les deux récits, côte à côte (4.4).
11. **Porte** : « Deux récits, deux méthodes. Pour la seconde, on a admis que les deux triangles ont des côtés proportionnels. Est-ce toujours vrai ? Comment en être sûr sans essayer tous les triangles ? »

### 4.2 Où joue l'origine « démontrée »

Les ombres sont **lues**, la hauteur est **calculée**, le parallélisme des rayons est **admis**. Le lien entre les deux triangles (côtés proportionnels quand les angles sont égaux) est **admis ici et démontré en M3**. M2 est le premier épisode où le joueur se sert d'une propriété qu'il n'a pas prouvée et le sait.

### 4.3 Exact dans la figure, approché dans le monde

- **La pénombre** : le Soleil n'est pas un point, il occupe un demi-degré. Le bout de l'ombre de Khéops est flou sur environ **2 m** (python3 : 228 m du sommet au bout de l'ombre, multipliés par 0,533° en radians, donnent 2,12 m). L'erreur relative sur la hauteur reste de l'ordre de 1 %.
- **Le jour de la méthode d'Hiéronyme à midi** : à Gizeh, le Soleil n'est à 45° à midi que vers le 1er novembre et le 10 février (python3, formule approchée de la déclinaison, à ±2 jours). L'été, à midi, il est si haut que l'ombre ne sort pas de la base : la pyramide « mange » son ombre. Thalès, s'il a mesuré, n'a pas pu le faire n'importe quand.
- **Jonction M2–O1** : la proportion est exacte et sans limite ; le ressort quitte la droite en surcharge (O1, scène 4).
- **Jonction M2–É2** : tension et nombre de couples de la pile, la même droite ; une vraie pile s'use et sa tension baisse.
- **Jonction M2–C1** : volumes des deux gaz en fonction du temps, deux droites ; les gaz se dissolvent un peu dans l'eau au début, et la droite démarre en retard.
- Dans les trois cas, qui existait d'abord : les mathématiques.

### 4.4 Anecdotes vérifiées et « vrai ou légende ? »

- **Diogène Laërce** (IIIe siècle de notre ère), citant Hiéronyme de Rhodes (IIIe siècle avant) : « il mesura la hauteur des pyramides par l'ombre qu'elles projettent, en prenant l'observation à l'heure où notre ombre est aussi longue que nous » (traduction de la version anglaise de Hicks, vérifiée). Pline l'Ancien donne une version proche (*Histoire naturelle* XXXVI, 82, cité par l'IEP ; texte non relu).
- **Plutarque** (vers 100 de notre ère), *Le Banquet des sept sages*, 147 A : Niloxène loue Thalès d'avoir, « sans faire d'histoires ni demander d'instrument », planté son bâton au bout de l'ombre de la pyramide, et montré, avec les deux triangles formés par les rayons, que « la hauteur de la pyramide est à la longueur du bâton comme une ombre à l'autre » (traduction de la version anglaise de Babbitt, vérifiée).
- **Vrai ou légende ?** « Thalès a mesuré la pyramide. » Verdict : **on ne sait pas**. Le premier témoin écrit trois siècles après lui, le second six siècles et demi. Ce qui est sûr : le récit d'Hiéronyme ne demande aucune proportion ; celui de Plutarque en demande une. Le récit s'est enrichi en vieillissant (matériau de `CARTE.md`, confirmé).
- **Carte des six systèmes** : le BO de 2026 lui-même propose, en troisième, des « repères historiques autour du théorème de Thalès, qui n'est pas appelé comme cela dans les autres pays ». En Allemagne et en Angleterre, le « théorème de Thalès » est celui du triangle inscrit dans un demi-cercle (M3).
- **Carte bonus** : Hérodote rapporte que Thalès avait annoncé aux Ioniens une éclipse ; elle est datée du 28 mai 585 av. J.-C. On ne sait pas comment il l'aurait prévue (IEP).

### 4.5 Programmes et maison

- Cycle 4, programme 2026 : en quatrième, « Déterminer une quatrième proportionnelle » ; en troisième, « Relier la représentation graphique d'une situation de proportionnalité avec le théorème de Thalès » et le théorème de Thalès en configurations emboîtée et papillon.
- Chez soi : la mesure au bâton (ci-dessus). Avec Saul : mesurer l'ombre de chacun à la même minute, et vérifier que le rapport taille / ombre est le même pour toute la famille.

---

## 5. M3 — La figure qui prouve (Euclide)

**Pouvoir nouveau** : affirmer sans mesurer, pour tous les cas, y compris ceux qu'on ne dessinera jamais.
**Naissance** : d'aucun besoin du monde. D'une question : « en est-on sûr ? ». Le programme de seconde le dit à sa façon : « le rôle central de la géométrie dans la naissance de l'idée de démonstration ».

### 5.1 Les onze étapes

1. **Accroche** : Alexandrie, vers 300 avant notre ère. Un auteur dont on ne sait presque rien rassemble treize livres, 465 propositions. La 47e du premier livre est le théorème de M1, avec une figure que l'on surnommera « la chaise de la mariée ». Question : « Le joueur a vérifié le théorème sur des dizaines de triangles. Est-ce une preuve ? »
2. **Dispositif** : une règle sans graduation et un compas, les seuls outils d'Euclide. Une feuille blanche. Ce qu'on néglige : « ici, les traits n'ont pas d'épaisseur, et les points n'ont pas de taille ».
3. **Échauffement** :
   - (1) un triangle glisse, son sommet suivant une parallèle à sa base : son aire change-t-elle ? (non ; **sème l'idée clé**, le cisaillement) ;
   - (2) la somme des angles d'un triangle (programme 2026 de cinquième : la connaître et savoir la démontrer) ;
   - (3) règle du troisième : la proportion de M2, ou celle de O1.
4. **Pari** : on place des points sur un cercle et on les relie tous ; on compte les régions. 1 point : 1 région ; 2 : 2 ; 3 : 4 ; 4 : 8 ; 5 : 16. « Avec 6 points, combien ? »
5. **Manipulation** : le joueur place six points et compte : **31**, pas 32 (python3 : la formule $\binom{n}{4} + \binom{n}{2} + 1$ donne 1, 2, 4, 8, 16, 31, 57). **La conséquence du mauvais pari se voit** : la case 32 reste vide. Cinq essais ne prouvaient rien. Puis la preuve d'Euclide en trois gestes : glisser le carré d'un petit côté en parallélogramme (même base, même hauteur), le tourner d'un quart de tour (deux côtés et l'angle entre eux), le glisser dans le rectangle sous l'hypoténuse.
6. **Flèches, devenues « les pas de la preuve »** : chaque geste reçoit sa justification sous forme de tuile (« même base, même hauteur », « deux côtés et l'angle compris »). Un pas sans tuile reste rouge : la preuve n'est pas finie. C'est la conséquence montrée.
7. **Formule** : la preuve algébrique du *xian tu*. Le grand cadre vaut $(a+b)^2$ et contient quatre triangles et le carré de $c$ : $(a+b)^2 = 4 \cdot \frac{ab}{2} + c^2$. **Geste** : développer. **Giac** : `expand((a+b)^2-4*(a*b/2))` rend `a^2+b^2`. Avec le petit carré central du *xian tu* : `normal(expand((b-a)^2+4*(a*b/2)))` rend `a^2+b^2`.
8. **Défi** : construire un angle droit sans équerre, de deux façons. Au compas : un triangle inscrit dans un demi-cercle (programme 2026 de quatrième : « Construire des rectangles sans équerre », « Caractériser un triangle rectangle […] par son inscription dans un demi-cercle »). À la corde : deux cordes de même longueur nouées en leur milieu donnent un rectangle, méthode décrite au Mozambique ; une corde tendue depuis un point équidistant de deux piquets donne une perpendiculaire, méthode des Kwakiutl (Gerdes et Struik, cités par Schaffer). **Chez soi** : une ficelle, deux crayons, une assiette.
9. **Trouvaille** : axiome, postulat, définition, proposition, démonstration, théorème, réciproque. Pastilles : axiome, démonstration, théorème.
10. **Carte souvenir** : les *Éléments*. Premier livre imprimé en 1482 par Erhard Ratdolt à Venise. Plus de mille éditions. Proclus : « j'admire ceux qui ont observé les premiers la vérité de ce théorème, mais je m'émerveille davantage de l'auteur des *Éléments* » (traduction de Heath, vérifiée).
11. **Porte** : « Euclide trace des droites et des cercles. Cent ans avant lui, Ménechme coupait des cônes. Que donne un cône coupé de biais ? »

### 5.2 Où joue l'origine « démontrée »

Partout : c'est l'épisode de cette origine. Le théorème de M1, vu et admis, devient démontré. La réciproque I.48 aussi : on construit à côté un triangle rectangle de mêmes petits côtés ; par I.47 son troisième côté est égal ; par I.8 les deux triangles sont égaux, donc l'angle est droit. **Ce que la preuve ne fait pas** : elle repose sur des axiomes, qui sont admis. Le bloc des admis de M3 contient les cinq postulats. Le cinquième, celui des parallèles, sera la porte vers les géométries non euclidiennes (porte fermée, à signaler).

### 5.3 Exact dans la figure, approché dans le monde

- **Jonction M3–O6a** : les deux triangles semblables du pendule. La similitude est exacte ; dans le pendule, elle ne vaut que pour les petits écarts, et la période s'allonge d'environ 7 % à 60° (O2, scène 4).
- **La deuxième des « idées qui traversent »** (`CARTE.md` 6) a ici son vis-à-vis : ce que l'expérience ne tranche pas, la preuve le tranche. Le cercle aux 31 régions en donne la démonstration à l'envers : l'expérience peut tromper.

### 5.4 Anecdotes et « vrai ou légende ? »

- « **Il n'y a pas de voie royale vers la géométrie.** » Réponse d'Euclide au roi Ptolémée, selon Proclus. Verdict : **légende probable**. Stobée raconte la même chose de Ménechme et d'Alexandre ; les deux récits datent du Ve siècle de notre ère, sept siècles après les faits.
- « **Thalès sacrifia un bœuf** après avoir inscrit un triangle rectangle dans un cercle. » Diogène Laërce, d'après Pamphila, ajoute : « d'autres racontent cette histoire de Pythagore ». Verdict : **légende, et la même pour deux hommes**. La carte s'intitule « un bœuf pour deux théorèmes ».
- « **On ne sait presque rien d'Euclide.** » **Vrai** : en dehors de quatre traités conservés, rien n'est sûr ; même la date de 300 av. J.-C. manque de témoins contemporains.
- **Six systèmes** (repris de `SIX-SYSTEMES-GEOMETRIE-ALGEBRE.md`) : la preuve en géométrie n'a pas quitté le collège japonais depuis Meiji ; en Angleterre, Oxford retire Euclide de ses examens en 1903 ; en France, la géométrie euclidienne recule avec les programmes de 1968–1971. Le BO de 2026 propose en quatrième que « l'élève étudie la démonstration historique d'Euclide basée sur les aires » (formule citée telle quelle, sous l'intitulé « Théorème de Varignon »).

---

## 6. M4 — Le cône coupé (la parabole, Apollonius)

**Pouvoir nouveau** : nommer et tracer une courbe, et la retrouver ailleurs : dans un jet d'eau, un phare de vélo, une antenne.
**Naissance** : aucun besoin du monde. **Nuance à trancher avec Jérôme** (décision 14) : les coniques apparaissent chez Ménechme (vers 350 av. J.-C.) pour résoudre un problème de mathématiques, doubler le cube. Elles ne sont donc pas nées « de rien », mais d'une question interne aux mathématiques, pas d'un besoin pratique. Apollonius les étudie ensuite pour elles-mêmes. La parabole attendra Galilée pour décrire un mouvement (date de 1638, **à vérifier**).

### 6.1 Les onze étapes

1. **Accroche** : Perge et Alexandrie, vers 200 avant notre ère. Apollonius, « le grand géomètre », donne à trois courbes des noms qui ressemblent à des figures de style : parabole, ellipse, hyperbole. Question : « Pourquoi une courbe porte-t-elle le nom des récits de l'Évangile ? »
2. **Dispositif** : une lampe de poche éclaire un mur. Le faisceau est un cône de lumière, le mur est le plan qui le coupe. **Chez soi**, c'est l'expérience elle-même. Ce qu'on néglige : « ici, le faisceau est un cône parfait, au bord net ».
3. **Échauffement** :
   - (1) compléter 1 → 1, 2 → 4, 3 → 9, 4 → ? ;
   - (2) si $x$ double, $x^2$ est multiplié par ? (règle du troisième : c'est l'échauffement de O3a, lu à l'envers) ;
   - (3) une ombre et un bâton (M2) : sème l'idée que la lumière dessine des figures.
4. **Pari** : « En penchant la lampe, combien de sortes de courbes peut-on obtenir ? »
5. **Manipulation** : le joueur penche la lampe. Cercle, puis ellipse qui s'allonge, puis à un angle précis une courbe qui ne se referme plus : la parabole (le mur est parallèle à un bord du faisceau). Au-delà : l'hyperbole. Puis le joueur trace une parabole point par point avec une règle et une ficelle (construction par foyer et directrice). Il redresse la courbe : $y$ en fonction de $x^2$ donne une droite (le geste de O3a).
6. **Flèches, devenues « les deux distances »** : pour chaque point, deux segments, l'un vers le foyer, l'autre vers la directrice. Le joueur déplace le point : les deux longueurs restent égales.
7. **Formule** : $y = \frac{x^2}{4f}$, où $f$ est la distance du sommet au foyer. **Geste** : isoler $x$, $x = \sqrt{4fy}$. **Giac** (la propriété des deux distances, pour tout $x$) : `assume(f>0);simplify(sqrt(x^2+(x^2/(4*f)-f)^2)-(x^2/(4*f)+f))` rend `0`.
8. **Défi** : où placer l'ampoule dans un réflecteur parabolique de 20 cm de large et 5 cm de profondeur ? $f = \frac{10^2}{4 \times 5} = 5$ cm. Une antenne de 60 cm de diamètre et 6 cm de creux : $f = 37{,}5$ cm (python3).
9. **Trouvaille** : conique, parabole, ellipse, hyperbole, foyer, directrice, sommet.
10. **Carte souvenir** : les *Coniques*, huit livres. Les livres I à IV sont conservés en grec, V à VII seulement en arabe, le livre VIII est perdu.
11. **Porte** : « Alexandrie, toujours. Un astronome veut prévoir les éclipses. Il lui faut mesurer des longueurs dans le ciel, qu'aucune corde n'atteindra jamais. »

### 6.2 Où joue l'origine « démontrée »

La propriété des deux distances est **démontrée pour tout point** (le calcul de Giac vaut pour tout $x$). La forme de la courbe sur le mur est **lue**. Que la section du cône et la courbe « foyer-directrice » soient la même courbe est **admis** au niveau « voir » (la preuve classique par les sphères de Dandelin est du XIXe siècle ; date **à vérifier**).

### 6.3 Exact dans la figure, approché dans le monde

- **Jonction M4–O3a** : un carré caché, $T^2$ proportionnel à $m$. **Giac** : `solve(T^2=4*pi^2*m/k,m)`, puis `simplify`, rend `T^2*k/(4*pi^2)`. Valeurs du ressort de 4 N/m (python3) : 25 g, $T = 0{,}497$ s ; 50 g, 0,702 s ; 75 g, 0,860 s ; 100 g, 0,993 s. Exact dans le modèle ; un vrai ressort a une masse, qui décale la droite.
- **Jonction M4–O6b** : un carré caché, $v^2$ proportionnel à $h$. **Giac** : `solve(v^2=2*g*h,h)` rend `list[v^2/(2*g)]`. Chute de 0,2 m : 1,98 m/s ; de 0,8 m : 3,96 m/s, le double pour une hauteur quadruple (python3). Exact sans air ; une plume ne suit pas.
- **Le jet d'eau** : une parabole parfaite sans air. Le vrai jet retombe plus court et plus raide.

### 6.4 Anecdotes et « vrai ou légende ? »

- « **Apollonius a inventé les mots parabole, ellipse et hyperbole.** » **Probablement vrai** : selon le *Dictionary of Scientific Biography* (Toomer), ces noms « n'ont de sens que dans la méthode d'Apollonius », l'application des aires. Avant lui, on disait « section du cône rectangle », « obtusangle », « acutangle », et Archimède emploie encore ces anciens noms.
- « **Parabole et parole sont le même mot.** » **Vrai** : le TLF renvoie de *parabole* à *parole* ; les deux viennent du latin *parabola*, « comparaison ». Le sens géométrique, lui, vient de la « juxtaposition » des aires.
- « **Archimède appelait déjà la parabole ainsi.** » **Faux selon Toomer** (ci-dessus).

---

## 7. M5 — La table des cordes (la trigonométrie, Hipparque)

**Pouvoir nouveau** : atteindre l'inaccessible avec un angle : la hauteur d'un arbre depuis le sol, et, pour Hipparque, la distance de la Lune.
**Naissance** : prévoir le ciel.

### 7.1 Les onze étapes

1. **Accroche** : Rhodes, vers 140 avant notre ère. Hipparque estime la distance de la Lune entre 59 et 67 rayons terrestres (la valeur moderne est d'environ 60). Il a besoin d'une table : pour chaque angle, la longueur de la corde. Question : « Comment fabriquer une table qui remplace toutes les mesures ? »
2. **Dispositif** : un cercle de rayon $R$, une corde entre deux points du cercle, un rapporteur. Pour le défi, le téléphone tenu comme un viseur (décision 12). Ce qu'on néglige : « ici, le sol est plat et l'arbre est vertical ».
3. **Échauffement** :
   - (1) le périmètre d'un cercle de rayon 3 (règle du troisième : échauffement de O4) ;
   - (2) dans un cercle, une corde qui sous-tend 60° est-elle plus courte, égale ou plus longue que le rayon ? (**sème l'idée** : égale, le triangle est équilatéral) ;
   - (3) un triangle rectangle de côtés 3 et 4 (M1).
4. **Pari** : « Si l'angle double, la corde double-t-elle ? »
5. **Manipulation** : le joueur ouvre l'angle de 7,5° en 7,5° et lit la corde. L'application remplit la table. **Conséquence du pari « oui »** : à 120°, la corde vaut 5954,8 et non $2 \times 3438 = 6876$ (python3, rayon 3438). Le graphique de la corde en fonction de l'angle se courbe.
6. **Flèches, devenues « la demi-corde »** : on coupe la corde en deux par le rayon perpendiculaire. La demi-corde est le côté d'un triangle rectangle. C'est le sinus de l'angle moitié. Retour de O4 : le cosinus est l'ombre du point sur le diamètre.
7. **Formule** : $\mathrm{crd}(\alpha) = 2R\sin\frac{\alpha}{2}$ ; dans le triangle rectangle, $\tan\alpha = \frac{h}{d}$. **Geste** : isoler $h$, $h = d\tan\alpha$. **Giac** : `solve(tan(35*pi/180)=h/20,h)` rend `list[20*tan(7/36*pi)]`, et `evalf(20*tan(35*pi/180))` rend `14.0041507642`.
8. **Défi** : la hauteur d'un arbre à 20 m, vu sous 35° : 14,0 m. **Chez soi** : un rapporteur, une paille scotchée, un fil à plomb (une gomme au bout d'un fil), ou le téléphone. Une erreur d'un degré sur l'angle change la hauteur de 0,53 m (python3).
9. **Trouvaille** : corde, sinus, cosinus, tangente, trigonométrie.
10. **Carte souvenir** : Hipparque et sa table perdue (7.4).
11. **Porte** : « La table ne donne la corde que tous les 7,5°. Entre deux lignes, on devine. Peut-on fabriquer une règle qui donne la valeur pour n'importe quel angle, et même pour ce qu'on n'a jamais mesuré ? »

### 7.2 Les nombres de la table

Reconstruction de Toomer, citée par MacTutor : rayon de 3438 minutes d'arc (python3 : $\frac{21600}{2\pi} = 3437{,}75$), pas de 7,5°. Extraits calculés :

| Angle | 7,5° | 15° | 30° | 45° | 60° | 90° | 120° | 180° |
|---|---|---|---|---|---|---|---|---|
| Corde | 449,7 | 897,5 | 1779,6 | 2631,3 | 3438,0 | 4862,1 | 5954,8 | 6876,0 |

**Giac** : `evalf(2*3438*sin(pi/12))` rend `1779.63975412`. Ptolémée (rayon 60, en base soixante) : corde de 1° = 1 ; 2, 50 (Giac : `evalf(120*sin(pi/360))` rend `1.0471842598`) ; corde de 90° = 84 ; 51, 10. **Ce sont les chiffres de YBC 7289** ($60\sqrt{2}$) : une carte de jonction M1–M5.

### 7.3 Où joue l'origine « démontrée »

Niveau « prouver » : dans un demi-cercle, la corde d'un angle et celle de son supplément forment un angle droit (M3, le demi-cercle). Donc $\mathrm{crd}(\alpha)^2 + \mathrm{crd}(180° - \alpha)^2 = (2R)^2$. **Giac** : `simplify((2*R*sin(a/2))^2+(2*R*sin((pi-a)/2))^2)` rend `4*R^2`. Et en seconde : $\cos^2\alpha + \sin^2\alpha = 1$ (démonstration exigible ; Giac : `simplify(cos(x)^2+sin(x)^2)` rend `1`). Les valeurs de la table sont **calculées** ; l'angle du défi est **lu**.

### 7.4 Exact dans la figure, approché dans le monde

- **Jonction M5–O4** : le cosinus est l'ombre d'un point sur un cercle. Exact sur le disque qui tourne ; les lunes de Jupiter que voit Galilée ne suivent pas des cercles parfaits vus exactement par la tranche.
- **L'arbre** : un degré d'erreur, un demi-mètre de hauteur. L'œil n'est pas au sol : il faut ajouter sa propre hauteur d'yeux, ce que le joueur oublie souvent (conséquence montrée : l'arbre dessiné flotte au-dessus du sol).

### 7.5 Anecdotes et « vrai ou légende ? »

- **Hipparque** : né à Nicée, en Rhodes en 127–126 av. J.-C., mort vers 120. Catalogue d'environ 850 étoiles, découverte de la précession des équinoxes. **Une seule œuvre conservée**, le *Commentaire sur Aratos et Eudoxe*, qui n'est pas une œuvre majeure. Sa table n'est connue que par reconstruction.
- « **Le mot sinus vient d'une erreur de lecture.** » **Vrai, avec une nuance** : le sanskrit *jyā* ou *jīva*, « corde d'arc », devient en arabe *jība*. L'arabe s'écrit sans voyelles courtes ; on a lu *jayb*, « pli, poche du vêtement », et traduit en latin par *sinus*, « pli, pli de la toge ». Le TLF dit « c'est probablement par confusion avec son homonyme ». **Qui a fait la confusion le premier** reste discuté : Gérard de Crémone vers 1175 selon le TLF (d'après Schirmer) ; Robert de Chester en 1145 selon d'autres ; Platon de Tivoli est aussi cité.
- « **Cosinus** » vient de Gunter (1620), « tangente » de Thomas Fincke (1583), selon MacTutor.

---

## 8. M6 — La machine à prévoir (la fonction, Euler, 1748, et la corde vibrante)

**Pouvoir nouveau** : prévoir une valeur jamais mesurée, en entrant un nombre dans une règle.
**Naissance** : une corde qui vibre. La notion existait avant (Leibniz, Jean Bernoulli), mais c'est la corde vibrante qui l'a forcée à s'élargir : c'est l'une des deux jonctions où la physique fait naître les mathématiques.

### 8.1 La date de la corde vibrante, tranchée

- D'Alembert envoie à l'Académie de Berlin ses *Recherches sur la courbe que forme une corde tenduë mise en vibration* **en 1746** : il le mentionne dans une lettre du 3 août 1746, et Euler, dans sa réponse du 2 octobre 1746, dit l'avoir lue et en être « tout à fait charmé ».
- Le mémoire paraît dans le volume de l'Académie **daté de 1747**, qui est **imprimé en 1749** (Historia Mathematica le cite « D'Alembert (1749a) » ; la référence « Mém. Acad. Sci. Berlin 3 (1747) [1749], 214–219 » est relevée ailleurs). MacTutor date « sa solution » de 1746 ; un article d'arXiv parle d'une « publication en 1747 ».
- **Réponse pour le jeu** : « écrit en 1746, publié dans le volume de 1747 ». Les deux dates de `CARTE.md` sont justes, chacune pour une chose différente.
- Euler publie sa propre théorie en 1749–1750. Dès sa lettre de 1746, il veut des formes de départ **quelconques** : « si la corde n'a été frappée que dans un point, ou qu'on lui ait donné une figure quelconque… ». La lettre, longtemps perdue, a été retrouvée en photocopie à la British Library (Hug et Steiner, 2015).

### 8.2 Les onze étapes

1. **Accroche** : Berlin, octobre 1746. Euler lit le mémoire d'un jeune Parisien sur une corde qui vibre. Deux ans plus tard, il écrit dans son *Introductio* (1748) : « une fonction d'une quantité variable est une expression analytique composée d'une manière quelconque de cette quantité et de nombres ». Question : « Une corde pincée prend une forme dessinée à la main. Existe-t-il une formule pour n'importe quel dessin ? »
2. **Dispositif** : un monocorde, une corde tendue sur une planche, un chevalet mobile ; la fréquence est mesurée pour le joueur et c'est annoncé (décision 13). Ce qu'on néglige : « ici, la corde est parfaitement souple ».
3. **Échauffement** :
   - (1) un programme de calcul $x \mapsto 2x + 1$ : l'image de 3 ? (cycle 4) ;
   - (2) la table des cordes de M5 : que vaut la corde à 50°, entre les lignes 45° et 52,5° ? (**sème l'idée** : une table ne suffit pas) ;
   - (3) règle du troisième, depuis O2 : un aller-retour dure 0,5 s ; combien d'allers-retours par seconde ?
4. **Pari** : « Chevalet au milieu de la corde : la note monte, descend, ne change pas ? De combien ? »
5. **Manipulation** : le joueur déplace le chevalet, l'application mesure. Points de la fréquence en fonction de la longueur : une courbe. Le joueur redresse (geste de O3a) : la fréquence en fonction de $1/L$ donne une droite. Moitié de corde : octave ; deux tiers : quinte ; trois quarts : quarte.
6. **Flèches, devenues « les formes superposées »** : la corde pincée au tiers prend une forme ; elle est la somme de formes simples. Jonction M6–O2 : les courbes superposées du ressort.
7. **Formule** : $f = \frac{1}{2L}\sqrt{\frac{T}{\mu}}$ ($T$ tension, $\mu$ masse par mètre). La notation $f(L)$ arrive : la machine prend $L$ et rend $f$. **Geste** : isoler $T$, la tension pour accorder. **Giac** : `solve(f=1/(2*L)*sqrt(T/mu),T)` rend `list[(2*L*f)^2*mu]`. Unités : `usimplify(2*0.65_m*110_Hz)` rend `143.0_(m*s^-1.0)`, la vitesse de l'onde sur la corde.
8. **Défi** : une guitare, corde à vide de 65 cm, La à 110 Hz. Où poser le doigt pour 220 Hz ? À 32,5 cm du chevalet, c'est-à-dire au milieu : la douzième case. Pour la quinte (165 Hz) : 43,3 cm (python3). **Chez soi** : un élastique tendu sur une boîte, une règle glissée dessous comme chevalet.
9. **Trouvaille** : fonction, variable, image, antécédent, courbe représentative. Pastilles : fonction, algèbre.
10. **Carte souvenir** : Euler, l'*Introductio*, et la lettre retrouvée.
11. **Porte** : « La corde obéit à une règle qui relie sa courbure à son accélération. Pour l'écrire, il faut savoir parler de ce qui change à chaque instant. » C'est la porte fermée du mouvement et du calcul différentiel (`CARTE.md` 8).

### 8.3 Où joue l'origine « démontrée »

La fréquence est **lue** (mesurée pour le joueur) ; la position du doigt est **calculée** ; la loi des cordes est **admise** au niveau du collège. Au niveau « prouver », pour Jérôme et pour plus tard : la forme $u = \sin\frac{\pi x}{L}\cos\frac{\pi c t}{L}$ satisfait l'équation des cordes vibrantes. **Giac** : `simplify(diff(sin(pi*x/L)*cos(pi*c*t/L),t,2)-c^2*diff(sin(pi*x/L)*cos(pi*c*t/L),x,2))` rend `0`. Avec une forme quelconque qui glisse, ici une bosse : `simplify(diff(exp(-(x-c*t)^2),t,2)-c^2*diff(exp(-(x-c*t)^2),x,2))` rend `0`. C'est la solution de d'Alembert : n'importe quelle forme qui glisse convient. **Remarque technique** : avec des fonctions non définies (`p(x-c*t)`), Giac ne conclut pas ; il faut une forme explicite.

### 8.4 Exact dans la figure, approché dans le monde

- **Jonction M6–O1** : le graphique qui se construit point par point ; une fonction prévoit entre les points, et au-delà. Le ressort, lui, quitte la droite en surcharge : la machine prévoit hors de son domaine si on ne l'arrête pas.
- **Jonction M6–O2** : les courbes superposées ; la corde pincée donne la même note fort ou doucement.
- **La vraie corde** est raide : ses harmoniques sont un peu trop hautes, ce qu'entendent les accordeurs de piano (fait connu, **à vérifier** sur une source).
- Pour ces deux jonctions, qui existait d'abord : **le besoin**.

### 8.5 Anecdotes et « vrai ou légende ? »

- **La notion de fonction** : Leibniz emploie le mot en août 1673, au sens ordinaire de « remplir une fonction » (MacTutor) ; le TLF date le sens mathématique de 1694, dans une lettre de Leibniz à Huygens. Euler (1748) : expression analytique. Euler (1755) : une quantité qui dépend d'une autre. Dirichlet (1837) : la définition moderne, avec un exemple qui vaut 0 sur les rationnels et 1 ailleurs. Le programme de seconde demande d'évoquer « la très lente élaboration de la notion de fonction […] jusqu'à la codification actuelle par Dirichlet ».
- « **Pythagore découvrit les accords en écoutant les marteaux d'un forgeron.** » **Légende, et physiquement fausse** : la note d'un marteau ne suit pas son poids dans ces rapports ; les rapports valent pour les longueurs de corde. Le plus ancien récit est celui de Nicomaque, vers 100 de notre ère. Une hypothèse (Raasted) : une erreur de copie aurait changé les vases d'Hippase (*sphaírai*) en marteaux (*sphýrai*). Une erreur de copie, comme sur Plimpton 322.
- « **La loi des cordes est de Mersenne, 1636.** » **À vérifier**.

---

## 9. Les liens interdisciplinaires

### 9.1 Les dix jonctions, ce qui est exact, ce qui est approché

| Jonction | Exact dans la figure | Approché dans le monde | Qui d'abord |
|---|---|---|---|
| M1–O5 | Pythagore sur le cercle du portrait de phase | l'énergie ne se conserve pas avec frottement | mathématiques |
| M2–O1 | la droite par l'origine, sans limite | le ressort quitte la droite en surcharge | mathématiques |
| M2–É2 | tension proportionnelle au nombre de couples | une vraie pile s'use | mathématiques |
| M2–C1 | deux droites de pentes 1 et 2 | un peu de gaz se dissout d'abord | mathématiques |
| M3–O6a | deux triangles semblables | seulement pour les petits écarts | mathématiques |
| M4–O3a | $T^2$ proportionnel à $m$ | le ressort a une masse | mathématiques |
| M4–O6b | $v^2$ proportionnel à $h$ | l'air freine | mathématiques |
| M5–O4 | le cosinus, ombre d'un point | les orbites ne sont pas des cercles parfaits | mathématiques |
| M6–O1 | la fonction prévoit entre les points | elle prévoit à tort hors du domaine | besoin |
| M6–O2 | des formes qui s'additionnent | la corde raide fausse les harmoniques | besoin |

Deux jonctions nouvelles, internes à la ligne, relevées en écrivant : **M1–M5** (YBC 7289 et la corde de 90° de Ptolémée ont les mêmes chiffres, 1 ; 24, 51, 10 et 84 ; 51, 10) et **M1–M6** (Pythagore, l'erreur de copie, les marteaux).

### 9.2 Les programmes scolaires français

| Épisode | Cycle 4, programme 2020 (en vigueur en 4e jusqu'en 2026-2027) | Cycle 4, programme 2026 (BO n° 10 du 5 mars 2026) | Seconde (BO spécial n° 1 du 22 janvier 2019) |
|---|---|---|---|
| M1 | « Le théorème de Pythagore et sa réciproque » ; irrationnels rencontrés par Pythagore | 4e : théorème, réciproque, contraposée ; prolongement : « $\sqrt{2}$ n'est pas décimal », « quelques repères historiques autour de Pythagore » | démonstration exigible : « $\sqrt{2}$ est irrationnel » ; histoire : « la crise provoquée par la découverte des irrationnels » |
| M2 | théorème de Thalès et sa réciproque (emboîtés, papillon) | 4e : quatrième proportionnelle ; 3e : Thalès, lien proportionnalité et Thalès | — |
| M3 | — | 4e : démonstration d'Euclide « basée sur les aires » ; triangle dans un demi-cercle ; rectangles sans équerre ; 5e : somme des angles, à démontrer | histoire : « le rôle central de la géométrie dans la naissance de l'idée de démonstration » |
| M4 | — | 3e : « Représenter la fonction carré » | fonction carré, sa courbe |
| M5 | lignes trigonométriques : cosinus, sinus, tangente | 3e : cosinus, sinus, tangente | démonstration exigible : $\cos^2 + \sin^2 = 1$ |
| M6 | — | 4e : « en fonction de », programme de calcul ; 3e : image, antécédent, fonctions linéaires et affines | histoire : la notion de fonction, « Newton, Leibniz, Euler », Dirichlet |

Le BO de 2026 ajoute une phrase qui sert toute la ligne : « L'histoire des mathématiques peut être un fil rouge sur tout le cycle 4. » Et un lien explicite avec la physique-chimie pour les puissances de dix et les unités. **La répartition par classe du programme de 2020** (repères annuels) n'a pas été relue ce jour ; seule la liste du cycle l'a été (**à vérifier** pour dire « en quatrième » à coup sûr).

### 9.3 Ce que les épisodes proposent chez soi

| Épisode | Expérience | Matériel |
|---|---|---|
| M1 | la diagonale de l'écran du téléphone ; vérifier qu'un coin de pièce est droit avec 3 m et 4 m le long des murs, 5 m en travers | règle, mètre ruban |
| M2 | la hauteur d'un arbre par l'ombre d'un manche à balai ; l'heure où l'ombre égale la taille | manche à balai, mètre, soleil |
| M3 | un angle droit sans équerre : demi-cercle, ou deux ficelles égales nouées en leur milieu | ficelle, assiette, crayon |
| M4 | les quatre coniques d'une lampe de poche sur un mur | lampe de poche |
| M5 | un clinomètre : rapporteur, paille, fil à plomb | rapporteur, paille, fil, gomme |
| M6 | un monocorde : élastique sur une boîte, règle comme chevalet ; l'octave au milieu | boîte, élastique, règle |

---

## 10. Sources vérifiées le 19 novembre 2026

### 10.1 Plimpton 322 et sa lecture débattue
- Wikipedia, *Plimpton 322* : vers 1800 av. J.-C., Larsa selon Banks, Columbia ; quatre colonnes, quinze lignes ; ligne 1 : 119 et 169 ; six erreurs relevées dont la ligne 9 (« 9 written for 8 ») et la ligne 13 (le carré de 161) ; lectures de Neugebauer et Sachs (1945), Bruins, Robson (2001–2002, « conceptually anachronistic »). https://en.wikipedia.org/wiki/Plimpton_322
- Mansfield et Wildberger, « Plimpton 322 is Babylonian exact sexagesimal trigonometry », *Historia Mathematica*, 2017, doi 10.1016/j.hm.2017.08.001 ; critiques (E. Lamb, D. Allen) relevées par Smithsonian et d'autres. https://www.smithsonianmag.com/smart-news/origins-trigonometry-may-lie-ancient-tablet-180964640/
- Déjà cités par `CARTE.md` : https://wolframcloud.com/obj/history-of-mathematics/production/artifacts/plimpton-322

### 10.2 YBC 7289 et $\sqrt{2}$
- Wikipedia, *YBC 7289* : Yale, vers 1800–1600 av. J.-C. ; 1 ; 24, 51, 10 ; 42 ; 25, 35 pour un côté de 30 ; « tablette de main » d'élève (Fowler et Robson). https://en.wikipedia.org/wiki/YBC_7289

### 10.3 La corde à nœuds
- Heath, commentaire de la proposition I.47 (transcription de D. Wilkins) : Cantor, Vitruve, le papyrus de Kahun, Peet 1923. https://www.maths.tcd.ie/~dwilkins/Euclid/Euclid_HeathCommentaries/EuclidElements_HeathCommentary_ElementsBk1Prop47_DraftTranscription.pdf
- Wikipedia, *Knotted cord* : conjecture de Cantor en 1882 ; Roger Cooke. https://en.wikipedia.org/wiki/Knotted_cord
- K. Schaffer, Bridges 2025, citant Struik ; méthodes du Mozambique et des Kwakiutl ; rapport 17 : 12. https://archive.bridgesmathart.org/2025/bridges2025-271.pdf

### 10.4 Hippase
- Wikipedia, *Hippasus* : « the discovery of irrationality is not specifically ascribed to Hippasus by any ancient writer » ; versions de Jamblique ; Pappus. https://en.wikipedia.org/wiki/Hippasus

### 10.5 Pythagore, le bœuf, Proclus
- Heath, même document qu'en 10.3 : Proclus, Plutarque, Diogène Laërce, Athénée, Apollodore, Cicéron.

### 10.6 Le *xian tu* et le *gou-gu*
- MoMath et Wolfram : *xian tu*, Zhen Luan (535–566), Zhao Shuang (IIIe siècle), quatre triangles et un carré jaune. https://wolframcloud.com/obj/history-of-mathematics/production/artifacts/zhoubi-suanjing-pythagorean-theorem-proof
- Wikipedia, *Zhoubi Suanjing* : *gou* et *gu*, crochet et cuisse ; forme actuelle des Han ; débat sur l'auteur de la preuve. https://en.wikipedia.org/wiki/Zhoubi_Suanjing

### 10.7 Garfield
- Scientific American, *A Presidential Pythagorean Proof*. https://www.scientificamerican.com/blog/observations/presidential-pythagorean-proof/

### 10.8 Thalès
- Diogène Laërce, I, 24–27, traduction Hicks : la pyramide (Hiéronyme), le bœuf (Pamphila). https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Diogenes_Laertius/Lives_of_the_Eminent_Philosophers/1/Thales*.html
- Plutarque, *Le Banquet des sept sages*, 147 A, traduction Babbitt. https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Plutarch/Moralia/Dinner_of_the_Seven*.html
- IEP, *Thales* : dates, éclipse de 585, Pline. https://iep.utm.edu/thales/
- Wikipedia, *Great Pyramid of Giza* : 146,6 m, 230,3 m, 280 et 440 coudées, *seked* 5½, 51°50′40″. https://en.wikipedia.org/wiki/Great_Pyramid_of_Giza

### 10.9 Euclide
- Wikipedia, *Euclid's Elements* : 13 livres, 465 propositions, I.47 et I.48, Ratdolt 1482, « chaise de la mariée ». https://en.wikipedia.org/wiki/Euclid%27s_Elements
- Wikipedia, *Euclid* : vie inconnue ; « pas de voie royale », Proclus et Stobée. https://en.wikipedia.org/wiki/Euclid
- D. Joyce, propositions I.47 et I.48. https://mathcs.clarku.edu/~djoyce/elements/bookI/propI47.html et https://mathcs.clarku.edu/~djoyce/elements/bookI/propI48.html

### 10.10 Apollonius
- MacTutor, *Apollonius* : dates, « Great Geometer », les trois noms. https://mathshistory.st-andrews.ac.uk/Biographies/Apollonius/
- *Dictionary of Scientific Biography* (Toomer), sur Encyclopedia.com : application des aires, anciens noms, Archimède, livres conservés. https://www.encyclopedia.com/people/science-and-technology/mathematics-biographies/apollonius-perga

### 10.11 Hipparque et le sinus
- MacTutor, *Hipparchus* : rayon 3438, pas de 7,5°, Lune à 59–67 rayons, seule œuvre conservée. https://mathshistory.st-andrews.ac.uk/Biographies/Hipparchus/
- MacTutor, *Trigonometric functions* : *jya*, *jiba*, *jaib*, *sinus* ; Gunter, Fincke. https://mathshistory.st-andrews.ac.uk/HistTopics/Trigonometric_functions/
- Wikipedia, *Jyā* : les trois candidats au premier *sinus* latin. https://www.wikipedia.org/wiki/Jya
- TLF, *sinus* 2 (ci-dessous, 11).

### 10.12 La fonction et la corde vibrante
- MacTutor, *Functions*. https://mathshistory.st-andrews.ac.uk/HistTopics/Functions/
- Wikipedia, *History of the function concept*. https://en.wikipedia.org/wiki/History_of_the_function_concept
- V. Hug et T. Steiner, « Une lettre d'Euler à d'Alembert retrouvée », *Historia Mathematica* 42 (2015) 84–94. https://bez.unibas.ch/fileadmin/user_upload/bez/Une-lettre-retrouve.pdf
- Texte de d'Alembert (volume de 1747), mis en ligne par D. Aubin. https://webusers.imj-prg.fr/%7Edavid.aubin/cours/Textes/Dalembert-HAB-1747-cordes-vibrantes.pdf
- arXiv 1710.03982 (« publication in 1747 »). https://arxiv.org/pdf/1710.03982
- Wikipedia, *Pythagorean hammers*. https://en.wikipedia.org/wiki/Pythagorean_hammers

### 10.13 Programmes
- BO n° 10 du 5 mars 2026, cycle 4. https://www.education.gouv.fr/sites/default/files/document/Bulletin%20officiel%20n%C2%B0%2010%20du%205%20mars%202026-480719.pdf et https://www.education.gouv.fr/bo/2026/Hebdo10/MENE2602912A
- Programme de cycle 4 de 2020 (copie académique). https://pi.ac3j.fr/wp-content/uploads/2025/11/Programme_Cycle_4_Mathematiques_Juillet_2020.pdf
- Programme de seconde (2019), Eduscol. https://eduscol.education.fr/document/24553/download

---

## 11. Les pastilles étymologiques

Toutes vérifiées le 19 novembre 2026 dans le TLF (CNRTL) et le dictionnaire de l'Académie (9e édition), affichés ensemble sur https://www.cnrtl.fr/definition/ suivi du mot. Type 1 : le mot dit le sens. Type 2 : le mot garde une histoire qu'il faut expliquer.

| Terme | Épisode | Origine vérifiée | Type | Remarque pour le jeu |
|---|---|---|---|---|
| Géométrie | ligne | grec *geômetria*, « géométrie, arpentage » (Académie) ; latin *geometria*, vers 1150 en français (TLF) | 1 | le titre de la ligne : « la mesure de la terre » |
| Hypoténuse | M1 | grec *hupoteinousa*, de *hupoteinô*, « tendre dessous » : « (côté) tendu sous les angles » (TLF et Académie) ; 1520 en français | 1 | une corde tendue sous l'angle : l'image de l'arpenteur est dans le mot, même si la corde à 12 nœuds est une légende |
| Théorème | M1, M3 | grec *theôrêma*, « ce qu'on peut contempler ; objet d'étude », de *theôrein*, « observer, contempler » (TLF) | 1 | un théorème se regarde avant de se démontrer |
| Démonstration | M3 | latin *demonstratio* (TLF) ; « démonstration, description » (Académie) ; XIIIe siècle | 1 | même famille que « montrer » : la figure montre, la preuve démontre (rapprochement à confirmer dans le TLF à *montrer*) |
| Axiome | M3 | grec *axiôma*, « ce qui paraît juste, convenable », puis « principe évident de soi-même » (Académie) ; latin *axioma*, 1547 (TLF) | 2 | évident pour les Grecs ; le cinquième postulat ne l'est plus |
| Proportion | M2 | latin *proportio*, « rapport, analogie » (TLF) ; de *pro*, « devant », et *portio*, « part » (Académie) ; sens « égalité de deux rapports » chez Oresme, 1370–1372 | 1 | « selon la part » |
| Parabole | M4 | grec *parabolê*, « comparaison, rapprochement ; rencontre », de *paraballein*, « jeter le long de » (TLF) ; *para*, « à côté », *bolê*, « action de lancer » (Académie) ; sens géométrique en 1555, « courbe d'un projectile » en 1727 | 2 | même mot que la parabole de l'Évangile et que « parole » (TLF, « voir aussi parole ») ; le nom géométrique vient de l'application des aires, pas de la forme |
| Ellipse | M4 | grec *elleipsis*, « manque », de *elleipein*, « laisser de côté » (Académie) ; latin scientifique *ellipsis*, « l'ellipse étant un cercle imparfait » (TLF) ; géométrie en 1690 | 2 | les deux dictionnaires expliquent le nom par le cercle imparfait ; Toomer, par l'aire qui « manque » chez Apollonius. Les deux lectures sont à montrer |
| Hyperbole | M4 | grec *huperbolê*, « action de lancer par-dessus ; excès » (Académie) ; attesté en grec comme « section conique » (TLF) ; mathématiques en 1637, Descartes | 2 | même mot que la figure de style : l'excès |
| Trigonométrie | M5 | latin scientifique *trigonometria*, titre de Pitiscus en 1595, du grec *trigônon*, « triangle », et *-metria*, « mesure » (TLF) ; en français en 1613 | 1 | « la mesure des triangles », sœur de « géométrie » |
| Sinus | M5 | latin *sinus*, « courbure, pli ; pli de la toge pouvant servir de poche », traduction de l'arabe *jayb*, lui-même du sanskrit *jīva*, « corde d'arc » ; « probablement par confusion avec son homonyme *jayb*, ouverture d'un vêtement, poche » ; Gérard de Crémone vers 1175 d'après Schirmer ; en français en 1544, Apian (TLF) | 2 | un mot qui dit « pli » pour nommer une demi-corde : la trace d'une lecture fautive. **Corrige `PASTILLES-ETYMOLOGIQUES.md`, qui le marquait « à vérifier »** |
| Fonction | M6 | latin *functio*, « accomplissement, exécution », de *fungi*, « s'acquitter de » (TLF) ; sens mathématique en 1694, Leibniz, lettre à Huygens (TLF) | 2 | d'abord « remplir une fonction » ; MacTutor date de 1673 le premier emploi du mot par Leibniz, au sens ordinaire |
| Algèbre | M6, et décision 4 | latin médiéval *algebra*, formé au XIIe siècle par Gérard de Crémone, d'après l'arabe *al-ǧabr*, « réduction », du titre du traité d'al-Khwārizmī (825) *‘ilm al-ǧabr wa l-muqâbala*, « science des restitutions et des comparaisons » (TLF) ; « contrainte, réduction » (Académie) | 2 | Gérard de Crémone est à l'origine de deux mots de cette ligne : *sinus* et *algebra* |
| *Gou-gu* | M1 | *gou*, « crochet », *gu*, « cuisse » : les deux côtés de l'équerre du charpentier (Wikipedia, *Zhoubi Suanjing*) | 1 | pastille des six systèmes : en chinois, le théorème porte le nom de l'outil, pas d'un homme |

**Rapprochement à vérifier** : « racine », traduction latine de l'arabe *jidhr* (la racine d'une plante). Non vérifié ce jour.

---

## 12. Ce qui reste à vérifier avant intégration

1. La date de Galilée pour la parabole des projectiles (1638, *Discours*), déjà signalée par `CARTE.md`.
2. Les sphères de Dandelin et leur date.
3. La loi des cordes chez Mersenne (1636) ; la date de Daniel Bernoulli (1753) pour la somme de sinus.
4. Le récit de Pline (*Histoire naturelle* XXXVI, 82), lu seulement à travers l'IEP.
5. L'attribution du cas 3, 4, 5 à Shang Gao dans le *Zhoubi suanjing*.
6. Les numéros des problèmes du papyrus Rhind sur le *seked* (56 à 60, de mémoire).
7. Le rapport 17 : 12 chez les Égyptiens, lu seulement chez Schaffer.
8. Les licences des photos de Plimpton 322 et de YBC 7289 sur Wikimedia Commons.
9. La répartition par classe du programme de 2020 (repères annuels de quatrième et de troisième).
10. L'inharmonicité des cordes raides (fait connu, sans source relue ce jour).
11. L'étymologie de « racine » (*jidhr*) et le lien entre « démontrer » et « montrer » dans le TLF.
12. La date de Ménechme (vers 350 av. J.-C.) et son usage des coniques pour doubler le cube : vu dans un titre de l'article MAA *The duplicators*, non lu.
13. La formule approchée des dates où le Soleil est à 45° à midi à Gizeh : à recouper avec des éphémérides.

---

## 13. Les cartes de la boîte, par épisode (une ou deux de plus que M1)

| Épisode | Recto | Verso |
|---|---|---|
| M2 | Un bâton de 2 m a une ombre de 2,40 m. Au même instant, l'ombre d'un arbre mesure 12 m. Quelle est sa hauteur ? | 10 m, car $\frac{H}{2} = \frac{12}{2{,}4}$. Pour retrouver : les deux triangles ont la même forme. (M2) |
| M2 | Un récit dit que Thalès a mesuré la pyramide quand l'ombre d'un homme égalait sa taille. Ce récit demande-t-il une proportion ? | Non. C'est le récit de Plutarque, plus tardif, qui en demande une. (M2) |
| M3 | Cinq points sur un cercle, tous reliés, font 16 régions. Avec 6 points, 32 ? | Non, 31. Cinq essais ne prouvent rien. (M3) |
| M4 | Une lampe de poche éclaire un mur. Quand la courbe lumineuse ne se referme-t-elle plus ? | Quand le mur est parallèle à un bord du faisceau : c'est une parabole. (M4) |
| M5 | Pourquoi une demi-corde s'appelle-t-elle « sinus », un mot qui veut dire « pli » ? | Par une lecture fautive de l'arabe *jība*, lu *jayb*, « poche ». (M5) |
| M6 | Une corde de guitare de 65 cm donne un La. Où poser le doigt pour la même note, une octave plus haut ? | Au milieu, à 32,5 cm : la fréquence double quand la longueur est divisée par deux. (M6) |

---

## 14. Décisions à prendre avec Jérôme

Les sept premières reprennent `CARTE.md` section 11. Chaque question est suivie de ma recommandation.

1. **La place des mathématiques** (ni reine ni servante) : oui, non, à revoir ? — *Oui.* Les six épisodes l'ont tenue : chacun a son pouvoir et sa question propres.
2. **Une cinquième origine, « démontrée »** : oui, non ? — *Oui*, et la ranger à côté de « comptée » (ligne de l'eau) : deux origines sans incertitude.
3. **L'ordre des dates** : oui, ou M3 juste après M1 ? — *L'ordre des dates*, mais permettre à Saul de jouer la scène « prouver » de M1 après M3.
4. **Ajouter l'algèbre, les relatifs, les entiers** : l'algèbre seule, les trois, aucun ? — *L'algèbre d'abord*, comme épisode « al-jabr » (825, al-Khwārizmī), placé entre M5 et M6 : il comble le saut de dix-neuf siècles de la frise.
5. **Le nom de la ligne** : « la mesure », « la figure », autre ? — *« La mesure ».* Les pastilles « géométrie » et « trigonométrie » le justifient.
6. **Le niveau « prouver » reste-t-il facultatif dans cette ligne** : oui partout, oui sauf M3 ? — *Oui sauf M3*, où la preuve est le niveau « voir ».
7. **La ligne suivante** : le mouvement, la chaleur, la balance, ou coder M1 ? — *Faire valider M1 par Saul sur le papier*, puis le mouvement, porte la plus appelée.

Décisions nouvelles :

8. **M1 en un ou deux épisodes** : un seul avec la scène « prouver » en carte à part, ou M1a et M1b ? — *Un seul*, scène 3.5 en carte « prouver » ; couper seulement si l'essai dépasse dix minutes.
9. **La corde à 12 nœuds** : la montrer en carte « vrai ou légende ? », ou ne pas en parler ? — *La montrer* : c'est la légende que Saul a le plus de chances de rencontrer.
10. **La lecture de Plimpton 322** : celle de Robson seule, ou les trois lectures ? — *Robson*, en disant que l'usage est débattu ; les deux autres lectures au dos de la carte.
11. **La base soixante** : traduite d'office, ou travaillée ? — *Traduite*, les clous visibles au toucher ; un exercice facultatif sur « 9 ; 1 » et « 8 ; 1 » pour le défi.
12. **Le téléphone comme clinomètre en M5** (accéléromètre, question ouverte du cadrage) : oui, non, plus tard ? — *Plus tard* ; dans le POC, le rapporteur à paille.
13. **Le micro pour mesurer la fréquence en M6** : oui, non ? — *Non pour l'instant* : fréquence simulée, annoncée comme mesurée pour le joueur.
14. **M4 « née de rien »** : garder, ou « née d'une question de mathématiques (doubler le cube) » ? — *La seconde formule*, après vérification de Ménechme.
15. **Deux preuves de $\sqrt{2}$** (non décimal pour Saul, irrationnel pour Côme) : les deux, une seule ? — *Les deux*, en deux cartes « prouver » de niveaux différents.
16. **Les unités dans Giac** : appeler `usimplify` à chaque calcul avec unités, ou seulement à l'affichage ? — *À chaque calcul* : sinon Giac affiche `(sqrt(25))_m` ou `m*m^-1.0*m^1.0`.
17. **Le carnet entre lignes** : les formules de M1 sont-elles disponibles dans O5 si le joueur a traversé M1 ? — *Oui* : c'est l'usage le plus direct de la carte des connaissances, et le prérequis caché de O5 devient visible.
