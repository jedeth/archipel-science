# Prochaine tranche

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code sur le PC (qui construit). Écrit par claude.ai, recopié par Jérôme depuis le Projet. Règle : Claude Code le lit en premier à chaque séance ; il y trouve les réponses aux questions de son dernier journal, puis la tranche à faire ; ses bilans vont dans `journal/`, que claude.ai lit sur GitHub. Ce fichier est réécrit à chaque tranche ; son histoire est dans git.*

*Version du 17 décembre 2026, 14 h 10, après la fusion de la PR #82 (M4e), `main` à `1af7c97` — toute la seconde est en briques. Cette tranche n'a rien à recopier : claude.ai écrit le contenu (le monde, les cartes, les fiches), comme pour les premières îles.*

## 0. Où on en est, et ce qui change

M5 est la première tranche de la **première** : la tranche **P1 de `PREMIERE.md`, la dérivation** (île La pente, étapes `pente3` à `pente6`, plus `chute6`). Contrairement à M4, rien n'est prêt à recopier : ces étapes n'ont ni carte, ni fiche, et le monde d'atelier « pente » n'existe pas. Tout est écrit ci-dessous. **On revient à l'écriture des premières îles** : une chaîne de questions, un carnet qui se transmet, l'origine de chaque valeur, Giac qui vérifie, l'histoire au bout, les jonctions interdisciplinaires. Le format des cartes reste le moule de la brique.

## 1. Les trois décisions, tranchées par Jérôme le 17/12

1. **Les niveaux : oui, suivre le programme.** Descendre en première `photon`, `effet-photoelectrique`, `niveaux-d-energie` (déjà dans la brume, `grains1`-`grains3` : les sortir de la brume, pas les créer), `spectroscopie-infrarouge` et `rendement` ; laisser le reste en terminale (dont la 2e loi de Newton). Règle inscrite : **le cycle d'une notion est le niveau où elle est jouable au plus tôt, pas celui du programme.** Ça ne concerne pas P1 (ce sont des notions de physique-chimie des tranches suivantes) : applique-le quand tu construiras ces étapes, ou comme un petit nettoyage de cycles à part ; **ne retarde pas P1 pour ça.**
2. **`beer-lambert` sur `douzaine9`** : déjà fait en P0.
3. **Deux mondes neufs (pente, roue) : oui.** P1 construit **le monde « pente »** (ci-dessous). Le monde « roue » viendra avec la tranche de La grande roue (trigonométrie), pas ici.

Et le point que Claude Code a soulevé : **les cartes de première sont au moule de la brique**, directement. Confirmé.

## 2. La tranche : P1, la dérivation (branche `premiere-p1`, partie de `main`)

Cinq étapes, une île (La pente) plus une jonction physique (La chute). Son `jeu` est déjà écrit dans le catalogue : « Une courbe et une loupe. On zoome jusqu'à ce que la courbe devienne droite, on lit sa pente, on la reporte. »

### 2.1 Le monde « pente » (`src/ateliers/mondes/pente/`)

Deux repères empilés, liés.

- **En haut, la courbe de f** (donnée par l'étape). Une **loupe** (un cadre) posée sur un point d'abscisse `a`, qu'on fait glisser ; un curseur **zoom**. Plus on zoome, plus le morceau sous la loupe se redresse en droite. Quand c'est droit, le jeu lit sa pente (Δy/Δx sur le petit morceau) et l'affiche : c'est **f′(a)**.
- **En bas, un second repère, vide au départ.** Chaque pente lue en `a` y pose le point `(a, f′(a))`. En glissant la loupe sur tout le domaine, on construit **la courbe des pentes** : la fonction dérivée.
- **Giac vérifie** : la pente lue ; l'équation de la tangente `y = f′(a)(x−a) + f(a)` ; le signe de f′ ; et, quand le joueur tape une dérivée, que `(xⁿ)′ = n·xⁿ⁻¹`.
- **Origine des valeurs** : la pente est tantôt **lue** (au zoom), tantôt **calculée** (par la règle), et le jeu compare — comme la période lue/calculée du Ressort.
- **Réglages** : la fonction affichée, le point `a`, le zoom, et un mode « deux crans » (pour `chute6` : la courbe du haut est la position dans le temps, sa pente est la vitesse, la pente de la vitesse est l'accélération).
- **Accessibilité** : la loupe est un vrai curseur au clavier ; chaque pente lue est annoncée ; `prefers-reduced-motion` fige le zoom par paliers au lieu d'un glissé continu.

C'est le dispositif commun aux cinq étapes. Il généralise à la main ce que l'épisode ep4 du Ressort faisait pour un seul cas.

### 2.2 Le fil des cinq étapes (la chaîne de questions, le carnet)

| Étape | Notion | Porte reçue → question | Ce qu'elle emporte au carnet |
|---|---|---|---|
| `pente3` Le nombre de la pente | nombre dérivé | « le zoom donne une droite : sa pente, en un seul nombre ? » | f′(a) en un point |
| `pente4` La courbe des pentes | fonction dérivée | « ce nombre change selon l'endroit : peut-on le suivre partout ? » | f′ la fonction ; (x²)′ = 2x |
| `pente5` Monter, descendre | signe de la dérivée, variations | « la courbe des pentes, quand est-elle au-dessus, au-dessous de zéro ? » | le signe de f′ gouverne les variations |
| `pente6` La plus grande boîte | optimisation | « là où la pente s'annule, un sommet — à quoi ça sert ? » | f′(x)=0 au maximum |
| `chute6` De plus en plus vite | accélération | « la vitesse d'une chute, comment grandit-elle ? » | l'accélération, pente de la vitesse |

`pente3` reçoit le carnet de `pente2` (la tangente) et de `pente1` (la vitesse à un instant). `chute6` reçoit la machine à pentes et la chute du collège (la distance en carré du temps).

### 2.3 Les cartes (au moule de la brique)

Chaque résumé ≤ 160 signes, adresse ≤ 140, règle ≤ 330. Les pastilles sont **« à vérifier »** au sens de `CADRAGE.md` : rien n'entre dans une carte avant que Claude Code ait recoupé la source. Aucune référence inventée. Les dessins sont au cran 3 (deux couleurs, un seul sujet, point mesuré plein / prévision creuse).

- **`pente3` · Le nombre de la pente** — nature : un objet (un nombre)
  - résumé : En un point, on zoome sur la courbe jusqu'à ce qu'elle devienne droite : la pente de cette droite est un nombre, le nombre dérivé f′(a).
  - adresse : Le compteur de vitesse d'une voiture affiche un nombre dérivé : la pente, à cet instant précis, de la courbe de la distance parcourue.
  - règle : Le nombre dérivé de f en a, noté f′(a), est la pente de la tangente à la courbe au point d'abscisse a. On l'approche par le taux (f(a+h)−f(a))/h quand h devient petit. Positif, la courbe monte ; négatif, elle descend ; nul, elle est plate.
  - formule : `f'(a)=\lim_{h\to 0}\dfrac{f(a+h)-f(a)}{h}`
  - pastille : Lagrange donne à la dérivée sa notation f′ dans la Théorie des fonctions analytiques (1797) ; Fermat cherchait déjà les tangentes par sa méthode « de maximis et minimis » vers 1636.
  - dessin : une courbe, une loupe carrée sur un point, le même morceau zoomé en droite à côté, la pente Δy/Δx notée.
- **`pente4` · La courbe des pentes** — nature : un objet (une fonction)
  - résumé : En glissant la loupe tout le long de f, chaque pente lue se pose dans un second repère : elle dessine f′, la courbe des pentes de f.
  - adresse : Un logiciel de retouche photo accentue les contours en dérivant la lumière : la pente est grande là où l'image change vite.
  - règle : La fonction dérivée f′ associe à chaque x le nombre dérivé f′(x) ; on la lit comme la courbe des pentes de f. Pour les fonctions de référence, on la calcule : la dérivée de x² est 2x, celle de xⁿ est n·xⁿ⁻¹, celle d'une constante est nulle.
  - formule : `(x^n)'=n\,x^{\,n-1}`
  - pastille : Leibniz publie le calcul des différences — le dx, le dy — dans les Acta Eruditorum (1684) ; Newton l'avait développé de son côté dès les années 1660.
  - dessin : deux repères empilés, la courbe de x² en haut, la droite 2x en bas, trois pentes reportées par des pointillés.
- **`pente5` · Monter, descendre** — nature : une loi
  - résumé : Au-dessus de zéro, f′ fait monter f ; au-dessous, elle la fait descendre ; là où elle s'annule, f fait un sommet ou un creux.
  - adresse : Un régulateur de chauffage lit le signe de la dérivée de la température : elle monte encore, il coupe ; elle redescend, il rallume.
  - règle : Le signe de f′ gouverne les variations de f : où f′>0, f croît ; où f′<0, f décroît. On dresse le tableau de signes de f′, et le tableau de variations de f s'en déduit ; les sommets et les creux sont là où f′ change de signe.
  - formule : `f'(x)>0 \Rightarrow f \text{ croissante}`
  - pastille : Rolle démontre en 1691 qu'entre deux racines d'une fonction sa dérivée s'annule — l'ancêtre du lien entre pente nulle et sommet.
  - dessin : une courbe avec un sommet et un creux ; dessous, le tableau de signes de f′ (+ 0 − 0 +) et les flèches de variation.
  - jonction : le tableau des signes de la seconde (`boite8`) revient, appliqué à f′.
- **`pente6` · La plus grande boîte** — nature : une opération
  - résumé : Pour trouver le plus grand volume ou le moindre coût, on cherche où la pente s'annule : au sommet, f′(x)=0. C'est l'optimisation.
  - adresse : Une usine d'emballage cherche la boîte qui tient le plus avec le moins de carton : elle résout f′(x)=0, exactement comme ici.
  - règle : Optimiser, c'est chercher le maximum ou le minimum d'une grandeur qui dépend d'une variable. On l'écrit comme une fonction, on dérive, on résout f′(x)=0, et le tableau de variations dit si le point trouvé est un sommet (maximum) ou un creux (minimum).
  - formule : `f'(x)=0`
  - pastille : Kepler, devant le prix du vin de ses noces en 1613, calcule la forme de tonneau qui tient le plus (Nova stereometria doliorum, 1615) — l'optimisation avant la dérivée.
  - dessin : une feuille de carton, des carrés découpés aux coins, la boîte pliée ; à côté, la courbe V(x) avec son maximum marqué (point plein), tangente horizontale.
- **`chute6` · De plus en plus vite** — nature : un objet (une grandeur)
  - résumé : La vitesse d'une chute est la pente de la courbe position-temps ; l'accélération, la pente de la vitesse. En chute libre elle est constante : g ≈ 9,8 m/s².
  - adresse : L'accéléromètre d'un téléphone mesure l'accélération : il compte les pas, détecte une chute et sait dans quel sens tourner l'écran.
  - règle : L'accélération mesure comment la vitesse change : a = Δv/Δt, en m/s². C'est la dérivée de la vitesse, donc la pente de la pente de la position. En chute libre, sans air, elle est la même pour tous les corps : g ≈ 9,8 m/s², ce que Galilée a montré au plan incliné.
  - formule : `a=\dfrac{\mathrm{d}v}{\mathrm{d}t}=v'(t)`
  - pastille : Galilée établit que la chute est uniformément accélérée — la distance croît comme le carré du temps — dans les Discorsi (1638), après ses plans inclinés.
  - dessin : trois courbes empilées reliées par la loupe — position(t) en parabole, vitesse(t) en droite montante, accélération(t) constante ; la pente descend d'un cran à l'autre.
  - jonction : la chute du collège (le carré du temps) et le monde « pente » appliqué deux fois.

### 2.4 Les fiches (le scénario de chaque étape dans le monde « pente »)

Mêmes règles de fabrication que les premiers épisodes (`PARCOURS-OSCILLATEUR.md` § 2) : une scène est une suite de phases, le joueur avance à son rythme, une mauvaise réponse se montre par sa conséquence, chaque valeur porte son origine, chaque scène liste ce qu'elle admet, Giac tranche les unités, les noms et l'histoire arrivent à la fin.

- **`pente3`** : poser la loupe en un point ; zoomer jusqu'au droit ; lire Δy/Δx ; constater que le nombre change d'un point à l'autre ; le nommer f′(a) ; **défi** : retrouver la vitesse instantanée de `pente1` comme un nombre dérivé (jonction : la vitesse est la dérivée de la position). Origines : pente **lue** au zoom, **comparée** au taux calculé pour h petit (Giac).
- **`pente4`** : glisser la loupe, chaque pente se pose dans le repère du bas ; reconnaître la courbe des pentes ; pour f(x)=x², lire f′(x)=2x (Giac confirme) ; relier : là où f monte, f′ est au-dessus de zéro. On **admet** : f est lisse (pas de coin).
- **`pente5`** : colorier au-dessus/au-dessous de zéro sur f′ ; le tableau de variations de f se remplit sous la courbe ; marquer les points où f′ s'annule ; le tableau des signes de la seconde revient. Origine : le signe **lu** sur f′, **vérifié** par Giac sur quelques points.
- **`pente6`** : une feuille de carton, on découpe des carrés de côté x aux coins, on plie une boîte ; écrire le volume V(x) ; tracer V ; trouver le maximum par V′(x)=0 ; vérifier au tableau de variations. **Défi** : l'emballage qui minimise le carton (Kepler).
- **`chute6`** : la courbe position-temps d'une bille qui tombe (mode « deux crans ») ; sa pente = la vitesse ; la pente de la vitesse = l'accélération ; constater qu'elle est constante, g ≈ 9,8 m/s² ; relier à Galilée. Origines : position **lue**, vitesse **dérivée**, accélération **dérivée deux fois**, g **mesuré**.

### 2.5 La carte des notions

- Vérifie que chaque notion de P1 a sa **nature** dans `sortes.js` (sinon ajoute : `nombre-derive` objet, `fonction-derivee` objet, `signe-derivee` loi, `variations` loi, `optimisation` opération, `acceleration` objet). Ajouter, jamais renommer.
- Donne un **nom court** (`noms-courts.js`) aux tenons/talons des lignées touchées qui dépassent 32 signes, si l'essai en signale.
- `pente3`-`pente6` et `chute6` restent dans un parcours **en préparation** (`PARCOURS_EN_PREPARATION`) : invisibles à Côme tant que Jérôme ne les fait pas passer. Les îles La pente et La chute sont mêlées : les briques non gagnées montrent leur dos.

### 2.6 Essais, captures, journal

Les essais du monde « pente » (la pente lue = la pente calculée par Giac sur des fonctions de référence ; la tangente ; le signe) ; `brique.py` sur les cinq cartes (recto, verso, vignette, contraste, débordements) ; `parcours.test.js` étendu ; `npm test` vert. Les captures : les cinq cartes, et le monde « pente » sur `pente3` et `chute6` (le mode deux crans). **Regarde-les avant d'écrire le journal.** Journal `2026-12-17-premiere-p1.md`, PR, pas de mise en ligne. Supprime `brique-m4e` après fusion. Si la tranche ajoute un dossier `src/ateliers/mondes/pente/`, mets `ARCHITECTURE.md` à jour.

Le quatrième point de ton journal — recouper les refs de culture des deux parcours avec le catalogue du 5/12 et les univers déjà pris — te revient, tu l'as dit : fais-le dans cette tranche, et dis au journal ce que tu as gardé.

## 3. Ce qui n'est pas dans cette tranche

Le monde « roue » (il vient avec La grande roue) ; les autres tranches de première (P2…) ; la décision 1 appliquée aux cycles de physique-chimie (quand tu construiras ces étapes). Et la maquette V2-C « Aujourd'hui » : décidée (voir `V2-PLAN-DE-REFONTE.md` § 3.1), mais son chantier est plus tard dans le plan ; rien à coder ici.

## 4. Ce qui attend Jérôme

- **Valider les cinq cartes** de la dérivation sur le PC quand elles seront là.
- **Après P1** : P2 (la trigonométrie, avec le monde « roue »), ou une autre tranche de `PREMIERE.md § 3` ? Dis-le, je l'écris.
- En réserve : l'atelier des promenades (`ATELIER-DES-PROMENADES.md`, V2-J) ; Blender B3 ; les images du lot 1 ; A5 ; H2 ; la mise en ligne.

## 5. À la fin

Le bilan dans `journal/`, un commit, la PR ouverte, la rubrique « Questions à Jérôme ».
