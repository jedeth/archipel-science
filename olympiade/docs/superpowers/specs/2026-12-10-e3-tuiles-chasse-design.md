# Tranche E3 — Les tuiles et la chasse à l'erreur dans « Ma séance »

> Écrite le 10/12/2026, d'après le recadrage `CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md` (§ 4.2 et
> ligne E3 du § 4.3). Elle s'appuie sur la tranche E2, en ligne depuis le 10/12 : « Ma séance »,
> dix exercices de vecteurs en saisie, choisis par l'engin du cœur commun (`commun/adaptatif.js`),
> rangés dans la progression de l'appli.
> Branche `e3-tuiles-chasse`, dossier de travail `/home/molina/archipel-e3`.
> **Rien en ligne** sans l'accord de Jérôme. Le recadrage ne prévoit pas d'arrêt à la fin de E3
> (l'arrêt suivant est celui de E4 : Côme joue une semaine).
> **Reprise le 11/12**, après E2 bis (le clavier mathématique) et E2 ter (la valeur exacte), toutes
> deux en ligne : elles n'ont changé que l'écran de la séance (ses cases). Le tirage,
> l'enregistrement, les gabarits et l'engin sont ceux d'hier. Seuls § 1, § 3, § 6 et § 7 sont
> retouchés.

## 0. Ce qu'est E3, en deux phrases

Aujourd'hui, « Ma séance » se répond d'une seule façon : on tape la réponse dans des cases. Le
brief de l'exerciseur prévoit trois façons, que l'engin choisit selon ce que l'élève sait déjà :
**les trous** quand la compétence est fragile, **les tuiles** quand elle progresse, **la chasse à
l'erreur** quand elle approche la maîtrise. E3 ajoute les deux dernières à la séance, avec les
réglages qui existent déjà (`CONFIG` du cœur commun).

## 1. Ce que voit Côme

Rien ne change à l'entrée de la séance, ni au bilan. C'est la façon de répondre à un exercice qui
varie, sans qu'il ait à choisir :

- **Les trous** (comme aujourd'hui) : les cases `( … ; … )`, qu'il remplit avec le clavier
  mathématique (E2 bis) : une vraie fraction, une vraie racine ; une valeur approchée se réécrit
  (E2 ter). C'est ce qu'il voit au début, pour chaque geste, tant qu'il n'a pas répondu trois
  fois, et tant qu'il réussit moins d'une fois sur deux.
- **Les tuiles** : les cases sont là, mais il ne tape rien. Sous elles, à la place du pavé,
  jusqu'à six tuiles, chacune un nombre écrit comme dans les cases (7/2 en vraie fraction) ; il
  touche celles qui forment la réponse, dans l'ordre (un toucher remplit la case libre suivante,
  toucher une case la vide). Parmi elles, les deux bonnes, et des nombres tirés des erreurs
  connues (A − B au lieu de B − A, x et y échangés…) et des signes opposés.
- **La chasse à l'erreur** : quatre calculs écrits, un seul juste. Il touche celui qu'il croit
  juste, puis « Valider » (deux gestes : un tapotement raté ne compte pas). Ensuite, **chaque
  calcul faux est nommé** : « celui-ci a calculé A − B », « celui-ci a oublié de diviser par 2 ».

Une ligne sous l'énoncé dit quoi faire : « Touche les nombres de la réponse, dans l'ordre. » ou
« Un seul de ces calculs est juste. Lequel ? ». Pas de chronomètre, pas de QCM simple, rien ne se
perd.

## 2. Le choix de la façon de répondre

L'engin du cœur commun le fait déjà pour l'appli (`modeSouhaite` et `modeAdmis`,
`commun/adaptatif.js`, l'échelle du brief § 7). La séance s'en sert telle quelle :

| La compétence de l'exercice (son nom est celui du gabarit, E2 § 2) | La façon souhaitée |
|---|---|
| moins de 3 réponses (`MODE_MIN_TENTATIVES`), ou moins de 50 % de justes (`MODE_TUILES_DES`) | les trous |
| de 50 % à moins de 80 % (`MODE_CHASSE_DES`) | les tuiles |
| 80 % ou plus, pas encore maîtrisée | la chasse |
| maîtrisée | l'une des trois, au hasard |

Puis deux gardes, comme dans l'appli :
- **chaque gabarit dit les façons qu'il admet**. La distance (`vec-distance`) n'admet pas les
  tuiles : sa réponse est un seul nombre, et choisir un nombre parmi six serait un QCM. Quand la
  façon souhaitée n'est pas admise, l'engin descend l'échelle (chasse → tuiles → trous) ;
- **la chasse demande au moins deux erreurs nommées** (`CHASSE_MIN_ERREURS_NOMMEES`) distinctes
  de la bonne réponse pour CET exercice. Certains tirages en perdent une (x et y échangés quand x
  = y). Sinon, l'exercice passe aux tuiles (ou aux trous).

Le choix se fait après le tirage de l'exercice, avec le hasard de la séance, qui n'est appelé que
pour une compétence maîtrisée (comme dans l'appli). La préparation des tuiles et des quatre calculs
se fait avec un hasard tiré de la graine de l'exercice : le même exercice donne toujours les mêmes
tuiles, et la suite de la séance ne dépend pas de leur préparation.

**La façon de répondre est enregistrée** avec la réponse (`trous`, `tuiles` ou `chasse`), comme
dans l'appli : c'est le champ `mode` des tentatives, que E2 remplissait toujours avec `trous`. La
fenêtre de maîtrise compte toutes les réponses, quelle que soit la façon.

## 3. Les tuiles

Comme celles de l'appli (brief § 4) : des morceaux de la réponse, et des distracteurs tirés de la
table d'erreurs puis des signes opposés.

- **Les bonnes tuiles** : les deux coordonnées attendues (deux tuiles, même si elles sont égales).
- **Les distracteurs**, quatre au plus, sans doublon, dans cet ordre : les coordonnées des réponses
  fausses connues de l'exercice, puis les opposées des bonnes. Une tuile qui vaut une bonne
  coordonnée n'est pas un distracteur (pas de tuile « juste » en double, sauf x = y).
- **La correction** se fait sans Giac : la réponse formée est comparée au texte exact de l'attendu
  (les valeurs viennent toutes du même gabarit, écrites de la même façon : `7/2`, `-1`). Juste si
  elle est l'attendu ; sinon, l'erreur connue qui la donne ; sinon `CALCUL` (un x d'une erreur et
  un y d'une autre, par exemple).
- **Les gabarits** : les huit qui répondent par un couple. Pas la distance (§ 2).
- **L'écran** : les cases `( … ; … )` ont la taille et le dessin de celles du clavier (E2 bis),
  en lecture seule ; les tuiles prennent la place du pavé, avec le même bouton « Valider ». Une
  tuile est écrite par `Formule`, depuis le texte du gabarit (`latexDe`). La valeur exacte d'E2
  ter n'a rien à faire ici : une tuile est un nombre exact, par construction.

**Une limite, assumée comme dans l'appli** : si le nombre qu'il a calculé n'est pas parmi les
tuiles, Côme sait qu'il s'est trompé. C'est ce qui fait des tuiles un mode « en progrès », pas un
mode de contrôle ; la maîtrise se prouve aussi en trous, que l'engin redonne au hasard une fois la
compétence maîtrisée.

**Deux autres tuiles, écartées.** (a) Poser les morceaux du calcul ($x_B$, −, $x_A$…) et laisser le
jeu calculer : Côme ne calculerait plus jamais lui-même, et ce serait la chasse en plus lent.
(b) Une structure $(\square - \square\ ;\ \square - \square)$ à remplir avec les coordonnées de
l'énoncé : elle donne la méthode (le signe moins), ce que les trous ne font pas ; un mode « en
progrès » ne doit pas guider plus que le mode « fragile ». Les tuiles retenues sont les plus
fidèles à l'appli : la réponse en morceaux, parmi des morceaux faux qui ont un nom.

## 4. La chasse à l'erreur : quatre calculs, pas quatre réponses

**La règle** : le brief de la chute libre (§ 15) interdit « un QCM de reconnaissance d'une réponse
calculée », et l'appli l'applique (« pas de chasse l'erreur sur une valeur calculée »). Les
réponses des vecteurs sont des valeurs calculées : quatre couples de nombres, dont un juste, ce
serait ce QCM interdit (on calcule, puis on cherche son résultat dans la liste). C'est d'ailleurs ce
que fait aujourd'hui le QCM de l'Olympiade.

**La proposition** : comme la chasse de la chute libre (« quatre isolations, une juste »), la
chasse des vecteurs montre **quatre démarches**. Chacune est le calcul écrit avec les nombres de
l'énoncé, **sans le résultat final** : on juge la méthode, pas l'arithmétique. Pour
$\overrightarrow{AB}$ avec $A(5\ ;\ 1)$ et $B(2\ ;\ -3)$ :

| Proposition | Ce qu'elle montre | Après la réponse |
|---|---|---|
| juste | $(2 - 5\ ;\ -3 - 1)$ | « Juste : arrivée moins départ. » |
| `SIGNE` | $(5 - 2\ ;\ 1 - (-3))$ | « Celui-ci a calculé A − B… » (le message de l'erreur) |
| `ECHANGE` | $(-3 - 1\ ;\ 2 - 5)$ | « Celui-ci a échangé x et y… » |
| `SOMME` | $(5 + 2\ ;\ 1 + (-3))$ | « Celui-ci a additionné… » |

Les démarches des neuf gabarits, juste et fausses (les erreurs nommées existent déjà, E3 n'en
invente pas) :

| Gabarit | Juste | Erreurs nommées |
|---|---|---|
| coordonnées de $\overrightarrow{AB}$ | $(x_B - x_A\ ;\ y_B - y_A)$ | `SIGNE` A − B ; `ECHANGE` x et y ; `SOMME` |
| somme $\vec u + \vec v$ | $(x + x'\ ;\ y + y')$ | `DIFFERENCE` ; `PRODUIT` |
| différence $\vec u - \vec v$ | $(x - x'\ ;\ y - y')$ | `INVERSE` v − u ; `SOMME` |
| produit $k\vec u$ | $(k \times x\ ;\ k \times y)$ | `AJOUT` x + k ; `UNE-SEULE` ; `SIGNE` |
| milieu | $\left(\frac{x_A + x_B}{2}\ ;\ \frac{y_A + y_B}{2}\right)$ | `DEMI-VECTEUR` ; `SANS-DIVISION` |
| distance | $\sqrt{(x_B - x_A)^2 + (y_B - y_A)^2}$ | `SANS-RACINE` ; `SOMME-DES-ECARTS` |
| centre de gravité | $\left(\frac{x_A + x_B + x_C}{3}\ ;\ \dots\right)$ | `DIVISE-PAR-2` ; `MILIEU-AB` |
| point D tel que $\overrightarrow{AD} = \vec u$ | $(x_A + x\ ;\ y_A + y)$ | `SOUSTRAIT` ; `ECHANGE` |
| parallélogramme ABCD | $(x_A + x_C - x_B\ ;\ \dots)$ | `SOMMET-OPPOSE` ; `SOMME` |

(Montrée avec les nombres de l'exercice, pas avec les lettres. Un nombre négatif est écrit entre
parenthèses quand il suit une opération : $1 - (-3)$.)

**Quatre propositions.** Deux gabarits (les coordonnées, le produit) ont trois erreurs nommées ;
les sept autres en ont deux. La quatrième proposition est alors **une recopie fausse** : la bonne démarche, avec un nombre de
l'énoncé mal recopié (décalé de 1). Choisie, elle s'enregistre `CALCUL`, avec le message « Un nombre
a été mal recopié : compare chaque nombre avec l'énoncé. » C'est le bouche-trou de l'appli
(`MESSAGE_CHASSE_CALCUL`), adapté. Une recopie qui redonnerait la bonne valeur (un 0 multiplié par
k, par exemple) est écartée, et une autre est essayée.

**Écartées** : quatre couples de nombres (le QCM de l'Olympiade, que la règle interdit) ; quatre
démarches suivies de leur résultat (on pourrait calculer, puis chercher son résultat : le même QCM
de calcul, déguisé).

**Chaque démarche est écrite deux fois** dans le gabarit : en LaTeX pour l'écran, et en calcul
simple pour les essais, qui vérifient sur cent graines que chaque démarche donne bien la valeur de
la réponse qu'elle illustre (la juste donne l'attendu, chaque fausse donne la valeur de son erreur).
Une démarche qui mentirait serait pire qu'aucune.

**Ce qui est enregistré** : juste, ou faux avec le code de la démarche choisie (`CALCUL` pour la
recopie).

## 5. L'enregistrement

Inchangé (E2 § 5, voie A, et les correctifs de sa relecture) : la séance range ses réponses dans la
progression de l'appli. Une seule chose s'ajoute : chaque réponse gardée sur l'appareil en attente
d'envoi retient sa façon de répondre (`item.mode`). Une réponse gardée par E2, sans ce champ, vaut
`trous` : rien ne se perd au passage.

**L'appli ne change pas** : elle ne lit le mode d'aucune tentative (vérifié : ni le suivi, ni la page
du parent, ni le dragon). Son conteneur n'est pas à reconstruire.

## 6. Les fichiers

| Fichier | Rôle |
|---|---|
| `jeu-physique/src/olympiade/vecteurs.js` | les neuf gabarits de la séance reçoivent leurs démarches (juste et fausses, LaTeX et calcul simple) ; champs ajoutés, l'Olympiade ne les lit pas et ne change pas |
| `jeu-physique/src/seance/modes.js` | **nouveau**, logique pure : les façons admises par gabarit, le choix (par le cœur commun), les tuiles (préparer, juger), la chasse (préparer les quatre démarches, juger) |
| `jeu-physique/src/seance/seance.js` | le tirage pose la façon de répondre ; `ranger` enregistre `item.mode` au lieu de `trous` toujours |
| `jeu-physique/src/seance/chez-l-hote.js` | la réponse gardée retient le mode (et lit celles d'E2, sans mode) |
| `jeu-physique/src/seance/Tuiles.svelte`, `Chasse.svelte` | **nouveaux**, les deux écrans de réponse |
| `jeu-physique/src/seance/Seance.svelte` | choisit l'écran de réponse selon le mode (les cases et le pavé du clavier, `SaisieMath`, pour les trous ; `Tuiles` ; `Chasse`) ; la ligne de consigne |
| essais | `modes.test.js` (nouveau), `seance.test.js`, `chez-l-hote.test.js`, `gabarits.test.js` |

## 7. Les essais et les vérifications

- **En TDD** : le choix de la façon sur des progressions construites (chaque seuil de `CONFIG`, la
  descente quand la distance refuse les tuiles, la chasse refusée faute de deux erreurs nommées) ;
  les tuiles (les bonnes y sont, les distracteurs viennent des erreurs puis des opposés, jamais un
  doublon, le jugement nomme l'erreur ou dit `CALCUL`) ; la chasse (quatre propositions, une seule
  juste, toutes différentes, la recopie quand il le faut) ; **les démarches vérifiées par leur
  calcul**, sur cent graines et les neuf gabarits ; le mode enregistré, et les réponses gardées
  d'E2 lues comme `trous`.
- **Mutants** à la main, comme en E2.
- **Dans le navigateur** : le banc d'E2 ter (vrai serveur, données jetables, jeu assemblé dans le
  dossier de travail, vrai Giac), avec une progression préparée pour que la séance montre les
  trois façons.
  Captures à 390 px, chacune lue : des tuiles posées, une chasse avant et après la réponse (les
  calculs faux nommés), le bilan.
- La relecture neuve, puis les correctifs.

## 8. La mise en ligne

Avec ton accord, après la fusion : `npm run build` dans `jeu-physique/` du clone servi. L'appli ne
change pas : pas de conteneur à reconstruire.

## 9. Ce que E3 ne fait pas

- **Les trois gabarits qui ne se répondent pas par des nombres** : deux vecteurs égaux (un nom de
  vecteur), colinéaires et alignés (oui ou non). La conception d'E2 (§ 9) les rangeait dans E3,
  mais ils demandent une autre forme de réponse, pas seulement d'autres modes : un oui ou un non
  seul serait un QCM. Proposition : une tranche à part, où l'on tape le déterminant avant de
  conclure (pour colinéaires et alignés), et où l'on écrit le vecteur égal (pour les égaux).
- Le QCM de l'Olympiade, dans « S'entraîner » : il reste tel quel (le recadrage le change en
  phase 2).
- La page du parent qui montre l'état de chaque compétence de vecteurs : E4.
- Un mode imposé dans la séance (l'appli en a un dans ses réglages) : la séance laisse l'engin
  choisir.

## 10. Validé par Jérôme le 11/12/2026

Les quatre points, tels que proposés (réponses : « Oui, ces tuiles », « Oui, quatre démarches »,
« Oui, réglages tels quels », « Oui, tranche à part ») :


1. **Les tuiles** : les nombres de la réponse à poser dans `( … ; … )`, avec des distracteurs tirés
   des erreurs connues et des signes opposés ; pas de tuiles pour la distance. Avec la limite dite
   au § 3 : un nombre absent des tuiles prévient Côme qu'il s'est trompé.
2. **La chasse en démarches** : quatre calculs écrits avec les nombres de l'énoncé, sans le
   résultat, un seul juste, chaque faux nommé après la réponse ; une recopie fausse en quatrième
   quand le gabarit n'a que deux erreurs nommées. Et donc **jamais quatre couples de nombres** (la
   règle du QCM de calcul) (§ 4).
3. **Le choix par l'engin** avec les réglages de `CONFIG` tels qu'ils sont (3 réponses, 50 %,
   80 %, au hasard une fois maîtrisée), sans mode imposé (§ 2).
4. **Les trois gabarits oui/non et « vecteurs égaux » hors de E3**, dans une tranche à part (§ 9).
