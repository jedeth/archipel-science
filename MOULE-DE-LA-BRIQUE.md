# Le moule de la brique : la carte refaite

*Archipel science — 15 décembre 2026, soir. Rédigé par Claude (claude.ai, projet « Archipel science ») sur la demande de Jérôme : « prépare le moule ». Il remplace le moule de `CARTES-POKEMON.md` (7 décembre) pour toutes les cartes à venir ; les 294 cartes existantes ne sont pas retouchées tant que Jérôme ne le décide pas. Le canevas qui va avec : https://claude.ai/artifact/SKwkPGPfg365pGWaAA9yW1 (six planches : recto, verso, un objet, un talon, l'écran interactif, une rangée d'album).*

> **État : décidé par Jérôme le 16 décembre 2026 (02 h), point par point : les réponses sont au § 7.** Prêt pour Claude Code, en branche, tranche par tranche (§ 9). Ce brief dit ce que la brique porte, comment elle se dessine, comment elle se joue, d'où viennent ses données, et ce qu'il faut construire pour la fabriquer.

## 1. Pourquoi refaire

La carte Pokédex (70 × 98 mm) portait une île, un dessin, un titre, une compétence, une règle, une phrase, puis depuis le 7/12 une pastille et un pont. Depuis le 10/12, une notion est une **brique** : elle a une sorte, des tenons (ce qu'elle fournit, ce qu'elle réclame), une lignée calculée, une histoire datée, des conditions expérimentales quand c'est un instrument, et depuis le 15/12 des filières où elle se retrouve. Le verso de 70 × 98 ne tient plus tout ça. Décisions de Jérôme du 15/12 : refaire le moule en profondeur, le rendre plus riche visuellement et interactif, « faire du beau travail », et changer de ton (moins d'humour, plus de références à la culture populaire et à la science réelle, pour un public de lycée).

## 2. L'idée : les bords portent les tenons

Une brique Lego se reconnaît à ses bords. Ici, **le haut de la carte porte ce qu'elle fournit, le bas ce qu'elle réclame**, dessinés comme des tenons qui dépassent de la bande de couleur de l'île. Tout le reste est au milieu. C'est le seul élément mémorable du moule ; le reste est discipliné.

- **Les tenons du haut** : ce que la brique établit, 1 à 2, avec l'unité quand il y en a une (`F = k·x · N`, `la raideur · N/m`). Pour un objet, c'est l'objet lui-même (`f′(a) · un nombre`). L'unité est en violet : c'est la forme du tenon, celle que Giac vérifie (`mksa`).
- **Les tenons du bas** : les `avant` de la notion, 1 à 3, par leur nom court. Un ✓ marque celui qu'on possède déjà.
- **Sur l'écran, un tenon se touche** : la brique voisine glisse à sa place (planche « Sur l'écran »). C'est la lignée qu'on parcourt du doigt.

## 3. Ce que la brique porte

### Le recto (la face)

| Zone | Contenu | D'où ça vient |
|---|---|---|
| bande du haut, couleur de l'île | les tenons « fournit » | `etablit` et `unites` du schéma de talon (CARTOGRAPHIE § 2.1) ; en attendant ce champ, la clé et le nom |
| ligne d'en-tête | l'île (sa couleur), le niveau en mots du Chimiodex + la classe (« Niveau 2 · première »), les étoiles (1 à 4, selon le cycle : P, C, L, U) | `catalogue.js`, `cycle` |
| le dessin, un tiers de la hauteur | au cran 3 : trait de 2,5 à 3 px, deux couleurs seulement (l'encre et la couleur de l'île, plus le violet des tenons pour les mesures), fond pâle de l'île, pas de personnage, pas de texte sauf les nombres utiles | `f` de la source, comme aujourd'hui |
| le cartouche de sorte + le titre | l'icône de la sorte (objet ■, opération ▶, loi ⇄, instrument ◎), en couleur de sorte ; le titre en gras, 26 px | `sortes.js`, `t` |
| le résumé | deux lignes au plus (160 signes) : ce que la brique dit, sans formule | nouveau champ `resume`, ou la `competence` réécrite |
| le pied | « une loi · 1678 · Robert Hooke » ; à droite, l'étape et son titre | `sorte`, `histoire.date`, `histoire.qui`, `etapes.js` |
| bande du bas | les tenons « réclame » | `avant` |

### Le verso (le dos)

Dans l'ordre, de haut en bas, chacun dans son cadre :

1. **La règle et sa formule** : la formule en italique serif (KaTeX dans le jeu), la règle à côté, 330 signes au plus. Pour un instrument : l'appareil, ce qu'il mesure, sa précision, ses conditions.
2. **La phrase** (fond jaune pâle, rubrique de la forme) : la ref de culture populaire ou l'une des neuf formes ; une carte sur trois au plus porte une ref, jamais deux fois le même univers sur un archipel, hors des univers écartés. Le ton est celui du 15/12 : Interstellar, Dr Stone, Steins;Gate, Le Problème à trois corps, et la ref « fait rire sans connaître la source » devient « éclaire sans connaître la source ».
3. **La pastille et son image** : la date en couleur de sorte, l'anecdote (280 signes au plus), l'image sourcée à gauche avec sa légende et son crédit (règle de `CADRAGE.md` § 2 : sources libres, registre des crédits, « à vérifier » tant que ce n'est pas recoupé).
4. **Le pont** (fond pâle de l'île d'en face) : « Vu des Parenthèses : … », mot pour mot une route ou un pont de `ponts.js`.
5. **Où ça sert aujourd'hui** : une ligne, l'adresse réelle de la brique (la jauge de contrainte, InSight sur Mars, le LHC, LIGO…). Nouveau champ `adresse`. Décision du 15/12 : une brique porte une adresse réelle, une grande question porte une œuvre.
6. **Le pied, en gris** : où on la retrouve (les filières, `filieres.js`), puis « réclame : … fournit : … » en toutes lettres pour l'impression.

### Les états

| État | Ce qu'on voit | Quand |
|---|---|---|
| gagnée | la brique entière, étoiles pleines | l'étape est traversée |
| à gagner | la brique entière, étoiles vides, un bouton vers l'étape | l'étape se joue, pas encore traversée |
| silhouette | la face cachée dans la rangée de l'album, le titre seul | la carte existe, l'étape est en construction ou hors niveau |
| talon | gris, trait pointillé, tenons du haut vides, phrase « cette brique existe sur la carte, mais personne ne l'a encore dessinée ; tu es à N briques d'elle » | la notion est un talon déclaré (`talons-declares.js`) ; **invisible aux enfants** sauf au bout d'une rangée qu'ils ont presque finie (décision à prendre, § 7) |

## 4. Le format

- **Imprimé : A6, 105 × 148 mm, quatre par A4** (deux fois l'aire de l'ancienne carte), recto-verso, versos en miroir sur la planche comme aujourd'hui. Corps : titre 26 px → 13 pt ; règle 12,5 px → 9 pt (le minimum lisible imprimé est 9 pt ; en dessous, couper le texte, jamais le corps).
- **Écran : la brique prend la hauteur du téléphone** (390 × 844 : les tenons sont deux boutons de 48 px, la brique entre les deux). Sur un écran large, deux briques côte à côte, recto et verso.
- **Proportions** : 105 : 148 partout (le canevas est à 4 px par millimètre : 420 × 592).

## 5. La règle de création du visuel

1. **Deux familles de caractères** : Bricolage Grotesque (titres, tenons, en-têtes, étiquettes ; graisses 600 et 800) et Literata (règle, résumé, pastille, phrase ; régulier et italique). Les deux sont libres (Google Fonts, licence OFL) ; les fichiers entrent dans `src/polices/`.
2. **Quatre couleurs par brique, jamais plus** : l'encre (#1f1d1a), le papier (#fbfaf6), la couleur de l'île (celle de `catalogue.js`) et sa version pâle, la couleur de la sorte pour le cartouche et la date. Les sortes : objet ocre #b8740f, opération sarcelle #1d7a74, loi violet #4b3f8f, instrument brique #b2402d. Le talon est gris (#eceeef, #6b6f73), pointillé.
3. **Le dessin au cran 3** : il prend un tiers du recto, dans un cadre arrondi au fond pâle de l'île. Trait de 2,5 à 3 px, bouts ronds, une seule chose dessinée (le ressort et ses masses, la courbe et sa loupe), les nombres utiles écrits en Bricolage, les mesures en violet pointillé. Pas de personnage, pas de décor, pas de dégradé, pas d'ombre.
4. **Les tenons** sont des onglets blancs à bord d'encre, coins arrondis vers l'extérieur, qui dépassent de la bande : ils doivent avoir l'air de dépasser. Le mot « fournit » / « réclame » est sur la bande, petit, à gauche ; les tenons ne portent que les noms.
5. **L'animation, sur l'écran seulement, et seulement en réponse au doigt** : retourner (un demi-tour de 400 ms autour de l'axe vertical), glisser (la brique voisine entre par le bord touché, 300 ms), emboîter (quand une carte est gagnée, elle descend dans sa rangée et le tenon du bas s'aligne sur celui de la brique d'en dessous, avec le clic du téléphone qui vibre). Rien ne bouge tout seul. `prefers-reduced-motion` coupe les trois.
6. **Accessibilité** : contraste 4,5 : 1 sur tout texte, y compris le gris du pied ; chaque dessin a son `alt` ; les tenons sont de vrais boutons ; les couleurs qui distinguent (les sortes) diffèrent aussi par leur icône.

## 6. Les données et la fabrique

La source reste `outils/ocean/sources/*.js` et la fabrique `fabriquer.mjs`. Une carte gagne les clés : `resume` (160 signes), `adresse` (140 signes), `formule` (LaTeX, facultatif), `image` (clé du registre des crédits, facultatif). Tout le reste se **calcule** : la sorte (`sortes.js`), les tenons (`avant`, et `etablit`/`unites` quand le schéma de talon sera dans les fichiers de notions), la lignée (`avantTout`), les filières (`filieres.js`), le pont (`ponts.js` ou les routes), l'état (`chantiers.js`, la progression). Les essais à écrire dans `ocean.test.js` : longueurs, quatre couleurs, un `alt` par dessin, l'image au registre, l'adresse présente sur toute carte de lycée, les tenons du bas égaux aux `avant`.

Le composant d'écran : `src/ocean/Brique.svelte` (recto/verso, les trois gestes), qui remplace le composant de carte actuel pour les cartes au nouveau moule et laisse les anciennes à l'ancien composant tant qu'elles ne sont pas refaites. La planche d'impression : `PlancheDesCartes.svelte` apprend l'A6, quatre par page.

## 7. Décisions de Jérôme (16 décembre 2026)

1. **Format : A6, quatre par A4.** Et **une même source doit savoir se rendre en petit (70 × 98) et en grand format** : le composant prend une taille, et coupe (pastille à 180 signes, filières et adresse à l'écran seulement) quand il est petit. C'est la piste pour enrichir plus tard les anciennes cartes sans les réécrire.
2. **Le nouveau moule s'applique à partir de la seconde.** Primaire et collège gardent la carte Pokédex pour l'instant ; on les reprendra au grand format plus tard, quand les animations auront été retravaillées (piste de travail, pas un chantier ouvert).
3. **Les talons : en silhouette au bout d'une rangée presque finie.** Titre et forme visibles, « tu es à N briques », on ne joue pas. Le contrôle de la carte garde sa règle (un talon n'a pas d'étape) ; c'est l'album qui le montre.
4. **Polices : Bricolage Grotesque et Literata**, rangées dans `src/polices/` (OFL).
5. **Vibration à l'emboîtement : oui**, même réglage que le choc de l'atelier, coupée par `prefers-reduced-motion` (pas de réglage du compte avant V2-F : décision du 16/12, 17 h 45).
6. **Dessins : Claude dessine les SVG au cran 3 et propose les images sourcées, Jérôme choisit. Blender pour les cas qui le méritent**, proposés par Claude carte par carte : ce qui a un volume ou une matière que le trait ne dit pas, et ce qui se manipule. Règle des **trois niveaux d'une même source** (ajoutée à `AGENT-BLENDER.md`) : Blender produit un `.glb` ; l'imprimé prend une image fixe ; la carte à l'écran joue le clip exporté, au doigt ; l'atelier charge le même `.glb` dans Three.js (déjà dans le dépôt) avec Rapier pour le recalcul physique en temps réel. Pas d'Unity ni de second moteur.
7. **Les tenons en relief** (16 décembre, 16 h 40, précisé à 17 h 45) : les deux bandes de tenons se dessinent en isométrie, en SVG, comme une vraie brique à emboîter. Les tranches font 90 unités de haut (trois faces : dessus clair, devant couleur de l'île, côté à l'ombre ; le devant occupe 55 des 90). Les tenons sont des cylindres de 110 de diamètre et 40 de haut, posés sur le dessus de la tranche du haut, à pas fixe (le premier centré à 100 du bord gauche, puis tous les 150), un par notion fournie ; les creux, de même diamètre et même pas, dans la tranche du bas, translucide à 40 %, en pointillé épais avec le fond pâle de l'île visible dedans, un par notion réclamée. Les noms sont écrits à droite, jamais sur les tenons ; « fournit » / « réclame » sur le devant, à gauche. À l'emboîtement, les creux du dessus coiffent les tenons du dessous. Arêtes nettes ; le chanfrein attend l'étape de finition. Talon et silhouette : le même relief, en gris. Tout en SVG, pas de 3D réelle : ça s'imprime, ça marche hors ligne, ça s'anime en CSS.
8. **Dans l'album d'une île mêlée** (17 h 45) : une brique non gagnée ne se montre entière (étoiles vides) que si toutes les cartes de l'île sont au nouveau moule ; sinon elle montre son dos comme les autres.

## 8. Ce qui ne change pas

Le gel des cartes jouables jusqu'à validation ; rien en ligne sans accord ; aucune carte ne porte de score ni de verrou (les étoiles comptent le niveau, pas la réussite) ; les refs ne mettent jamais de personnage au recto ; une pastille non recoupée reste marquée « à vérifier ».

## 9. Les tranches, pour Claude Code

| Tranche | Contenu | Essai |
|---|---|---|
| M0 | les polices dans `src/polices/` ; `Brique.svelte` (recto, verso, deux tailles, les quatre états) alimenté par `cartes.js` + les champs calculés (sorte, tenons, lignée, filières, pont) ; la planche A6 quatre par page | rendu des deux tailles sur une carte du lot 1 (`boite`), sans défaut de contraste ni de débordement (Playwright, comme `essais/`) |
| M1 | les trois gestes à l'écran : retourner, glisser par les tenons, emboîter (avec la vibration) ; `prefers-reduced-motion` | essais navigateur |
| M2 | la fabrique : clés `resume`, `adresse`, `formule`, `image` dans les sources ; les essais d'`ocean.test.js` (§ 6) | `npm test` |
| M3 | l'album par rangées : la lignée calculée, les silhouettes, le talon en bout de rangée presque finie | essais de la lignée sur la flèche, la chute, le son (CARTES-POKEMON § 2) |
| M4 | refaire les lots 1, 2, 3, 5 du lycée (33 cartes) au nouveau moule : résumé, adresse, dessins au cran 3 ; les images proposées à Jérôme | les essais du § 6 ; relecture par archipel |
| M5 | les cartes de première, au rythme des tranches P1 à P6 de `PREMIERE.md` | idem |

Ordre : M0 → M2 → M1 → M3 → M4, puis M5 avec la première. Les cartes du collège et du primaire ne bougent pas.

## 10. V2-B, tranches M0 et M2 : le brief pour Claude Code (16/12, 14 h)

*Après A1-A2 de la révision. Le dépôt lu à `d4a7f8a` + `usine-locale` + `revision-a1-a2`. Les noms de fichiers ci-dessous sont ceux du dépôt.*

### Ce qui existe, et qu'on ne casse pas

- `src/composants/CarteDeLOcean.svelte` : la carte actuelle (800 × 1120, unité `--u`, recto/verso/dos, retournable), nourrie par `src/ocean/cartes.js` (champs `etape ile numero niveau titre competence forme regle phrase pastille pont`) et `src/ocean/figures.js` (le dessin SVG 320 × 200), tous deux fabriqués par `outils/ocean/fabriquer.mjs` depuis `outils/ocean/sources/*.js`. **Elle reste telle quelle** : le primaire et le collège la gardent (décision 2 du § 7).
- `src/ocean/PlancheDesCartes.svelte` : l'impression, huit par A4, versos en miroir.
- `src/notions/sortes.js` : `sorteDeLaNotion(cle)` ; `src/notions/notions.js` : `avantTout`, `etapesDeLaNotion` ; `src/notions/etapes.js` : les notions de chaque étape (la première est la principale) ; `src/notions/filieres.js` (branche `premiere-et-metiers`) ; `src/notions/ponts.js` et les routes des parcours.
- `src/polices/` : Atkinson Hyperlegible et Bangers, chargées par `polices-chimiodex.css`.

### M0 : `Brique.svelte`, deux tailles, quatre états

1. **Les polices** : Bricolage Grotesque (400, 600, 800) et Literata (400, 600, italique 400), fichiers woff2 latin dans `src/polices/`, déclarées dans un `polices-brique.css` sur le modèle de `polices-chimiodex.css`, avec leur licence OFL à côté. Jamais chargées depuis Google à l'exécution : le site est hors ligne.
2. **`src/composants/Brique.svelte`**, sur le modèle de `CarteDeLOcean.svelte` (même idée d'unité `--u`, même règle « la carte garde ses couleurs », mêmes règles d'accessibilité : une carte non retournable est une image, une retournable a son bouton). Proportions **105 : 148** (A6) : 800 × 1127 en unités. Propriété `taille` ∈ {`grande`, `petite`} : la petite coupe la pastille à 180 signes et omet le pied (filières, adresse) ; la grande montre tout. Propriété `etat` ∈ {`gagnee`, `a-gagner`, `silhouette`, `talon`} (§ 3, « Les états »). Les zones, dans l'ordre du § 3 : bande du haut avec les tenons « fournit », en-tête (île, niveau, étoiles), le dessin (un tiers), le cartouche de nature + titre, le résumé, le pied, bande du bas avec les tenons « réclame » ; au verso : règle et formule, phrase, pastille et image, pont, adresse, pied gris. Les couleurs et les icônes de nature sont celles du § 5 (objet ocre, opération sarcelle, loi violet, instrument brique ; talon gris pointillé).
3. **Ce que la brique calcule** depuis une carte de `cartes.js` et la carte des notions, dans un module pur `src/ocean/brique.js` testé : la notion principale (`etapes.js`), sa **nature** (`sortes.js`), ses tenons « réclame » (les `avant` de la notion, par leur nom court : le `nom` de la notion coupé à son premier « : », 3 au plus), son tenon « fournit » (le nom de la notion ; l'unité viendra plus tard avec le schéma de talon), sa lignée (`avantTout`, réduite aux notions qui ont une étape avec carte), ses filières (`filieres.js`), son pont (le pont ou la route qui la cite, mot pour mot). Rien de tout cela n'est écrit dans les sources : il se déduit.
4. **Le mot « nature »** partout où un humain le lit (l'écran, les commentaires, les documents) ; dans le code, `sortes.js` gagne `natureDeLaNotion` et `NATURE_DE`, et garde `sorteDeLaNotion` et `SORTE_DE` en alias avec un commentaire qui dit lequel est l'ancien nom. Rien n'est renommé, on ajoute.
5. **La première brique** : La boîte noire, `boite1` (lot 1 du lycée), rendue en grande et en petite taille, recto et verso, dans les quatre états, capturée avec `regarder.py` (une page de démonstration `#brique-boite1` suffit ; elle n'entre pas dans la navigation du jeu). Regardée, corrigée : contraste 4,5 : 1 partout, rien ne déborde, les tenons tiennent sur une ligne.
6. **L'impression** : `PlancheDesCartes.svelte` apprend un second format, A6 quatre par A4, versos en miroir, choisi par carte selon son moule (`moule: "brique"` dans la source, § M2). Les cartes anciennes ne bougent pas.

### M2 : la fabrique

7. Les sources (`outils/ocean/sources/*.js`) acceptent quatre clés nouvelles, facultatives : `resume` (160 signes), `adresse` (140 signes), `formule` (LaTeX, rendu par KaTeX déjà présent), `image` (clé du registre des crédits `CREDITS-IMAGES.md`, qui gagne une colonne « clé ») ; et `moule: "brique"` pour dire qu'une carte sort au nouveau moule. `fabriquer.mjs` les porte dans `cartes.js`.
8. `ocean.test.js` (ou `fabrique.test.js`) vérifie : une carte `moule: "brique"` a un `resume` et une `adresse` ; les longueurs ; l'image, si elle est là, est au registre ; la nature de sa notion principale existe.
9. Les lots 1, 2, 3, 5 du lycée (`lycee-*.js` dans les sources) reçoivent `moule: "brique"` et un `resume` et une `adresse` pour **La boîte noire seulement** dans cette tranche (les autres en M4).

### Ce qu'on ne fait pas ici

Les gestes (retourner en animation, glisser par les tenons, emboîter avec la vibration) : M1. L'album par rangées et les silhouettes en bout de rangée : M3. Les images sourcées : la chaîne de V2-G, avec l'usine. Les cartes de première : M5.

### Le prompt (M0 + M2)

```
Lis CLAUDE.md, USINE-LOCALE.md, MOULE-DE-LA-BRIQUE.md en entier (son § 10 est la tranche), puis src/composants/CarteDeLOcean.svelte, src/ocean/cartes.js (la tête), outils/ocean/fabriquer.mjs, src/notions/sortes.js, src/ocean/PlancheDesCartes.svelte.

Objectif : le moule de la brique, tranches M0 et M2 du § 10, sur une branche brique-m0 partie de main (après fusion de usine-locale et revision-a1-a2 ; sinon partie de revision-a1-a2). Rien en ligne. CarteDeLOcean.svelte et les 353 cartes existantes ne changent pas.

M0 : les deux polices dans src/polices/ (woff2 latin, OFL à côté, jamais depuis le réseau) ; src/ocean/brique.js (logique pure : nature, tenons, lignée, filières, pont, depuis la carte des notions ; testé) ; src/composants/Brique.svelte (A6, taille grande | petite, etat gagnee | a-gagner | silhouette | talon, recto/verso, les zones et couleurs du § 3 et du § 5, accessible comme CarteDeLOcean) ; « nature » à l'écran et dans les commentaires, natureDeLaNotion et NATURE_DE ajoutés dans sortes.js avec les anciens noms en alias ; une page de démonstration #brique-boite1 hors navigation ; PlancheDesCartes.svelte apprend l'A6 quatre par page pour les cartes moule: "brique".

M2 : les clés resume, adresse, formule, image et moule dans les sources et dans fabriquer.mjs ; les essais de la fabrique ; CREDITS-IMAGES.md gagne une colonne clé ; La boîte noire (boite1) reçoit moule: "brique", un resume et une adresse (propose-les, en respectant CADRAGE.md : ce qui est admis est dit, pas de ref inventée).

Captures avec regarder.py : boite1 en grande et petite taille, recto et verso, et les états silhouette et talon ; regarde-les, corrige contraste, débordements, tenons sur deux lignes. Le texte de référence des zones est le canevas « Archipel science — le moule de la brique » : Jérôme te montrera ses planches si tu as un doute.

Puis : npm test vert, le journal (journal/2026-12-16-brique-m0-m2.md), commit, et le résumé : ce qui marche, les captures, les choix hors brief, les questions.

Règles : commentaires en français ; clés jamais renommées (ajouter, jamais renommer) ; rien depuis le réseau à l'exécution ; pas de score ni de verrou sur une brique ; les étoiles comptent le niveau, pas la réussite.
```

