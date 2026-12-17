# Prochaine tranche

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code sur le PC (qui construit). Écrit par claude.ai, recopié par Jérôme depuis le Projet. Règle : Claude Code le lit en premier à chaque séance ; il y trouve les réponses aux questions de son dernier journal, puis la tranche à faire ; ses bilans vont dans `journal/`, que claude.ai lit sur GitHub. Ce fichier est réécrit à chaque tranche ; son histoire est dans git.*

*Version du 17 décembre 2026, 16 h 30, après la fusion de la PR #83 (P1, la dérivation), `main` à `e435cb8`. Jérôme a validé les cinq étapes `pente3` → `chute6`, et a choisi « tout en une tranche ». Grosse tranche : quatre correctifs de confort, puis P2 (la trigonométrie). Une branche, une PR ; Claude Code peut commiter par morceaux pour que le diff se lise.*

## 0. Les réponses aux questions de P1

1. **Les cinq étapes de la dérivation sont validées** par Jérôme. Elles restent hors ligne jusqu'à sa mise en ligne.
2. **Cacher les étapes en préparation à Côme** : oui — c'est le correctif C ci-dessous.
3. **P2 ensuite** : oui, dans cette tranche (partie E), avec Giac câblé dès la conception du monde « roue ».

Et le sujet de fond que Jérôme a soulevé : **Giac**. Sa remarque est juste. « Le monde ne peut pas appeler Giac » est inexact : Giac exécute n'importe quelle commande (`diff`, `simplify`, `sontEgales`). Si aucun atelier ne l'appelle, c'est un choix, pas une impossibilité. On corrige la doctrine : **toute vérité algébrique ou analytique, et toute réponse tapée par l'enfant, passent par Giac** ; le codage en dur n'est admis que pour lire un nombre sur une courbe fixe, et encore, recoupé par Giac (correctif D).

## 1. La tranche : « confort + P2 » (branche `confort-et-p2`, partie de `main`)

### A. La résolution des canevas (pour tous les ateliers)

Le défaut : dans `Atelier.svelte`, `canevas.width = LARGEUR × dpr` avec `dpr = Math.min(2, devicePixelRatio)`. La résolution est accrochée à `LARGEUR` (une dimension pensée pour le téléphone), pas à la taille réellement affichée, puis l'image est agrandie (`max-width: LARGEUR × 1,2`) : d'où l'aspect flou sur un écran de PC.

À faire : dimensionner le tampon du canevas à **sa taille affichée réelle × `devicePixelRatio`** (mesurer `clientWidth`/`clientHeight`, via `ResizeObserver` pour suivre les changements), sans plafond déraisonnable (3 suffit), et mettre `ctx.scale` en conséquence pour garder le repère logique `LARGEUR × HAUTEUR` inchangé — aucun calcul de dessin ne change. Autoriser un affichage plus grand sur grand écran (lever le `max-width` serré) puisque le rendu suivra. Vérifie sur le ressort (un atelier physique) et sur la pente (un monde) que rien n'a bougé, captures à l'appui ; le trait doit être net.

### B. La calculatrice adossée à Giac

Nouveau composant `Calculatrice.svelte`, monté à partir de l'existant : le pavé mathématique (`clavier/` : `Pave`, `ChampMath`, `SaisieMath`, MathLive) pour la saisie, Giac pour le calcul.

- **Exacte par défaut** : fractions, √, π, puissances rendus exacts par Giac (`simplify`), avec un bouton « valeur décimale » (`evalf`). C'est ce qui la distingue d'une calculette ordinaire.
- **À la demande** : un bouton « calculatrice » dans l'étape ouvre un tiroir ; tactile et clavier.
- **Réglable par défi** : un champ `calculatrice: true | false` sur un défi (défaut : proposée dans les défis qui demandent un calcul, **retirée** là où le calcul mental est le but — l'Olympiade, les ordres de grandeur). L'auteur décide.
- Essais : Giac rend `1/3 + 1/6 → 1/2`, `sqrt(2)*sqrt(2) → 2`, `cos(pi/6) → sqrt(3)/2` ; le basculement exact/décimal ; la calculatrice absente quand `calculatrice: false`. Giac est déjà embarqué et marche hors ligne (il sert déjà dans ep3b).

### C. Le réglage « cacher les étapes en préparation »

Aujourd'hui une étape qui se joue apparaît sur le sentier de son île même si son parcours est dans `PARCOURS_EN_PREPARATION`. À faire : **une étape dont tous les parcours sont en préparation est masquée du sentier pour un compte enfant** ; le parent la voit (aperçu). Un réglage de la page parent, par enfant — « montrer les étapes en préparation à <enfant> » — permet d'en ouvrir une au cas par cas (défaut : masqué). Ainsi, après la prochaine mise en ligne, Côme ne verra pas `pente3`-`chute6` ni `roue2`-`roue7` tant que Jérôme ne les aura pas fait passer. Essai : une étape en préparation est dans `etapesDuSentier` pour le parent, pas pour l'enfant.

### D. Le retrofit Giac du monde « pente »

Dans `pente.js`, la dérivée de chaque courbe est écrite à la main (`2x`, `3x²−3`, `1/(2√x)`). À faire : **Giac devient la source de vérité de la règle.** Au chargement de l'atelier (async), pour chaque courbe, `diff(fx, x)` donne la dérivée ; on la met en cache pour que le curseur reste synchrone et instantané. Le compteur affiche toujours « pente lue » (le taux au zoom) et « f′(a) » (maintenant la valeur de Giac). L'essai `pente.test.js` compare la dérivée codée à **`diff` de Giac** (plus seulement au taux numérique) ; retire du commentaire du fichier la phrase « le monde ne peut pas le faire ». Même principe pour `chute6` : la vitesse et l'accélération comme dérivées, confirmées par Giac.

### E. P2 — la trigonométrie (le monde « roue », roue2 → roue7)

Le monde « roue » est neuf, **et il appelle Giac dès sa conception** (les valeurs remarquables et l'identité cos²+sin² sont des vérités que Giac tranche ; une réponse tapée passe par `sontEgales`).

#### E.1 Le monde « roue » (`src/ateliers/mondes/roue.js`)

Son `jeu`, déjà au catalogue : « Une grande roue qu'on fait tourner à la main. La hauteur de la nacelle se trace toute seule à côté. On règle la taille, la vitesse, le départ, et on regarde la vague changer. »

- À gauche, **une roue de rayon réglable**, une nacelle, qu'on fait tourner au doigt (l'angle `θ` est le curseur). À droite, **la hauteur de la nacelle se trace en fonction de l'angle (ou du temps)** : la vague du sinus se construit sous les yeux.
- Réglages selon l'étape : le rayon (amplitude), la vitesse de rotation (période), l'angle de départ (phase), et l'unité d'angle (degré/radian).
- **Giac** : vérifie une conversion degré↔radian ; confirme une valeur remarquable tapée (`sontEgales("cos(pi/6)", "sqrt(3)/2")`) ; confirme l'identité (`simplify("cos(x)^2+sin(x)^2-1") → 0`). Chargé une fois, mis en cache.
- Les modes, un par étape : `radian` (roue2), `cercle` (roue3), `valeurs` (roue4), `identite` (roue5), `vague` (roue6), `reglages` (roue7). Mêmes fonctions pures testables qu'en pente, plus les appels Giac aux moments de vérité.
- `roue1` (la nacelle, collège) se joue déjà ; on ne la touche pas.

#### E.2 Le fil des six étapes

| Étape | Notion | Porte reçue → question | Carnet |
|---|---|---|---|
| `roue2` Le tour en rayons | radian | « compter un tour en degrés est arbitraire : une mesure naturelle ? » | un tour = 2π rad |
| `roue3` Le cercle de rayon un | cercle trigonométrique | « la nacelle tourne : où sont le cosinus et le sinus sur le cercle ? » | (cos x ; sin x) |
| `roue4` Les angles par cœur | valeurs remarquables | « pour quels angles la hauteur est-elle une valeur exacte ? » | 1/2, √2/2, √3/2 |
| `roue5` Toujours un | cos² + sin² = 1 | « cosinus et sinus sont-ils liés ? » | l'identité de Pythagore |
| `roue6` La vague qui revient | fonctions périodiques | « la roue revient à sa place : la hauteur aussi ? » | période 2π |
| `roue7` Plus haut, plus vite, plus tôt | amplitude, période, phase | « trois réglages, et toutes les vagues ? » | a·sin(bx + c) |

`roue2` reçoit le carnet de `roue1` (le sinus comme hauteur) et de `La mesure` (π, le cercle). `roue8` (dériver sinus et cosinus) est en terminale : elle attend, et elle **tapera** une dérivée → Giac.

#### E.3 Les cartes (au moule de la brique, en-tête « Lycée · première »)

Résumé ≤ 160, adresse ≤ 140, règle ≤ 330. Pastilles « à vérifier » (CADRAGE.md), aucune réf inventée, dessins au cran 3. **Pokémon est déjà pris sur deux cartes du Hasard : ne pas le réutiliser ici** (noté par Claude Code en P1).

- **`roue2` · Le tour en rayons** — nature : un objet
  - résumé : On mesure un angle non en degrés mais en rayons posés le long du cercle : un tour entier vaut 2π radians, un demi-tour π. C'est la mesure des maths.
  - adresse : Le moteur d'un bras robot reçoit ses angles en radians ; c'est l'unité dans laquelle tournent tous les calculs de sa trajectoire.
  - règle : Le radian mesure un angle par la longueur d'arc qu'il découpe sur un cercle de rayon 1. Un tour, de longueur 2π, vaut 2π radians ; 180° valent π, 90° valent π/2. On passe des degrés aux radians en multipliant par π/180.
  - formule : `180^\circ = \pi\ \text{rad}`
  - pastille : Le mot « radian » apparaît en 1873 chez James Thomson, frère de Lord Kelvin ; mesurer l'angle par l'arc est bien plus ancien.
  - dessin : un cercle de rayon 1, un arc de longueur 1 égal au rayon (= 1 radian), le tour marqué 2π.
- **`roue3` · Le cercle de rayon un** — nature : un objet
  - résumé : Sur un cercle de rayon 1, un point qui tourne a pour hauteur le sinus de l'angle, pour abscisse le cosinus. Tout l'angle se lit sur ce cercle.
  - adresse : Un jeu vidéo fait tourner un personnage avec cosinus et sinus : l'abscisse et la hauteur d'un point sur le cercle de rayon un.
  - règle : Le cercle trigonométrique a pour centre O et rayon 1. À un angle x, orienté depuis l'axe des abscisses, on associe le point de coordonnées (cos x ; sin x) : le cosinus est l'abscisse, le sinus la hauteur, et ni l'un ni l'autre ne dépasse 1.
  - formule : `M=(\cos x\,;\,\sin x)`
  - pastille : Euler fixe le cercle de rayon 1 comme cadre du sinus et du cosinus (Introductio in analysin infinitorum, 1748).
  - dessin : le cercle de rayon 1, un rayon faisant l'angle x, le point projeté, sa hauteur (sin) et son abscisse (cos) marquées.
- **`roue4` · Les angles qu'on connaît par cœur** — nature : un objet
  - résumé : Pour quelques angles — 0, π/6, π/4, π/3, π/2 — cosinus et sinus valent exactement 1/2, √2/2, √3/2 ou 1. On les connaît par cœur.
  - adresse : Une calculatrice donne cos(π/6) ≈ 0,866 ; le cercle, lui, en donne la valeur exacte, √3/2 — la vérité, pas l'arrondi.
  - règle : Les angles 0, π/6 (30°), π/4 (45°), π/3 (60°) et π/2 (90°) ont des cosinus et sinus exacts, qui se retrouvent sur le cercle par Pythagore. Par exemple cos(π/4) = sin(π/4) = √2/2, et cos(π/3) = 1/2. On les range dans un tableau.
  - formule : `\cos\dfrac{\pi}{4}=\sin\dfrac{\pi}{4}=\dfrac{\sqrt2}{2}`
  - pastille : Ces valeurs viennent des tables de cordes de l'Antiquité ; Ptolémée les dresse dans l'Almageste, au IIe siècle.
  - dessin : le cercle avec les cinq angles et leur (cos, sin) exact ; le triangle 45° et le triangle 30-60 à côté.
  - jonction : Pythagore (seconde) donne ces valeurs exactes ; **Giac les confirme quand l'enfant les tape**.
- **`roue5` · Toujours un** — nature : une loi
  - résumé : Pour tout angle, cosinus au carré plus sinus au carré font 1 : c'est le théorème de Pythagore appliqué au point qui tourne sur le cercle de rayon 1.
  - adresse : Pour qu'un déplacement garde la même vitesse dans un jeu, le code impose cos²+sin²=1 : la direction reste de longueur un, quel que soit l'angle.
  - règle : Sur le cercle de rayon 1, le point (cos x ; sin x) est à distance 1 de l'origine. Pythagore donne alors cos²x + sin²x = 1, pour tout angle x. C'est l'identité de base de la trigonométrie : connaître l'un donne l'autre, au signe près.
  - formule : `\cos^2 x+\sin^2 x=1`
  - pastille : Elle découle directement du théorème de Pythagore, appliqué au rayon du cercle ; les tables de cordes grecques la contiennent déjà.
  - dessin : le cercle, le point, le triangle rectangle de côtés cos x et sin x, hypoténuse 1 ; cos²+sin²=1 écrit.
  - jonction : Pythagore ; **Giac tranche : `simplify(cos(x)^2+sin(x)^2−1)` vaut 0**.
- **`roue6` · La vague qui revient** — nature : un objet
  - résumé : Quand la roue tourne, la hauteur de la nacelle monte, descend et recommence : une vague qui se répète. Une fonction périodique reprend ses valeurs tous les T.
  - adresse : Le courant d'une prise est périodique : sa tension décrit cinquante vagues de sinus par seconde, et c'est ce que montre un oscilloscope.
  - règle : Une fonction est périodique de période T si f(x + T) = f(x) pour tout x : son graphe se répète à l'identique tous les T. Le sinus et le cosinus sont périodiques de période 2π, parce que la roue revient à sa place après un tour.
  - formule : `f(x+T)=f(x)`
  - pastille : Fourier montre en 1822 que presque toute vague est une somme de sinus périodiques (Théorie analytique de la chaleur).
  - dessin : la roue à gauche ; à droite la courbe hauteur-temps, une vague de sinus, la période T entre deux sommets.
- **`roue7` · Plus haut, plus vite, plus tôt** — nature : une opération
  - résumé : Trois réglages changent une vague de sinus : l'amplitude (sa hauteur), la période (le temps d'un tour) et la phase (son avance au départ).
  - adresse : Un synthétiseur fait un son en réglant l'amplitude (le volume) et la période (la note) de ses sinus ; changer la phase décale la vague dans le temps.
  - règle : La fonction x ↦ a·sin(bx + c) est une vague réglable : a est l'amplitude (la hauteur des sommets), la période vaut 2π/b (plus b est grand, plus la vague est serrée), c est la phase (elle décale la vague vers la gauche). Trois boutons, toute la physique des ondes.
  - formule : `f(x)=a\sin(bx+c)`
  - pastille : Fresnel décrit les ondes lumineuses par leur amplitude et leur phase dès les années 1820.
  - dessin : trois petites vagues, chacune avec un réglage changé (amplitude plus grande, période plus courte, phase décalée) par rapport à sin x.

#### E.4 Les fiches (le scénario de chaque étape)

Mêmes règles qu'au Ressort (`PARCOURS-OSCILLATEUR.md` § 2). Les gestes vivent dans le monde « roue ».

- **`roue2`** : la roue tourne ; dérouler l'arc parcouru comme une ficelle, la comparer au rayon ; constater qu'un tour fait « 6,28 rayons » ; nommer le radian ; convertir 90°, 180°, 360° (Giac vérifie). Origine : l'arc **mesuré**, la conversion **calculée**.
- **`roue3`** : poser la nacelle à un angle ; lire sa hauteur (sinus) et son abscisse (cosinus) sur le cercle de rayon 1 ; les suivre quand l'angle tourne ; **piège** : au-delà de 90°, le cosinus devient négatif.
- **`roue4`** : s'arrêter aux angles « ronds » ; lire la hauteur ; reconnaître √2/2, √3/2, 1/2 par les triangles ; **défi** : taper cos(π/6), Giac confirme la valeur exacte ; remplir le tableau.
- **`roue5`** : pour plusieurs angles, mesurer cos et sin, les élever au carré, les additionner ; tomber sur 1 à chaque fois ; voir le triangle rectangle sur le cercle ; **défi** : Giac simplifie cos²+sin²−1 à 0. On **admet** le rayon 1.
- **`roue6`** : faire tourner la roue en continu ; la hauteur se trace en vague ; mesurer la période (un tour) ; **piège** : doubler le rayon ne change pas la période.
- **`roue7`** : trois curseurs — rayon, vitesse, départ ; regarder la vague changer ; retrouver a, b, c dans a·sin(bx + c) ; **défi dans l'atelier** : régler la vague pour qu'elle passe par deux points donnés.

#### E.5 La carte des notions

Vérifie la **nature** dans `sortes.js` de chaque notion de P2 (sinon ajoute : `radian` objet, `cercle-trigonometrique` objet, `valeurs-remarquables` objet, `cos2-sin2` loi, `fonction-periodique` objet, `amplitude-periode-phase` opération). Noms courts si l'essai en demande. `roue2`-`roue7` restent dans `PARCOURS_EN_PREPARATION` (et masquées, correctif C). L'île La grande roue est mêlée : briques non gagnées de dos.

## 2. Essais, captures, journal

`npm test` vert : les essais du monde « roue » (la hauteur = sin de l'angle ; la conversion ; l'identité par Giac) ; `pente.test.js` recoupé à Giac (D) ; la calculatrice (B) ; la visibilité (C) ; `brique.py` sur les six cartes de P2 ; `parcours.test.js` étendu. Captures : les six cartes ; le monde « roue » sur `roue3` et `roue6` ; un atelier **avant/après** le correctif de résolution (A) pour montrer le gain ; la calculatrice ouverte. **Regarde tout avant le journal.** Journal `2026-12-17-confort-et-p2.md` (ou daté du lendemain), PR, pas de mise en ligne. Supprime `premiere-p1` après fusion. Mets `ARCHITECTURE.md` à jour (nouveau monde `roue`, composant `Calculatrice.svelte`, le changement de `Atelier.svelte`).

## 3. Ce qui n'est pas là

Les autres tranches de première (P3 l'algèbre-probas, P4 la chimie, P5 la physique, P6 les talons, P7 l'informatique) ; `roue8`-`roue9` (terminale) ; l'atelier des promenades (`ATELIER-DES-PROMENADES.md`, à cadrer) ; Blender B3 ; les images du lot 1 ; A5 ; H2 ; la mise en ligne.

## 4. Ce qui attend Jérôme

- Valider les six cartes de la trigonométrie, la calculatrice, et le gain de netteté des ateliers, sur le PC.
- Après cette tranche : **P3 ou P4** (je conseille P4, la chimie, dont le monde existe), ou l'atelier des promenades si tu veux le lancer ? Dis-le, je l'écris.

## 5. À la fin

Le bilan dans `journal/`, un commit (ou plusieurs, lisibles), la PR, la rubrique « Questions à Jérôme ».
