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
5. **Vibration à l'emboîtement : oui**, même réglage que le choc de l'atelier, coupée par `prefers-reduced-motion` et le réglage du compte.
6. **Dessins : Claude dessine les SVG au cran 3 et propose les images sourcées, Jérôme choisit. Blender pour les cas qui le méritent**, proposés par Claude carte par carte : ce qui a un volume ou une matière que le trait ne dit pas, et ce qui se manipule. Règle des **trois niveaux d'une même source** (ajoutée à `AGENT-BLENDER.md`) : Blender produit un `.glb` ; l'imprimé prend une image fixe ; la carte à l'écran joue le clip exporté, au doigt ; l'atelier charge le même `.glb` dans Three.js (déjà dans le dépôt) avec Rapier pour le recalcul physique en temps réel. Pas d'Unity ni de second moteur.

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
