# Jeu de physique — épisodes 1 à 7, et la ligne de l'eau

Application Android (APK) pour apprendre la physique en jouant. Ce dépôt contient les premiers épisodes de la zone « oscillateur harmonique » : « Le ressort de Hooke », « L'isochronisme » et « Masse et raideur ». Le cadrage complet est dans `../CADRAGE.md`.

État au 19 novembre 2026 :

| Épisode | État |
|---|---|
| 1. Le ressort de Hooke | **joué en entier et validé par Jérôme sur son téléphone**, branche `main` |
| 2. L'isochronisme | **écrit en entier**, branche `main`. Essayé par Jérôme sur son téléphone le 18 novembre 2026 ; ses retours de détail restent à préciser. |
| 3a. Masse et raideur | **écrit en entier** le 19 novembre 2026, branche `main`. Vérifié sur ordinateur (tests, épisode joué par script dans Chrome au format du téléphone). **À essayer sur le téléphone.** |
| 5a. Les deux jauges | **écrit en entier** le 20 novembre 2026. Joué par script au format du téléphone, sans erreur. **À essayer sur le téléphone.** |
| 5b. Le lanceur de billes | **écrit en entier** le 20 novembre 2026, niveau « prouver » compris. Joué par script, sans erreur. **À essayer sur le téléphone.** |
| 6a. L'horloge qui retarde | **écrit en entier** le 20 novembre 2026, preuve des triangles comprise (facultative). Joué par script au format du téléphone, sans erreur. **À essayer sur le téléphone.** |
| 6b. Le clou de Galilée | **écrit en entier** le 20 novembre 2026. Joué par script, sans erreur. **À essayer sur le téléphone.** |
| 7a. La liaison-ressort | **écrit en entier** le 20 novembre 2026, niveaux « prouver » compris. Joué par script au format du téléphone, sans erreur. **À essayer sur le téléphone.** |
| 7b. L'hydrogène lourd | **écrit en entier** le 20 novembre 2026, avec la liaison qui casse et la carte « 16 et pas 8 ». Joué par script, sans erreur. **À essayer sur le téléphone.** |
| C1. Défaire l'eau | **écrit en entier** le 20 novembre 2026, avec la paillasse 3D. Joué par script (WebGL logiciel), sans erreur. **À essayer sur le téléphone : c'est l'essai 3D.** |
| C2. Refaire l'eau | **écrit en entier** le 20 novembre 2026. Joué par script, sans erreur. **À essayer sur le téléphone.** |
| C3. La flamme qui fabrique de l'eau | **écrit en entier** le 22 novembre 2026. Joué par script, sans erreur. **À essayer sur le téléphone.** |
| C4. Pourquoi H₂O et pas HO ? | **écrit en entier** le 22 novembre 2026, épisode d'enquête. Joué par script, sans erreur. **À essayer sur le téléphone.** |
| V1. Deux horloges qui s'accordent | **écrit en entier** le 22 novembre 2026 par Claude (interface web), branche `ligne-vague` : douze écrans, de l'accroche à la porte. 552 tests, épisode joué par script au format du téléphone, sans erreur. **À essayer sur le téléphone.** Premier épisode de la ligne de la vague. |
| V2. La file de ressorts | **écrit en entier** le 22 novembre 2026 par Claude (interface web), branche `ligne-vague` : onze écrans, de l'accroche à la porte. 593 tests, épisode joué par script au format du téléphone, sans erreur. **À essayer sur le téléphone.** |
| V3. La note de la corde | **écrit en entier** le 22 novembre 2026 par Claude (interface web), branche `ligne-vague` : douze écrans, de l'accroche à la porte. 641 tests, épisode joué par script au format du téléphone, sans erreur. **À essayer sur le téléphone.** |
| V4. Le son a besoin d'air | **écrit en entier** le 22 novembre 2026 par Claude (interface web), branche `ligne-vague` : dix écrans, épisode d'enquête. 689 tests, épisode joué par script au format du téléphone, sans erreur. **À essayer sur le téléphone.** |
| V5. Deux ondes au même endroit | **écrit en entier** le 22 novembre 2026 par Claude (interface web), branche `ligne-vague` : onze écrans, de l'accroche à la porte. 745 tests, épisode joué par script au format du téléphone, sans erreur. **À essayer sur le téléphone.** |
| V6. La lumière fait des franges | **écrit en entier** le 22 novembre 2026 par Claude (interface web), branche `ligne-vague` : dix écrans, épisode d'enquête. 779 tests, épisode joué par script au format du téléphone, sans erreur. **À essayer sur le téléphone.** Dernier épisode de la ligne de la vague. |
| M1. Le carré de la diagonale | **écrit en entier** les 21 et 22 novembre 2026 par Claude (interface web), branche `ligne-mesure` : quinze écrans, de l'accroche à la porte. 321 tests, épisode joué par script au format du téléphone, sans erreur. **À essayer sur le téléphone.** Reste hors de l'épisode : le niveau « prouver ». |
| M2. L'ombre de la pyramide | **écrit en entier** le 22 novembre 2026 par Claude (interface web), branche `ligne-mesure` : douze écrans, de l'accroche à la porte. 331 tests, épisode joué par script au format du téléphone, sans erreur. **À essayer sur le téléphone.** |
| M3. La figure qui prouve | **écrit en entier** le 22 novembre 2026 par Claude (interface web), branche `ligne-mesure` : douze écrans, de l'accroche à la porte. 373 tests, épisode joué par script au format du téléphone, sans erreur. **À essayer sur le téléphone.** |
| M4. Le cône coupé | **écrit en entier** le 22 novembre 2026 par Claude (interface web), branche `ligne-mesure` : treize écrans, de l'accroche à la porte. 423 tests, épisode joué par script au format du téléphone, sans erreur. **À essayer sur le téléphone.** |
| M5. La table des cordes | **écrit en entier** le 22 novembre 2026 par Claude (interface web), branche `ligne-mesure` : onze écrans, de l'accroche à la porte. 472 tests, épisode joué par script au format du téléphone, sans erreur. **À essayer sur le téléphone.** |
| M6. La machine à prévoir | **écrit en entier** le 22 novembre 2026 par Claude (interface web), branche `ligne-mesure` : onze écrans, de l'accroche à la porte. 513 tests, épisode joué par script au format du téléphone, sans erreur. **À essayer sur le téléphone**, son compris. C'est le dernier épisode de la ligne de la mesure. |
| 4. Les lunes de Jupiter | **écrit en entier** le 20 novembre 2026, niveau « prouver » compris. Vérifié sur ordinateur : 152 tests, épisode joué en entier par script au format du téléphone, sans erreur. **À essayer sur le téléphone.** |
| 3b. Peser un astronaute | **écrit en entier** le 19 novembre 2026 par Claude, pendant que Jérôme était hors ligne (feu vert : « commence par le 3b »). Vérifié sur ordinateur : 129 tests, épisode joué en entier par script dans Chrome au format du téléphone, sans erreur. **À essayer sur le téléphone.** |

L'application s'ouvre sur **la carte** (22 novembre 2026, branche `carte`) : une île par ligne, une étape par épisode. L'appareil retient les épisodes traversés ; chaque épisode se suffit toujours et peut être joué seul. Voir la section « La carte de l'accueil ».

Ce qui manque encore : la mesure de la durée réelle des épisodes (le cadrage demande dix minutes au plus). Les deux cartes souvenirs ont leur image (voir `CREDITS-IMAGES.md`).

## Parcours analytique, station A1 (prototype) : ce qui est décidé, ce qui reste à valider

Branche `analytique-a1` (23 novembre 2026). Première station du parcours « du ressort à
Hamilton », codée pour **essayer la forme** validée par Jérôme le 22 novembre 2026 :
une page de calcul dont les lignes restent, des gestes à la main, Giac comme instrument
avec une annonce avant chaque réponse, et un témoin qui suit la règle de calcul.
Scénario : `PARCOURS-ANALYTIQUE-A1-C1.md`, section 1 (branche `conception-claude-web`).

**Comment l'ouvrir.** Par la liste des épisodes, rubrique « À l'essai », ou par l'adresse
`#a1` (et `#a1-epreuve`, `#a1-page`… pour ouvrir directement une étape).

**Où est quoi.**

| Fichier | Ce qu'il fait |
|---|---|
| `src/lib/film.js` | les calculs : le film (la vraie masse), la règle « image suivante », sa période, le pas limite, le témoin |
| `src/lib/page.js`, `src/lib/page.svelte.js` | la page de calcul : ses lignes, leur origine, la feuille du tableur, leur rangement dans l'appareil |
| `src/lib/tableur.js` | le petit tableur : lire une formule, calculer une case, recopier vers le bas |
| `src/composants/Tableur.svelte` | l'affichage du tableur : la grille, la barre, le clavier intégré |
| `src/lib/graphique.js` | les calculs d'un graphique : bornes, graduations rondes, échelle, pente d'un segment |
| `src/composants/NuageDePoints.svelte` | l'affichage du graphique : des séries de points en fonction du temps, un segment mis en avant, un trait qui suit une animation |
| `src/episodes/a1/donnees.js` | les valeurs, les questions, les textes |
| `src/episodes/a1/EpisodeA1.svelte` | le chef d'orchestre : les dix étapes, la reprise |
| `src/episodes/a1/Film.svelte`, `Defilement.svelte` | le dessin d'une image, et les boutons pour faire défiler |
| `src/episodes/a1/Page.svelte` | l'affichage de la page de calcul |
| `src/episodes/a1/Annonce.svelte` | annoncer un résultat, puis le demander à Giac |
| `src/episodes/a1/SceneMesure.svelte`, `ScenePage.svelte`, `Epreuve.svelte` | les trois étapes longues |

**Ce qui est décidé (repris des décisions validées).**
- Les dix étapes : accroche, montage, carnet, pari, mesure, page, épreuve, trouvaille, carte, porte.
- Chaque ligne de la page dit d'où elle vient : lue sur le montage, écrite par toi, rendue
  par Giac, calculée par l'application, admise.
- La page et l'étape en cours sont rangées dans l'appareil (clé `jeu-physique:page:v1:a1`).
  Si le joueur s'arrête en route, il reprend à la même étape, avec sa page.
- Les noms (dérivée, équation différentielle) n'arrivent qu'à la trouvaille ; un test le vérifie.

**Ce que j'ai décidé en codant, à valider.**
- **Le film montre la vraie masse** (5,00 ; 4,75 ; 4,03 ; 2,91 cm, lus au centième), et la
  règle ne fait que s'en approcher (4,025 pour 4,03). Le scénario donnait au film les nombres
  de la règle ; c'était une erreur du scénario, corrigée dans le document de conception.
- Une cinquième origine de ligne, « calculée par l'application », pour les répétitions d'un
  calcul que le joueur a déjà fait une fois à la main.
- **Un petit tableur** pour les trois gestes à la main (demande de Jérôme après son essai du
  23 novembre : les calculs étaient à faire à côté, sur une calculatrice). Le joueur écrit la
  formule dans une case avec le clavier intégré, cite une case en la touchant, puis recopie
  vers le bas. Une formule fausse n'est pas refusée : un diagnostic dit ce qu'elle voudrait
  dire, et la colonne « règle » peut être branchée sur le film pour le voir sur le témoin.
  Le joueur ne peut écrire que dans la colonne de la scène en cours.
- Le tableur ne connaît que les nombres, les cases, les quatre opérations, la puissance et
  les parenthèses. Une formule n'est jamais exécutée par le navigateur : elle est lue par un
  petit lecteur écrit pour cela.
- **Un graphique nourri par le tableur** (idée de Jérôme, 23 novembre). Scène 1 : les
  positions du film en fonction du temps, avec le segment qui relie l'image de la ligne
  choisie à la suivante. Scène 2 : les vitesses, avec le segment entre deux vitesses
  voisines. Scène 3 : le film et, par-dessus, la colonne de la règle (une règle fausse se
  voit avant même de la brancher). Épreuve : la masse et les images de la règle au pas
  choisi, qui arrivent au rythme de l'essai.
  - Le graphique **ne calcule pas à la place du joueur** : sous le dessin, il donne les deux
    ingrédients (« −0,25 cm en 0,05 s »), et n'écrit la pente du segment qu'une fois la case
    correspondante remplie.
  - Les points de la règle sont reliés par un trait dans l'épreuve seulement, et une note
    dit que ce trait n'est là que pour l'œil : entre deux images, la règle ne dit rien.
  - C'est un composant à part (`NuageDePoints.svelte`). Le `Graphique.svelte` de l'épisode 1
    part de zéro et ne connaît que des valeurs positives ; une dizaine de scènes s'en
    servent, je n'y ai pas touché.
  - Un bouton « Masquer le graphique » rend la place au tableur.
- Les étiquettes à composer (décision du 22 novembre) ne sont pas codées. Le tableur les
  remplace ici ; à décider pour D1, où l'on compose une fonction et non un calcul.
- Le témoin de la scène 3 se confond presque avec la masse (l'écart ne dépasse pas 0,7 mm) :
  c'est vrai, mais peu spectaculaire. C'est l'épreuve qui le fait voir, avec des pas plus grands.
- La station **n'est pas sur la carte** et **ne compte pas** dans le parcours retenu.

**Ce qui n'est pas fait.**
- Aucun essai sur un vrai téléphone, et aucun essai avec un élève.
- La reprise retient l'étape et la feuille du tableur ; l'étape « page » reprend à la première
  scène dont la case n'est pas remplie.
- Le tableur n'a pas été essayé sur un vrai téléphone : la taille des cases et du clavier
  est à juger avec les doigts.
- **La place sur un téléphone.** Avec le graphique, l'écran de 750 points de haut montre le
  graphique et six lignes du tableur ; la barre de formule et le clavier demandent de faire
  défiler, et le graphique sort alors de la vue. À juger sur un vrai téléphone : garder le
  graphique ouvert par défaut, ou le laisser fermé jusqu'à ce que le joueur le demande.
- Le graphique ne se touche pas : on choisit une image par le tableur, pas en touchant un point.
- Pas de pastille étymologique, pas d'image de carte souvenir.
- Sur un écran large, la station reste dans la colonne d'un téléphone (pas de mode à deux volets).

**Vérifications** (sur ordinateur) : `npm test` (941 tests) ; `npm run build` ;
`essais/jouer_a1.py` joue la station entière (tableur, graphique, témoin), la reprise et le
recommencement.

## Parcours analytique, stations A2 et B3 (prototypes) : ce qui est décidé, ce qui reste à valider

Branche `analytique-a2-b3` (23 novembre 2026). Deux stations de plus, demandées par Jérôme
après son essai de A1 et du graphique de la résonance : **A2 « Le mouvement deviné »** et
**B3 « Pousser au bon rythme »**. La démarche est celle qu'il a retenue : le calcul par
petits pas dans le tableur d'abord, l'outil analytique ensuite
(`PARCOURS-ANALYTIQUE-FIL-NUMERIQUE.md`, branche `conception-claude-web`).

**Comment les ouvrir.** Par la liste des épisodes, rubrique « À l'essai », ou par les
adresses `#a2` et `#b3` (et `#a2-page`, `#b3-epreuve`… pour ouvrir directement une étape).

**Où est quoi.**

| Fichier | Ce qu'il fait |
|---|---|
| `src/episodes/analytique/Station.svelte` | le cadre commun d'une station : les dix étapes, la page, la reprise, les étapes qui ne sont que du texte |
| `src/episodes/analytique/outils.js` | écrire un nombre, comparer à peu près, dire pourquoi une case n'a pas de nombre |
| `src/lib/tableur.js`, `src/composants/Tableur.svelte` | en plus : les fonctions `cos`, `sin`, `racine`, leurs touches, et une mémoire qui permet une règle recopiée sur 200 lignes |
| `src/composants/NuageDePoints.svelte` | en plus : une série peut n'être qu'une ligne (la courbe d'une formule) |
| `src/lib/film.js` | en plus : la masse lancée avec un élan |
| `src/lib/resonance.js` | la résonance : la formule (amplitude, retard, bosse) et le calcul par petits pas |
| `src/episodes/a2/` | A2 : `donnees.js`, `EpisodeA2.svelte`, `Accroche`, `SceneMesure`, `ScenePage`, `Epreuve`, `Fleches` (les flèches qui tournent) |
| `src/episodes/b3/` | B3 : `donnees.js`, `EpisodeB3.svelte`, `Accroche`, `SceneMesure`, `ScenePage`, `Epreuve`, `Montage` (le montage secoué), `TroisFleches`, `Surface` |

**Ce que j'ai décidé en codant A2, à valider.**
- **Le film montre 4,32 cm, pas 4,4 cm.** Le scénario disait « mesure : 4,4 cm ». À vingt
  images par seconde, le film montre la masse au plus loin à l'image 3 : 4,32 cm. Le vrai
  sommet (4,36 cm) tombe entre deux images. J'en ai fait le ressort de la station : le film
  et la règle le manquent, la formule le donne.
- **La règle d'abord** (scène 1), puis les flèches et trois annonces à Giac (scènes 2 et 3),
  puis la formule écrite dans le tableur (scène 4).
- **La formule est écrite sous la forme que rend Giac** : `3×cos(6,325×A2)+racine(10)×sin(6,325×A2)`.
  La forme « A cos(ωt + φ) » n'arrive qu'à la trouvaille : elle aurait demandé d'admettre
  la valeur de φ.
- **L'épreuve a changé.** Deux prévisions, chacune vérifiée sur le montage : la masse lancée
  à 30 cm/s (4,74 cm), puis une masse quatre fois plus lourde (1,99 s). Le tableau « règle
  contre formule » du scénario n'y est plus : la scène 4 le fait déjà sur le graphique.
- **L'accroche réutilise le banc de l'épisode 4** tel quel (`ep4/BancOmbre.svelte`).
- **L'accroche dit « vingt-cinq ans avant »** : 1743 vient avant 1768, le parcours les prend
  dans l'autre ordre (retouche d'histoire proposée dans le document du fil numérique).

**Ce que j'ai décidé en codant B3, à valider.**
- **B1 et B2 ne sont pas construites.** Le carnet admet ce qu'elles apportent (le frottement
  proportionnel à la vitesse, le facteur de qualité). La station se fait avec les trois
  flèches de A2, sans nombres complexes.
- **La bosse est à 6,28 rad/s, et non 6,29.** La racine de 39,5 vaut 6,2849. Les documents de
  conception l'arrondissaient mal ; ils sont corrigés. La cadence choisie pour la mesure et
  pour la feuille reste 6,29 rad/s, tout près du sommet.
- **L'accroche** : le joueur tient le support par un curseur ; la masse est calculée en
  direct, par petits pas. L'étape est finie quand la masse dépasse 3 cm (ou après 20 s).
- **La mesure** montre le mouvement déjà installé, et deux butées donnent l'amplitude. Le
  désordre du départ est montré plus tard, dans le tableur.
- **La feuille a 200 lignes.** Les deux premières images de la masse sont données (0 et
  0,05 cm). Sur ses cinquante dernières lignes, la masse va à 6,32 cm : le mouvement n'est
  pas tout à fait installé. L'application prolonge la feuille à trente secondes pour les
  points de la courbe (6,42 cm), et le dit.
- **Le curseur du frottement a huit crans**, de 0,063 à 1,265 kg/s.
- **Le second défi de l'épreuve porte sur une masse de 400 g** (relecture du 23 novembre) :
  pour 100 g, la réponse, 0,894 kg/s, vient d'être lue à la scène 4. Pour 400 g, il faut la
  prévoir par la formule : 1,79 kg/s, deux fois plus, comme la durée de l'aller-retour en A2.
- **La surface est dessinée à plat**, par un calcul de projection, comme le dessin que Jérôme
  a vu le 23 novembre. Elle n'utilise pas three.js. On la tourne du doigt, de gauche à
  droite, ou avec deux boutons.

**Ce qui vaut pour les deux.**
- A1 n'est pas passée au cadre commun : elle garde son propre chef d'orchestre. À faire un
  jour, pour n'avoir qu'un seul endroit à corriger.
- `Page`, `Annonce`, `Film` et `Defilement` sont restés dans `src/episodes/a1/` ; A2 et B3
  vont les y chercher. À ranger dans `analytique/` quand A1 passera au cadre.
- Les stations ne sont pas sur la carte et ne comptent pas dans le parcours retenu.
- **Un nom à trancher.** La clé `c1` est déjà prise par un épisode de chimie. La station
  « C1 — Deux horloges, relues » du parcours analytique devra porter une autre clé.

**Ce qui n'est pas fait.**
- Aucun essai sur un vrai téléphone, ni avec un élève. La feuille de 200 lignes, la règle de
  B3 (une trentaine de touches) et la surface sont les trois choses à juger avec les doigts.
- Les étiquettes à composer ne sont toujours pas codées.
- Pas de pastille étymologique, pas d'image de carte souvenir.
- La reprise retient l'étape, la page et la feuille. À l'intérieur de l'étape « page », elle
  reprend à la première scène dont la ligne manque ; un réglage en cours (le curseur du
  frottement, l'angle de la surface) est perdu.

**Vérifications** (sur ordinateur) : `npm test` (1015 tests) ; `npm run build` ;
`essais/jouer_a2.py` et `essais/jouer_b3.py` jouent chaque station entière, avec une
formule fausse, la reprise et le recommencement ; `essais/jouer_a1.py` passe toujours.

## La carte de l'accueil : ce qui est décidé, ce qui reste à valider

Depuis le 22 novembre 2026, le jeu s'ouvre sur une carte : une île par ligne d'épisodes, un sentier sur chaque île, une étape par épisode. La liste en colonne reste accessible par le bouton « Liste ».

**Décidé par Jérôme (22 novembre 2026)**

- La carte remplace l'accueil en colonne.
- **L'appareil retient le parcours.** Cette décision remplace celle du 18 novembre (« un accueil sans mémoire »). Un épisode est « traversé » quand le joueur arrive à sa dernière étape, la porte. Quitter en route ne compte pas.
- Un décor propre à chaque île, des sentiers qui se croisent, et les liens de la ligne de la vague.

**Ce que fait la carte**

- **L'île de l'eau a ses quatre étapes** (ajout du 22 novembre au soir, quand C3 et C4 sont arrivés sur `main`). Le sentier contourne l'étang de C1 à C3 par la droite, puis descend en zigzag jusqu'à C4 ; un chemin de traverse en fait le tour par la gauche. Un grand tour de l'étang, avec C4 au quatrième coin, ne tenait pas dans la largeur d'un téléphone. C3 et C4 se marquent « traversés » à leur porte, comme les autres. Titres avant la trouvaille : « La buée sous la casserole », « L'enquête de l'eau ». Pictogrammes : une casserole sur sa flamme, deux éprouvettes retournées.

- Trois états par épisode, ceux de `CARTE.md` : traversé (étoile, sentier doré), ouvert (cerne orange), en vue (gris). Le premier épisode de chaque île est ouvert d'emblée.
- Toucher une étape montre sa fiche : titre, début du résumé, état, bouton.
- **Les liens.** Vingt liens relient des épisodes de lignes différentes : onze viennent de `CARTE.md` (5.1 et 5.2), neuf de `LIGNE-ONDES.md` (8.1). Le onzième, 7b – C4 (« O7 – C4, la liaison que le doigt étire »), a été ajouté avec C3 et C4. Chaque étape porte une lanterne par lien. Toucher une étape trace ses liens : un arc doré si les deux épisodes sont traversés, gris sinon. La phrase d'un lien ne s'affiche qu'une fois le lien allumé ; avant, on ne lit que le titre de l'autre épisode.
- Un pion marque le dernier épisode ouvert. Sur un téléphone, la carte s'ouvre à sa hauteur.
- Sur un écran d'au moins 900 points de large, plus large que haut : les îles côte à côte, la fiche et une légende dans un volet à droite. Les épisodes, eux, restent dans la colonne du téléphone.
- La liste en colonne dit quels épisodes sont traversés, et porte le bouton « Effacer le parcours » (en deux temps).
- **L'île « Les parenthèses »** (28 novembre) : onze étapes de calcul algébrique, qui se jouent dans l'appli de la famille et non dans le jeu. Tout est dans `CARTE-MAQUETTE.md`, section 11.
- **L'île « Le poids de l'air »** (1er décembre) : douze étapes sur la pression, dessinées d'un coup. Seule la première se joue, « Le verre retourné » ; les onze autres sont « en construction » (`src/carte/chantiers.js`). Le scénario, les nombres, les sources et les choix à valider sont dans `LIGNE-AIR.md`.
- **L'océan** (1er décembre au soir) : le bouton « Océan » de la barre ouvre un écran à quatre niveaux, les mers, les archipels, les îles, la fiche d'une île. 38 îles y ont leur nom, leurs étapes et leurs cartes ; 22 d'entre elles sont « en préparation » et ne sont pas encore dessinées sur la carte. Les 106 cartes du primaire s'y gagnent en traversant leur étape. Tout est dans `OCEAN.md`.
- **Les régions et l'archipel « Les Nombres »** (2 décembre) : la carte se range par régions, avec une rangée d'onglets en haut. « Les premières îles » garde les sept îles du jeu. « Les Nombres » montre six îles nouvelles et leurs 47 étapes, toutes « en construction » : on les voit, on lit leur fiche, rien ne s'y joue. La carte dessine alors 115 étapes. Tout est dans `CARTE-MAQUETTE.md`, section 13.
- **L'archipel « Les Formes »** (2 décembre) : un troisième onglet, trois îles couleur de terre cuite, « Règle et compas », « Le plein et le creux » et « La carte au trésor », et leurs 30 étapes, toutes « en construction ». « La mesure », quatrième île de l'archipel, reste dans « Les premières îles ». Sur un téléphone, la rangée d'onglets glisse et se cale sur l'onglet choisi. La carte dessine donc 145 étapes, dont 57 se jouent. Tout est dans `CARTE-MAQUETTE.md`, section 14.
- **Les cinq premières étapes de « Les parts du gâteau »** (2 décembre au soir) : les fractions pour le primaire, de « La dernière part » à « Trois quarts de la classe ». Chaque étape suit le même chemin : une scène avec un pari, trois défis dont un piège, la trouvaille, la carte de l'océan gagnée, la porte. C'est le moule des autres îles du primaire. La carte dessine toujours 145 étapes, dont 62 se jouent. Le scénario, les nombres, les sources et les choix sont dans `LIGNE-PARTS.md`.
- **Toutes les cartes du primaire** (4 décembre) : les 22 îles qui restaient dans l'océan sont dessinées, dans douze régions nouvelles, et les 106 étapes des cartes du primaire se jouent. Cent d'entre elles passent par le moule, un écran commun qui joue une fiche écrite en texte (`MOULE.md`). La carte dessine 374 étapes, dont 162 se jouent. Tout est dans `CARTE-MAQUETTE.md`, section 16.
- **Les cartes à imprimer** (4 décembre, au soir) : une seconde page, `imprimer-les-cartes.html`, pour le parent. Il choisit une île ; ses cartes se rangent sur une feuille A4 couchée au format du Chimiodex (huit cartes de 70 × 98 mm, la feuille des versos en miroir, traits de coupe), et la fenêtre d'impression du navigateur l'enregistre en PDF. Une île à la fois : chaque jeu garde son unité. La mise en page est dans `src/imprimer/planches.js`, l'écran dans `src/imprimer/ImprimerLesCartes.svelte`. La page parent de l'appli y mène par un lien.

**La mémoire**

- Elle tient dans le stockage local du navigateur, sous la clé `jeu-physique:parcours:v1` : la liste des épisodes traversés et le dernier épisode ouvert. Rien d'autre, et rien n'est envoyé.
- Dans l'APK, elle disparaît si l'on efface les données de l'application ou si on la désinstalle. En ligne, elle est propre à chaque navigateur.
- Un seul parcours par appareil : pas de prénom, pas de compte. Trois enfants sur le même téléphone partagent la même carte.

**Choix faits sans validation, à trancher par Jérôme**

1. **Rien n'est verrouillé.** Une étape « en vue » s'ouvre quand même, par le bouton « Essayer quand même » ; la fiche dit seulement quel épisode n'a pas été traversé. `CARTE.md` prévoyait une seconde clé (réussir l'échauffement) : elle n'est pas codée.
2. Les « suites » (3b, 5b, 6b, 7b) sont de courts embranchements : la suite n'est pas nécessaire pour que l'épisode d'après s'ouvre.
3. Les chemins de traverse (boucles, chemins vers la cabane, la pyramide, le phare, l'étang) ne mènent à aucun épisode. Ils s'éclairent quand l'étape d'où ils partent est traversée. Rien dans les scénarios ne les impose.
4. Le décor : montagne, cabane et tour à horloge pour le ressort ; pyramide, colonnes et obélisque pour la mesure ; plage, phare et barque pour la vague ; étang, saules et puits pour l'eau.
5. Les phrases des liens reprennent les deux documents, à deux mots près (« la durée au carré suit la masse » pour « T² et m »).
6. Deux liens de `LIGNE-ONDES.md` sont laissés de côté : V5 – M4 (les coniques de la cuve, « à vérifier » dans le document) et V6 – O4 (Rømer : V6, tel qu'il est codé, n'en parle pas).
7. Le lien M3 – O6a de `CARTE.md` parle de « triangles semblables » ; dans le code, ces mots sont dans M2 et pas dans M3. Le lien est gardé tel quel.

**À regarder sur le téléphone**

- La carte : est-elle lisible, les étapes se touchent-elles sans se tromper de voisine ?
- Le défilement jusqu'au pion à l'ouverture, et la fiche collée en bas : gêne-t-elle ?
- La mémoire : jouer un épisode jusqu'à la porte, fermer l'application, la rouvrir.
- Les barres d'Android en haut et en bas : rien ne doit passer dessous.
- Le temps d'affichage de la carte sur un téléphone modeste (plusieurs milliers de petites formes).

**Ce qui n'est pas fait**

- La « carte de jonction » qui s'afficherait au moment où un lien s'allume. Aujourd'hui, la phrase se lit dans la fiche, sous « liens allumés ».
- La seconde clé de `CARTE.md` (l'échauffement), les calques (dates, disciplines, six systèmes).
- Un mode « tout ouvert » : il n'a plus d'objet, puisque rien n'est verrouillé.
- Les pictogrammes restent des premiers jets.

## Ligne de la vague, V1 : ce qui est décidé, ce qui reste à valider

Feu vert de Jérôme le 22 novembre 2026 : « Je veux le code pour la ligne la vague aussi ». Scénario : `../LIGNES-VAGUE-FEU-SCENARIOS.md`, section 3 (branche `conception-claude-web`), écrit le même jour à partir de `LIGNE-ONDES.md`. L'épisode est sur la branche `ligne-vague`, partie de `ligne-mesure` : un seul APK contient les deux lignes.

**Ce que joue l'épisode** (douze écrans) :

- **L'accroche** : La Haye, 1665. Le joueur écarte une masse ; l'autre, qu'il n'a pas touchée, se met à bouger. L'animation s'arrête au bout de 1,6 s, pour ne pas répondre au pari. Puis un premier avis, non jugé : qu'est-ce qui porte le mouvement d'une horloge à l'autre ?
- **Le dispositif** : d'abord sans le petit ressort (chaque masse oscille seule), puis le joueur l'accroche.
- **L'échauffement** (le composant partagé) et **le pari** : la masse de droite reste-t-elle immobile, tremble-t-elle, prend-elle tout ?
- **Le mouvement qui passe** : trois vues liées. Les deux masses ; en haut, une jauge d'énergie à trois parts, qui garde sa longueur ; en bas, l'énergie de chaque masse au cours du temps. Le joueur lit sur le graphique l'instant où tout est passé à droite : 4,2 s.
- **Les lâchers où rien ne s'échange** : le joueur place les deux masses et cherche. Il y en a deux ; le chronomètre compte alors dix allers-retours : 9,93 s du même côté, 8,89 s en sens opposés.
- **Les flèches** : trois situations à l'arrêt. La flèche du petit ressort est nulle du même côté ; elle vaut 0,02 N en sens opposés ; une masse sent alors 5 N/m.
- **La formule** : le geste est de **remplacer** k dans la formule de l'épisode 3b. Trois propositions ; Giac calcule la durée de chacune avec les unités, et le joueur la compare au chronomètre.
- **Le défi** : comprendre le va-et-vient (la façon rapide prend 0,1188 aller-retour d'avance par seconde : un aller-retour entier en 8,4 s), prévoir avec Giac ce que donne un petit ressort de 1 N/m (4,42 s), puis vérifier par l'expérience.
- **La trouvaille** (couplage, en phase, en opposition, battements), **la carte souvenir** et **la porte**, qui ouvre sur V2.

Choix de Claude, **à valider par Jérôme** (réglages dans `src/episodes/v1/donnees.js`) :

- **La jauge à trois parts.** `LIGNE-ONDES.md` prévoyait les deux jauges de l'épisode 5, une par masse. Mais le petit ressort porte jusqu'à 0,10 mJ sur 0,90 : avec deux parts, la somme ne serait pas constante. La jauge est donc une seule barre, partagée en trois couleurs.
- **« Tout le mouvement est passé »** : à 4,2 s, il reste à la masse de gauche 3 millièmes de l'énergie. C'est dit dans « ce qu'on admet ».
- **Les courbes d'énergie ondulent un peu** : le petit ressort prend et rend de l'énergie à chaque aller-retour. Elles ne sont pas lissées.
- **Le dispositif commence sans le petit ressort** : ce n'est pas dans le scénario ; cela montre d'où l'on part (deux oscillateurs qui s'ignorent) sans répondre au pari.
- **Les masses se posent par demi-centimètres**, 2 cm au plus : cela rend trouvables les deux lâchers où rien ne s'échange.
- **Les fréquences du défi ont quatre décimales** (1,0066 et 1,1254 Hz). Avec trois, leur différence ne redonnerait pas 8,4 s. Elles sont dites « allers-retours par seconde » ; le mot « fréquence » n'est pas employé.
- **Le défi a trois temps sur un seul écran** (comprendre, prévoir, vérifier) : il est long.
- **La question de l'accroche** (l'air, la barre, un hasard) trouve sa réponse sur la carte « vrai ou légende ? ».
- **Une seule carte « vrai ou légende ? »** et **une seule pastille** (« sympathie ») : je n'en ai pas vérifié d'autre.
- **La masse du lest de plomb** des horloges n'est pas donnée : la source lue écrit « 100 lbs (40 kg) », deux nombres qui ne s'accordent pas.
- **Le niveau « prouver »** n'existe pas dans cet épisode. **La carte souvenir n'a pas d'image.**

Vérifié le 22 novembre 2026 (`src/episodes/v1/histoire.js`), sur des extraits de pages trouvés par une recherche : la lettre du 26 février 1665, la demi-heure, le mot « sympathie », l'air d'abord accusé puis le support, la barre sur deux dossiers de chaises, l'expérience refaite à Georgia Tech. La pastille vient du dictionnaire de l'Académie (9e édition) : **le Trésor de la langue française n'a pas pu être ouvert ce jour-là.**

À regarder en priorité sur le téléphone :

- écarte-t-on facilement une masse du doigt ? Se pose-t-elle bien au trait de 2 cm ?
- la jauge à trois parts se lit-elle pendant que les masses bougent ?
- trouve-t-on les deux lâchers sans aide ?
- l'épisode tient-il en dix minutes ? (Les mesures de dix allers-retours prennent dix secondes chacune.)

## Ligne de la vague, V2 : ce qui est décidé, ce qui reste à valider

Feu vert de Jérôme le 22 novembre 2026 : « Je veux le code pour la ligne la vague aussi ». Scénario : `../LIGNES-VAGUE-FEU-SCENARIOS.md`, section 4 (branche `conception-claude-web`). L'épisode est sur la branche `ligne-vague`.

**Ce que joue l'épisode** (onze écrans) :

- **L'accroche** : Bâle, 1727. Le doigt tient la première masse d'une file et la secoue ; la file répond en temps réel, et la bosse s'en va.
- **Le dispositif** : un poussoir (toujours le même geste, en 2 s), deux repères à 20 cm l'un de l'autre, un chronomètre qui suit le **sommet** de la bosse. Première mesure : 1,58 s, soit 12,7 cm/s.
- **L'échauffement** (le composant partagé) et **le pari** : poussée deux fois plus fort, la bosse arrive-t-elle plus tôt ?
- **Les mesures** : trois réglages (poussée, ressorts, masses) et un tableau de cinq lignes. Poussée forte : 1,58 s encore. 16 N/m : 0,80 s. 25 g : 0,80 s. Les deux : 0,40 s. Puis la question du carré caché.
- **Les flèches** : la bosse est figée. Le joueur touche des masses ; le dessin entoure les deux voisines, marque leur milieu, trace la flèche. C'est la **règle des voisins** : chaque masse est tirée vers le milieu de ses deux voisines. Puis toutes les flèches à la fois, et trois questions.
- **La formule** : par les unités, comme dans l'épisode 3b. Quatre combinaisons de a, k et m ; Giac refuse celles qui ne donnent pas une vitesse, et dit ce qu'elles donnent. La bonne donne 12,65 cm/s : le nombre caché vaut 1. Seconde lecture : la bosse passe d'une masse à la suivante en racine de m ÷ k, soit 0,158 s.
- **Le défi** : prévoir avec Giac la durée d'un trajet de 60 cm (4,74 s), puis vérifier (4,80 s) ; trouver le ressort qui double la vitesse.
- **La trouvaille** (onde, célérité, milieu, transversale, longitudinale), où le joueur pousse la file dans les deux sens ; **la carte souvenir** ; **la porte**, qui ouvre sur V3.

Choix de Claude, **à valider par Jérôme** (réglages dans `src/episodes/v2/donnees.js`) :

- **Le poussoir.** `LIGNE-ONDES.md` disait seulement « on déplace la première ». Un essai a montré qu'une secousse brève se déforme dans la file et que son sommet prend du retard : 12,1 cm/s pour un geste d'une demi-seconde, contre 12,65 pour la formule. D'où un geste calibré de 2 s pour mesurer, et le doigt libre pour voir (l'accroche).
- **Le chronomètre suit le sommet de la bosse.** Avec un seuil fixe, une bosse plus forte arriverait « plus tôt », et le pari recevrait une réponse fausse.
- **Le défi montre un écart de 1 %** (4,80 s lues pour 4,74 prévues) et l'explique : sur un long trajet, la bosse s'étale un peu. Il n'est pas caché.
- **Le mouvement est montré en travers de la file**, avec des écarts dessinés grossis. Ce qu'on admet est dit : des ressorts déjà bien tendus tirent en proportion de l'écart en travers. Le sens « le long » est montré à la trouvaille ; le jeu y dit « dans cette file, à la même célérité ».
- **La file continue au-delà du dessin** : 60 masses calculées, 35 dessinées. Ce qui se passe au bout est gardé pour V3. Quand le doigt secoue la file (accroche), la file calculée a 200 masses, et ses masses cachées sont freinées peu à peu pour que rien ne revienne (moins de 3 % d'une bosse).
- **Les forces des flèches sont en millinewtons** (5 au plus) : le mot est écrit en toutes lettres, sans avoir été introduit.
- **La ola** sert d'image dans l'échauffement, et le bonus de la carte dit qu'elle n'est pas une file de ressorts.
- **La carte « vrai ou légende ? »** porte sur l'âge de Lagrange en 1759. Le lieu et la date de la première ola n'ont pas été vérifiés : le jeu n'en dit rien.
- **Le niveau « prouver »** n'existe pas dans cet épisode. **La carte souvenir n'a pas d'image.**

Vérifié le 22 novembre 2026 (`src/episodes/v2/histoire.js`), sur des extraits de pages trouvés par une recherche : les lettres d'octobre et de décembre 1727 et leur publication, les mémoires de Lagrange de 1759 et sa date de naissance, la ola mesurée en 2002. Pastilles : « onde » (dictionnaire de l'Académie), « célérité » (Etymonline, Wiktionnaire) ; **le Trésor de la langue française n'a pas pu être ouvert.**

À regarder en priorité sur le téléphone :

- dans l'accroche, secoue-t-on facilement le point rouge ? La file suit-elle le doigt sans à-coups ?
- voit-on bien le sommet de la bosse passer aux repères ?
- dans les flèches, touche-t-on la masse que l'on vise ? (Elles sont à 9 points l'une de l'autre.)
- l'épisode tient-il en dix minutes ? (Chaque mesure dure de 2 à 4 secondes ; celle du défi, 7.)

## Ligne de la vague, V3 : ce qui est décidé, ce qui reste à valider

Même feu vert que V2. V3 n'avait pas de scénario détaillé : il part de `LIGNE-ONDES.md`, section 6. Les choix de détail sont donc ceux de Claude, listés ici.

**Ce que joue l'épisode** (douze écrans) :

- **L'accroche** : Paris, 1636. Une corde d'un mètre, d'un gramme, tendue par 10 N. Le joueur la pince ; elle vibre, montrée cinquante fois ralentie. Premier avis, non jugé : qu'est-ce qui fixe sa note ?
- **Le dispositif** : un compteur donne le nombre d'allers-retours par seconde. Pincée doucement ou fort : 50 Hz. Le rythme ne dépend pas de l'ampleur.
- **L'échauffement** et **le pari** : pour doubler la cadence, faut-il doubler le poids, le quadrupler, ou le multiplier par huit ?
- **Les mesures** : deux réglages (le poids : 10, 20, 40 N ; un chevalet au milieu) et un tableau de quatre lignes : 50 ; 70,7 ; 100 ; 100 Hz. Puis la question du carré caché.
- **Le retour** : la file de V2, cette fois avec son bout fixé à un mur. Pari, puis la bosse revient à l'envers. C'est la porte que V2 avait laissée fermée.
- **Les fuseaux** : une main secoue le bout de la corde d'un millimètre. Le joueur règle sa cadence (20 à 170 Hz) et doit trouver les trois où la corde s'emballe : 50, 100, 150 Hz.
- **La formule** : par les unités, Giac refuse trois combinaisons de F et μ ; la bonne donne 100 m/s. À cette vitesse, une secousse fait 50 allers-retours de 2 m par seconde : c'est la cadence de la corde pincée. Puis Giac vérifie que la longueur de la vague multipliée par la cadence donne 100 m/s pour les trois lignes.
- **Le défi** : prévoir la cadence des quatre fuseaux (200 Hz, hors du curseur) et la vérifier ; calculer avec Giac le poids qui donne 150 Hz (90 N, jamais essayé), l'accrocher et pincer.
- **La trouvaille** (fréquence, hertz, longueur d'onde, nœud, ventre, onde stationnaire, harmonique, résonance) ; **la carte souvenir** ; **la porte**, qui ouvre sur V4.

Choix de Claude, **à valider par Jérôme** (réglages dans `src/episodes/v3/donnees.js`) :

- **Le ralenti de cinquante fois.** Sans lui, on ne verrait qu'un flou. Il est dit dès l'accroche. Conséquence : la corde à 150 Hz bat trois fois par seconde à l'écran.
- **Le compteur mesure « pour toi ».** Le joueur ne chronomètre rien lui-même dans cet épisode : à 50 Hz, il ne le pourrait pas. C'est dit dans « ce qu'on admet ».
- **« Hz » est écrit dès le dispositif**, lu « allers-retours par seconde » ; le mot « hertz » attend la trouvaille. C'est un écart à la règle des noms, fait pour ne pas alourdir chaque valeur.
- **L'étape du mur a été ajoutée** : `LIGNE-ONDES.md` ne la prévoyait pas. Elle répond à la porte de V2 et donne le sens de la formule : la note est le va-et-vient d'une secousse.
- **La corde secouée est montrée « mouvement installé »**, avec une perte d'énergie réglée par un seul nombre (`QUALITE = 40`). Ce nombre fixe la hauteur des ventres (25 ; 12,7 ; 8,5 mm pour un geste de 1 mm). Il n'a pas de source : c'est un choix du jeu, dit dans « ce qu'on admet ».
- **Il faut tomber juste sur la cadence** (50 et non 51) pour pouvoir la noter ; à 3 Hz près, le jeu dit « presque ». Deux boutons « − 1 » et « + 1 » complètent le curseur.
- **La formule n'est pas démontrée** : les unités donnent la combinaison, et l'aller-retour de la secousse fixe le nombre caché (1).
- **Le son** est un son simple joué par le téléphone (`m6/son.js`). À 50 Hz, un petit haut-parleur le rend très mal : c'est dit au joueur.
- **Le niveau « prouver »** n'existe pas dans cet épisode. **La carte souvenir n'a pas d'image.**

Vérifié le 22 novembre 2026 (`src/episodes/v3/histoire.js`), sur des extraits de pages trouvés par une recherche : l'Harmonie universelle de 1636 et l'exemple des dix et quarante livres ; l'expérience de Vincenzo Galilei et son Discorso de 1589 ; Sauveur, 1701, « sons harmoniques » et « nœuds » ; l'expérience de Melde (1859) ; le nom du hertz. **Non vérifié, et absent du jeu** : qui a choisi le mot « ventre » ; l'année où le hertz a reçu son nom.

À regarder en priorité sur le téléphone :

- le curseur de la cadence se règle-t-il au doigt ? Les boutons « − 1 » et « + 1 » suffisent-ils pour finir ?
- la corde ralentie se lit-elle bien, surtout à 100 et 150 Hz ?
- entend-on quelque chose quand on pince ? Faut-il garder le son ?
- l'épisode tient-il en dix minutes ? (Chaque pincement dure 4 secondes ; il y en a au moins huit. L'étape du mur en demande 11.)

## Ligne de la vague, V4 : ce qui est décidé, ce qui reste à valider

Même feu vert que V2. V4 est un **épisode d'enquête** : le joueur ne monte pas une expérience à lui, il suit celles des savants, de 1660 à 1822, et refait leurs calculs. Il part de `LIGNE-ONDES.md`, section 6.

**Ce que joue l'épisode** (dix écrans) :

- **L'accroche** : Oxford, vers 1660. Une montre sous la cloche de la pompe à air. Le joueur pompe : il reste 50, 25, 12,5 puis 6,25 % de l'air, et le tic-tac faiblit. Il laisse rentrer l'air : le tic-tac revient.
- **L'échauffement** : le bûcheron vu de loin, la seringue bouchée, le rappel de V2 et V3.
- **Newton, 1687** : par les unités, Giac refuse trois combinaisons de P et de ρ ; la bonne donne 280 m/s. Les unités ne voient pas un nombre caché : il faut une mesure.
- **Le canon, 1738** : le joueur tire le canon et regarde la méthode (la lueur tout de suite, le bruit bien après). Résultat : 333 m/s. Il manque 16 % au calcul. **Pari** : qui a tort ?
- **Laplace, 1816** : un piston enfoncé d'un dixième, lentement (+113 hPa, 20 °C) puis vite (+161 hPa, 32,6 °C). Un son comprime l'air « vite ». Giac calcule la formule réparée : 331,2 m/s. Le pari est rappelé.
- **La mesure, 1822** : Villejuif et Montlhéry, 18,612 km, 15,9 °C. Le chronomètre lit 54,6 s (trajet montré dix fois accéléré). Giac calcule la mesure (340,9 m/s), puis la formule pour l'air de cette nuit-là (340,7 m/s). Question : pourquoi tirer dans les deux sens ?
- **Le défi** : l'orage (trois vraies secondes entre l'éclair et le tonnerre : 1,02 km), puis l'écho (2 s : 340 m, et non 680).
- **La trouvaille** (son, célérité du son, écho, et un pont vers la ligne du feu) ; **la carte souvenir** ; **la porte**, qui ouvre sur V5.

Choix de Claude, **à valider par Jérôme** (réglages dans `src/episodes/v4/donnees.js`) :

- **Le tir de 1738 est montré sans aucune durée.** La distance entre les stations n'a pas pu être vérifiée (23 km ou 28,5 km selon les sources). Le chronomètre n'apparaît qu'en 1822, dont les nombres sont recoupés.
- **Le chronomètre de 1822 n'est pas tenu par le joueur.** À dix fois la vitesse réelle, deux dixièmes de seconde de réflexe feraient 2 s d'erreur : l'accord entre 340,9 et 340,7 serait noyé. Le jeu affiche la durée moyenne de 1822, et le dit.
- **La pompe retire la moitié de l'air à chaque coup**, et le tic-tac baisse comme l'air restant : deux choix du jeu, dits dans « ce qu'on admet ». La vraie loi est plus compliquée.
- **Le piston** n'était pas dans `LIGNE-ONDES.md` (qui disait seulement « comme dans une pompe à vélo »). Il rend visible « l'air résiste davantage ». Ses nombres sont ceux d'un gaz parfait, sans fuite de chaleur.
- **Le nombre 1,4 est admis**, et c'est la valeur d'aujourd'hui : celle que Laplace a utilisée en 1816 n'a pas été vérifiée.
- **Le calcul de Newton est refait avec les valeurs d'aujourd'hui** (280 m/s à 0 °C). Le sien (979 pieds anglais, 298 m/s) est cité dans « ce qu'on admet » et sur la carte.
- **Le pont vers la ligne du feu** (le son va à 68 % de la vitesse des grains de l'air) est écrit dans la trouvaille, alors que cette ligne n'est pas encore jouable.
- **Les bruits** (tic-tac, canon, tonnerre) sont fabriqués par le téléphone (`v4/sons.js`). Rien ne dépend d'eux : tout est aussi écrit.
- **Le niveau « prouver »** n'existe pas dans cet épisode. **La carte souvenir n'a pas d'image.**

Vérifié le 22 novembre 2026 (`src/episodes/v4/histoire.js`), sur des extraits de pages trouvés par une recherche : l'expérience 27 de Boyle (la montre) ; les 979 pieds de Newton et ses corrections sans fondement ; les tirs de 1738 ; la note de Laplace du 23 décembre 1816 ; les nuits de 1822 (lieux, observateurs, 18 612 m, 54,6 s, 15,9 °C, 340,89 m/s) ; Colladon et Sturm sur le lac Léman en 1826 ; l'étymologie d'« écho » (dictionnaire de l'Académie). **Le mémoire d'Arago n'a pas été lu en entier** : la distance et la durée viennent d'un sujet de baccalauréat de 2010.

À regarder en priorité sur le téléphone :

- entend-on le tic-tac faiblir ? Le coup de canon et le tonnerre passent-ils sur le haut-parleur ?
- le piston glisse-t-il bien, lentement puis d'un coup ?
- le texte est-il trop long pour un épisode d'enquête ? (Il y a peu de gestes : pomper, tirer, enfoncer.)

## Ligne de la vague, V5 : ce qui est décidé, ce qui reste à valider

Même feu vert que V2. V5 part de `LIGNE-ONDES.md`, section 6.

**Ce que joue l'épisode** (onze écrans) :

- **L'accroche** : Londres, 1802. Une cuve à ondes, vue de dessus. Une pointe : des ronds. Deux pointes : des lignes où l'eau reste presque plate. Premier avis, non jugé.
- **Le dispositif** : une salle vue de dessus. Deux haut-parleurs à 2 m l'un de l'autre jouent 440 Hz ; un micro au milieu d'un rail, à 4 m. Un seul haut-parleur : niveau 1. Les deux : niveau 2.
- **L'échauffement** et **le pari** : existe-t-il des endroits où le micro n'entend presque rien ?
- **Les relevés** : le joueur tire le micro le long du rail et note quatre endroits (fort, calme, fort, calme). Pour chacun, le jeu mesure les deux trajets et calcule leur différence : 0 ; 0,39 ; 0,77 ; 1,16 m. Un bouton fait entendre le micro.
- **Les flèches** : Giac calcule la longueur d'onde (0,773 m). Chaque onde est une flèche ; la seconde prend un retard de différence ÷ longueur d'onde, en tours. Le joueur essaie ses quatre relevés : flèches alignées, ou opposées.
- **La formule** : Giac divise chaque différence par la longueur d'onde : 0 ; 0,5 ; 1 ; 1,5. La règle se lit. Une question l'applique à une note deux fois plus aiguë.
- **Le défi** : accorder une guitare. 440 et 444 Hz : prévoir 4 battements par seconde, écouter (le téléphone joue vraiment les deux notes), puis tourner la clé jusqu'à l'accord.
- **La trouvaille** (superposition, interférence, différence de marche, phase, battements) ; **la carte souvenir** ; **la porte**, qui ouvre sur V6.

Choix de Claude, **à valider par Jérôme** (réglages dans `src/episodes/v5/donnees.js`) :

- **La cuve sert à voir, la salle à mesurer.** `LIGNE-ONDES.md` le disait déjà pour l'eau. La cuve est un calcul simple (des ronds réguliers qui s'affaiblissent), dessiné sur une toile (`<canvas>`), et non une simulation de l'eau.
- **La salle** : 2 m entre les haut-parleurs, 4 m jusqu'au rail, un rail de 6 m. Avec ces nombres, chaque moitié du rail porte exactement deux forts et deux calmes.
- **Le son s'affaiblit avec la distance** (comme l'inverse du trajet). Un calme n'est donc pas un silence parfait : niveau 0,10 au premier, 0,19 au second, pour 2 au milieu. C'est dit dans « ce qu'on admet ».
- **Les trajets sont mesurés « pour toi »**, au millimètre. Le micro se place de 2 cm en 2 cm, et un endroit se note à 2 cm de différence de trajets près : les relevés du joueur ne tombent donc pas exactement sur 0,386 m. Les rapports affichés (0,51 au lieu de 0,50) le montrent, et l'écran le dit.
- **Les murs ne renvoient aucun écho.** En vrai, ils brouilleraient tout.
- **Les deux flèches sont montrées arrêtées**, et de même longueur. Le lien avec l'épisode 4 est rappelé en une phrase (l'ombre du plot sur le disque).
- **Le défi fait entendre de vrais battements** : le téléphone joue deux notes pures ensemble. Le son du micro, lui, est fabriqué (une note dont la force suit l'aiguille).
- **Les lignes de calme sont des hyperboles** : c'est dit en bonus sur la carte, avec un renvoi à l'épisode M4. C'est un fait de géométrie, non d'histoire.
- **Le niveau « prouver »** n'existe pas dans cet épisode. **La carte souvenir n'a pas d'image.**

Vérifié le 22 novembre 2026 (`src/episodes/v5/histoire.js`), sur des extraits de pages trouvés par une recherche : les leçons de Young à la Royal Institution (1802-1803, publiées en 1807) et sa cuve à ondes ; le mot « interference » (Young, 1802) et son origine ; « phase » (dictionnaire de l'Académie) ; le brevet de Paul Lueg (1933). La façon dont Young éclairait sa cuve (une bougie sous un fond de verre) a été lue en préparant V6 ; elle est dite sur la carte souvenir.

À regarder en priorité sur le téléphone :

- la cuve est-elle fluide ? (Elle recalcule 18 700 points à chaque image.)
- tire-t-on le micro facilement ? Les deux boutons « 2 cm » suffisent-ils pour finir ?
- le son du micro est-il utile, ou gênant ? Entend-on les battements du défi ?
- l'épisode tient-il en dix minutes ? (C'est le plus long de la ligne : quatre relevés, puis quatre essais de flèches.)

## Ligne de la vague, V6 : ce qui est décidé, ce qui reste à valider

Même feu vert que V2. V6 est un **épisode d'enquête** : la lumière est-elle faite de grains, ou est-ce une onde ? Il part de `LIGNE-ONDES.md`, section 6, et clôt la ligne de la vague.

**Ce que joue l'épisode** (dix écrans) :

- **L'accroche** : grains (Newton) ou onde (Huygens) ? Le joueur regarde les deux prévisions pour un même montage, puis parie.
- **L'échauffement** : la règle de V5, le bâton et l'arbre (deux triangles de même forme), les milliardièmes de mètre.
- **Young, 24 novembre 1803** : le joueur ouvre une fente (une bande unie), puis les deux (la même bande, rayée de noir). De la lumière ajoutée à de la lumière peut faire du noir. Le pari est rappelé.
- **La mesure** : il touche deux franges brillantes ; le jeu relève leurs places sur la règle et compte les intervalles. Il en faut au moins quatre. Pas des franges : 6,5 mm.
- **Les triangles** : deux triangles de même forme donnent δ ÷ a = i ÷ D ; sur la première frange, δ = λ. Giac calcule a × i ÷ D : 650 nm.
- **Le défi** : une lampe verte de 530 nm. Prévoir le pas (Giac : 5,3 mm), allumer, mesurer. Puis une lampe blanche : des franges colorées, et un centre blanc.
- **Fresnel, 1819** : Poisson tire de la théorie un point brillant au centre de l'ombre d'un disque. Absurde ? Le joueur donne son avis, puis fait l'expérience d'Arago.
- **La trouvaille** (la lumière se comporte comme une onde, interfrange, nanomètre, diffraction) ; **la carte souvenir** ; **la porte**, laissée ouverte : si la lumière est une onde, qu'est-ce qui bouge ?

Choix de Claude, **à valider par Jérôme** (réglages dans `src/episodes/v6/donnees.js`) :

- **Les deux fentes ne sont pas l'expérience de 1803.** Ce jour-là, Young décrit une languette de carton d'un trentième de pouce, dans un rayon de soleil. Les deux fentes viennent de ses leçons de 1807. Le jeu joue la version à deux fentes (celle de `LIGNE-ONDES.md` et des salles de cours), le dit dans la consigne et dans « ce qu'on admet », et en fait sa carte « vrai ou légende ? ».
- **La formule vient des triangles, non des unités.** Les trois combinaisons de a, i et D sont toutes des longueurs : les unités ne peuvent pas les départager. `LIGNE-ONDES.md` disait déjà « par les triangles semblables ».
- **Les deux triangles n'ont « presque » la même forme** : c'est dit, avec l'ordre de grandeur (l'écran est dix mille fois plus loin que les fentes ne sont écartées).
- **Les fentes ont une largeur** (0,04 mm), pour que l'écran montre une bande et non des franges à l'infini. Ce nombre est un choix du jeu ; il n'est pas donné au joueur.
- **Quatre intervalles au moins** pour accepter une mesure : c'est une leçon de méthode, que le scénario ne prévoyait pas.
- **La lumière blanche est fabriquée avec trois couleurs** (650, 530 et 450 nm). Une vraie lumière blanche en contient une infinité : les franges seraient plus fondues.
- **Le défi et l'étape de Fresnel** s'ajoutent à l'esquisse, qui n'avait que le calcul. La lettre « i » du pas des franges n'est jamais envoyée à Giac : pour lui, c'est le nombre imaginaire.
- **Le niveau « prouver »** n'existe pas dans cet épisode. **La carte souvenir n'a pas d'image.**

Vérifié le 22 novembre 2026 (`src/episodes/v6/histoire.js`), sur des extraits de pages trouvés par une recherche : la Bakerian Lecture du 24 novembre 1803 (la languette, les franges, la lumière arrêtée d'un côté) ; les deux fentes et les longueurs d'onde de Young dans ses leçons de 1807 ; le grand prix de 1819, Poisson et Arago ; « frange » (Larousse). **Non vérifié, et absent du jeu** : les dates des livres de Newton et de Huygens.

À regarder en priorité sur le téléphone :

- voit-on bien les franges, surtout les plus pâles du bord ? Vise-t-on celle que l'on veut ?
- la figure des deux triangles se lit-elle sur un petit écran ?
- les franges colorées de la lumière blanche rendent-elles bien ?

## Ligne de la mesure, M1 (tranche 1) : ce qui est décidé, ce qui reste à valider

Feu vert de Jérôme le 21 novembre 2026 (« Ok pour m1 »), pour un essai : Claude (interface web) code sur une branche à part, Jérôme récupère la branche et fabrique l'APK. Scénario : `../LIGNE-MESURE.md`, section 3.

La branche `episode-m1` part de la branche `ligne-eau`, et non de `main` : l'épisode a besoin de l'origine « comptée », que la ligne de l'eau a ajoutée à `src/lib/valeurs.js`. **Fusionner `ligne-eau` d'abord**, ou les deux arrivent ensemble.

**Ce que joue la tranche 1** (sept écrans) :

- **L'accroche** : la tablette dessinée, quinze lignes, dont trois se touchent (lignes 1, 5 et 11). Les nombres sont redessinés en clous à partir de leur écriture en base soixante.
- **Le dispositif** : un champ de 4 carreaux sur 3 ; le doigt tend la corde d'un coin à l'autre.
- **L'échauffement** : le carré de 3 (une mauvaise réponse est montrée : les carreaux manquent ou débordent), le côté du carré de 25, puis les deux petits carrés du triangle, comptés au doigt.
- **Le pari** : moins, autant ou plus.
- **Compter** (5.1) : le grand carré penché dans son cadre de 7 sur 7. Toucher l'intérieur montre ses 13 carreaux entiers ; toucher les quatre coins donne 49 − 4 × 6 = 25.
- **La jauge et l'angle** (5.2 et 5.3) : deux barres, puis le sommet que l'on pousse de 60° à 120°.
- **Un écran « la suite arrive »**, qui dit que la fin n'est pas écrite.

Choix de Claude, **à valider par Jérôme** (réglages dans `src/episodes/m1/donnees.js`) :

- **Le grand carré, 25 carreaux, est une valeur calculée** à partir de deux valeurs comptées (le cadre, un coin). Le scénario (3.8) l'appelle « comptée » ; ici, la fiche d'origine montre l'opération.
- **La jauge est faite de deux barres couchées**, et non de deux colonnes : elles laissent plus de place au dessin sur un téléphone.
- **Trois lignes de la tablette seulement** sont traduites (celles que le scénario cite pour l'accroche) ; les douze autres sont dessinées effacées. Le bloc « ce qu'on admet » le dit.
- **Le dessin de la tablette est un schéma**, pas une image de l'objet : la photographie attend la carte souvenir, et la vérification de sa licence.
- **Un bouton de secours** (« Tendre la corde pour moi ») apparaît si le geste de la corde échoue une fois.
- **Deux boutons « Fermer de 5° » et « Ouvrir de 5° »** doublent le geste du doigt. Près de 90°, le sommet s'aimante sur l'angle droit (à 2° près).
- **Une question ferme la scène de l'angle** : « Pour quel angle les deux barres ont-elles la même longueur ? ». Elle n'est pas dans le scénario ; elle fait dire au joueur ce qu'il a vu.
- **Le titre** reste « Le carré de la diagonale » : le nom du théorème attend la trouvaille.
- **Giac ne sert pas dans cette tranche** : tout y est compté, ou calculé par l'application et annoncé.

Vérifié le 21 novembre 2026 (`src/episodes/m1/histoire.js`) : les nombres des lignes 1, 5 et 11, sur trois sources qui s'accordent.

Ce qui reste à écrire : l'expérience inverse avec trois baguettes (5.4), le découpage, la formule et ses gestes, le défi sur la tablette, la trouvaille, la carte souvenir, la porte, et le niveau « prouver ».

À regarder en priorité sur le téléphone :

- les trois lignes de la tablette se touchent-elles bien, et les clous se lisent-ils ?
- la corde du champ suit-elle le doigt, et se lâche-t-elle facilement dans l'anneau ?
- compter les carreaux en glissant : est-ce agréable, ou trop long ?
- les quatre coins du cadre se touchent-ils sans hésiter ? L'indice est-il nécessaire ?
- le point rouge se pousse-t-il bien, et l'aimant à 90° est-il gênant ?
- la durée de la tranche.

## Ligne de la mesure, M1 (seconde partie) : ce qui est décidé, ce qui reste à valider

Feu vert de Jérôme le 22 novembre 2026 : « oui, épisodes complets ». Depuis ce jour, toute la ligne M est sur **une seule branche, `ligne-mesure`**, qui part de `episode-m3` (donc de `ligne-eau`). Les branches `episode-m1`, `episode-m2` et `episode-m3` restent sur GitHub, mais ne reçoivent plus rien.

**Ce que joue la seconde partie** (neuf écrans, après « ouvrir l'angle ») :

- **Les baguettes** (phase 5.4) : 5, 12 et 13 s'assemblent en triangle, l'équerre se pose ; 4, 5 et 6, elle ne se pose pas.
- **Le découpage** (étape 6) : dans le cadre de 7 sur 7, deux triangles glissent ; ce qui reste libre passe du carré penché (25) à deux carrés (16 et 9). Un chevauchement est peint en rouge.
- **La formule** (7.1 et 7.2) : la phrase en morceaux à remettre dans l'ordre, puis les tuiles a², b², c². Giac vérifie l'égalité assemblée ; une égalité fausse est essayée sur le triangle 3, 4, 5.
- **Isoler** (7.3) : isoler c, la question du signe (Giac rend deux réponses si l'on ne dit rien de c), puis isoler b. Gestes par choix, vérifiés par Giac, avec `GestesGuides` de l'épisode 5b.
- **Si…, alors…** (7.4) : quatre morceaux, huit phrases possibles ; le joueur en trouve trois vraies ; une phrase fausse reçoit un contre-exemple déjà vu.
- **Le défi** (étape 8) : ligne 1 (119, 169 → 120), une ligne au choix (11 ou 13), la ligne 9 et son clou de trop (541 → 546,516… ; 481 → 600), puis l'écran du téléphone, avec les mesures du joueur.
- **La trouvaille**, **la carte souvenir** (Plimpton 322, YBC 7289, deux « vrai ou légende ? ») et **la porte**, vers M2.

Choix de Claude, **à valider par Jérôme** :

- **Le niveau « prouver » n'est pas dans l'épisode** (la diagonale du carré de côté 1, scénario 3.5). Le scénario propose d'en faire une carte à part (décision 8) ; l'origine « démontrée » n'existe donc pas encore dans `src/lib/valeurs.js`.
- **L'épisode dépasse sans doute dix minutes** : quinze écrans. Le scénario le craignait déjà (3.10).
- **Les baguettes se manient par leurs bouts**, le long de deux arcs en pointillés ; elles se collent au croisement. Un bouton assemble à la place du joueur.
- **Deux triangles seulement glissent** dans le découpage (les deux de droite) ; les deux autres sont fixes. Après deux essais manqués, leur place est dessinée en tirets ; un bouton montre la solution.
- **Le chevauchement est repéré par demi-carreaux** : la tache rouge est en escalier.
- **La phrase en mots dit « triangle à angle droit » et « le plus long côté »** : « rectangle » et « hypoténuse » n'arrivent qu'à la trouvaille.
- **b = c − a est montré par un calcul** (5 − 3 = 2, et non 4), et non par un dessin comme le demandait le scénario.
- **La ligne au choix du défi peut être passée.**
- **L'écran du téléphone** : le joueur tape ses deux mesures ; un bouton prend l'exemple du scénario (6,49 cm et 14,07 cm).
- **La carte souvenir n'a pas d'image** : la licence de la photographie de la tablette n'est pas vérifiée. Deux cartes « vrai ou légende ? » sur les cinq du scénario : la corde à 12 nœuds, la preuve de Garfield.
- **La porte demande un pari** à trois réponses.

Vérifié le 22 novembre 2026 (`src/episodes/m1/histoire.js`), sur des extraits de pages trouvés par une recherche : les dimensions et l'origine de Plimpton 322, l'erreur de la ligne 9 (541 pour 481) et les lignes 11 et 13, YBC 7289 et ses nombres, la preuve de Garfield (1er avril 1876), la légende de la corde à nœuds (Cantor, 1882). Les pastilles étymologiques sont celles du scénario, relevées le 19 novembre ; elles n'ont pas été relues.

Un défaut trouvé par le script, et corrigé : quand le triangle de baguettes se fermait, la consigne changeait de hauteur, le dessin sautait sous le doigt, et la baguette se décollait. Elle est maintenant lâchée dès que le triangle se ferme.

À regarder en priorité sur le téléphone :

- les bouts des baguettes se saisissent-ils, et se collent-ils au croisement sans effort ?
- les triangles du découpage se déplacent-ils bien au doigt ? La tache rouge se comprend-elle ?
- Giac répond-il assez vite à chaque « Vérifier » ?
- le clavier des nombres s'ouvre-t-il pour les deux mesures de l'écran ?
- la durée de l'épisode entier.

## Ligne de la mesure, M2 (tranche 1) : ce qui est décidé, ce qui reste à valider

Feu vert de Jérôme le 22 novembre 2026 (« je te laisse préparer l'épisode M2 sur le même modèle »). Scénario : `../LIGNE-MESURE.md`, section 4. Ce scénario donne les onze étapes en une ligne chacune, sans le détail phase par phase de M1 : le découpage en écrans est donc de Claude.

La branche `episode-m2` part de la branche `episode-m1`, qui part elle-même de `ligne-eau`. **Fusionner dans cet ordre** : `ligne-eau`, puis `episode-m1`, puis `episode-m2`. Récupérer `episode-m2` seule suffit pour essayer les deux épisodes.

**Ce que joue la tranche 1** (sept écrans) :

- **L'accroche** : la pyramide vue de côté ; trois traits se touchent (le côté de la base, une face, la hauteur). Seule la hauteur ne peut pas être suivie par une corde.
- **Le dispositif** : le Soleil se déplace au doigt sur son arc. L'ombre de la pyramide s'allonge, ou disparaît sous sa base quand le Soleil est haut. Le bâton de 2 m est dessiné à part, en grand.
- **L'échauffement** : la règle « multiplier par 3 » (un robinet), deux ombres au même instant (une mauvaise réponse est montrée : les deux rayons ne sont plus parallèles), le triangle 6, 8, 10.
- **Le pari** : à l'instant où l'ombre du bâton égale le bâton, l'ombre de la pyramide est-elle plus courte que sa hauteur, aussi longue, ou plus longue ?
- **Première méthode, « le bon moment »** : régler le Soleil sur une ombre de 2 m ; l'ombre de la pyramide mesure 31,45 m ; l'application dessine la pyramide de 31,45 m que cette mesure donnerait ; le joueur touche l'endroit d'où part l'ombre ; 115,15 + 31,45 = 146,60 m.
- **Seconde méthode, « à n'importe quelle heure »** : trois mesures à trois hauteurs du Soleil, placées sur un graphique. Comptée depuis le pied, l'ombre donne une droite qui coupe l'axe à −115,15 m ; comptée depuis le milieu de la base, la droite passe par zéro, et l'ombre de la pyramide vaut 73,3 fois celle du bâton à chaque mesure.
- **Un écran « la suite arrive »**, qui dit que la fin n'est pas écrite.

Choix de Claude, **à valider par Jérôme** (réglages dans `src/episodes/m2/donnees.js`) :

- **Le joueur règle la hauteur du Soleil, pas l'heure ni le jour** (le scénario dit « heure et jour »). L'ombre tombe toujours droit devant la pyramide ; c'est dit dans « ce qu'on admet ».
- **Le Soleil avance par sauts** : à chaque saut, l'ombre du bâton change de 10 cm (de 0,80 m à 2,80 m). Toutes les longueurs lues tombent alors juste au centimètre, et le rapport des ombres vaut 73,3 sans arrondi. Le joueur ne voit aucun angle.
- **31,45 m, et non 31,5 m** comme dans le scénario : au centimètre, l'addition tombe juste.
- **Le côté de la base vaut 230,3 m**, comme dans le scénario. La page Wikipédia lue le 22 novembre écrit 230,33 m (`histoire.js`).
- **Le décamètre est déroulé par l'application** (un bouton), et c'est annoncé. Au bon moment, l'ombre visible ne mesure que 25 unités du dessin : trop court pour un geste du doigt.
- **L'accroche dit « on raconte que »** : on ne sait pas si Thalès a fait cette mesure. Le scénario l'écrivait au présent.
- **La première question de l'échauffement est portée par une situation** (un robinet) : le scénario donnait les nombres seuls, 2 → 6, 5 → 15, 8 → ?
- **Le pari a trois réponses** (le scénario : oui ou non). La manipulation répond en deux moitiés : l'ombre qu'on voit est plus courte, l'ombre entière est aussi longue.
- **Le graphique porte l'ombre du bâton en abscisse et l'ombre de la pyramide en ordonnée.** Le scénario écrit « les points (ombre, hauteur) » ; c'est cette lecture-ci qui fait voir « la droite ne passe pas par zéro » quand on oublie la demi-base.
- **Le joueur choisit d'où il compte l'ombre** (son pied, ou le milieu de la base), et peut changer d'avis : les points glissent sur le graphique.
- **La scène s'arrête sur une question** : la pyramide est 73,3 fois plus haute que le bâton, et son ombre 73,3 fois plus longue ; « est-ce un hasard ? ». La hauteur tirée de ce rapport, et la formule, sont pour la suite.
- **Trois rayons parallèles sont dessinés** dès le dispositif. L'étape « les rayons » du scénario (les deux triangles de même forme) reste à écrire.
- **Les noms d'Hiéronyme et de Plutarque ne sont pas dits** : ils attendent la carte souvenir.
- **Giac ne sert pas dans cette tranche.**

Vérifié le 22 novembre 2026 (`src/episodes/m2/histoire.js`), sur des extraits de pages trouvés par une recherche, et non sur les pages entières : la hauteur d'origine (146,6 m) et la hauteur d'aujourd'hui (138,5 m), « la plus haute construction humaine pendant plus de 3 800 ans », le récit d'Hiéronyme chez Diogène Laërce, celui de Plutarque, les dates de Thalès.

Ce qui reste à écrire : les rayons et les deux triangles (étape 6), la formule et son geste avec Giac (étape 7), le défi (étape 8), la trouvaille et sa pastille, la carte souvenir avec les deux récits, la porte.

À regarder en priorité sur le téléphone :

- le Soleil se saisit-il bien, et le suit-on sans que la page défile ?
- le bâton « en grand », dans son cadre, se comprend-il sans explication ?
- l'ombre de 2 m se trouve-t-elle facilement, au doigt comme aux boutons ?
- l'endroit d'où part l'ombre : le joueur trouve-t-il seul, ou seulement avec le trait rouge ?
- l'écran de la seconde méthode est long (plus de deux hauteurs d'écran à la fin) : est-ce gênant ?
- le graphique qui descend sous zéro se lit-il ?
- la durée de la tranche.

## Ligne de la mesure, M2 (seconde partie) : ce qui est décidé, ce qui reste à valider

Feu vert de Jérôme le 22 novembre 2026 : « oui, épisodes complets ». Scénario : `../LIGNE-MESURE.md`, 4.1, étapes 6 à 11.

**Ce que joue la seconde partie** (six écrans, après la seconde méthode) :

- **Les rayons** (étape 6) : le triangle du bâton s'agrandit avec un curseur ; son grand côté reste sur le rayon ; agrandi 73,3 fois, il recouvre le triangle de la pyramide.
- **La formule** (étape 7) : une phrase à choisir entre trois, une formule à choisir entre trois (Giac essaie chacune sur une mesure du joueur), isoler H (un geste vérifié par Giac), puis le calcul avec ses unités : 146,60 m, à une heure quelconque.
- **Le défi** (étape 8) : un arbre de 12 m, puis « chez toi » : trois longueurs tapées par le joueur, ou un exemple.
- **La trouvaille** (rapport, proportion, quatrième proportionnelle, triangles semblables), **la carte souvenir** (les deux récits côte à côte, « on ne sait pas », un nom pour deux théorèmes, l'éclipse) et **la porte**, vers M3.

Choix de Claude, **à valider par Jérôme** :

- **La formule se choisit entre trois écritures**, au lieu de s'assembler en tuiles comme dans le scénario : des fractions en tuiles demandaient un écran à elles seules.
- **Les rayons se règlent par un curseur** (celui du navigateur), avec un bouton « agrandir jusqu'au bout ». Les longueurs affichées pendant l'agrandissement sont calculées par l'application, et c'est dit.
- **La mesure qui sert aux rayons et à la formule** est la première du joueur qui n'a pas été faite « au bon moment ».
- **Le défi « chez toi »** a un exemple (un lampadaire : bâton 1,30 m, ombres 0,65 m et 4,10 m, hauteur 8,20 m) pour les jours sans soleil.
- **La trouvaille ne dit pas « théorème de Thalès »** ; c'est la carte souvenir qui le fait, en disant que ce nom désigne un autre théorème en Allemagne et en Angleterre.
- **La carte souvenir n'a pas d'image.** Les deux récits sont résumés, non cités.
- **Corrigé dans la première partie** : la consigne du dispositif ne change plus pendant que le doigt tient le Soleil (elle changeait de hauteur, et le dessin aurait sauté sous le doigt).

Vérifié le 22 novembre 2026 (`src/episodes/m2/histoire.js`), sur des extraits de pages trouvés par une recherche : le « théorème de Thalès » des pays de langue anglaise et de l'Allemagne (l'angle inscrit dans un demi-cercle), l'éclipse du 28 mai 585 avant notre ère chez Hérodote. La pastille « proportion » est celle du scénario, relevée le 19 novembre.

À regarder en priorité sur le téléphone :

- le curseur d'agrandissement se règle-t-il bien au doigt ? S'arrête-t-il sur 73,3 ?
- les trois cases du défi tiennent-elles sur la largeur, clavier ouvert ?
- la durée de l'épisode entier.

## Ligne de la mesure, M3 (tranche 1) : ce qui est décidé, ce qui reste à valider

Feu vert de Jérôme le 22 novembre 2026 (« je te laisse préparer tous les épisodes de la ligne M, je testerai après »). Scénario : `../LIGNE-MESURE.md`, section 5. La branche `episode-m3` part de `episode-m2`.

**Ce que joue la tranche 1** (six écrans) :

- **L'accroche** : le joueur essaie le théorème de M1 sur d'autres triangles à côtés entiers (5-12-13, 8-15-17…). Chaque essai réussit. Après trois essais : « dix essais, cent, un million : est-ce une preuve ? ».
- **Le dispositif** : la règle et le compas. Le joueur refait la première construction des *Éléments* (livre I, proposition 1) : deux cercles, un triangle aux trois côtés égaux, sans rien mesurer.
- **L'échauffement** : le triangle dont le sommet glisse sur une parallèle (le joueur le fait glisser ; l'aire ne change pas), la somme des angles, une règle de trois.
- **Le pari** : le joueur place les points 2 à 5 sur un cercle ; l'application colorie et compte les régions pour lui : 1, 2, 4, 8, 16. Avec un sixième point ?
- **Les régions du sixième point** : le joueur colorie les régions une à une ; une rangée de 32 cases se remplit ; il y en a 31, la dernière case reste vide.
- **Un écran « la suite arrive »**.

Choix de Claude, **à valider par Jérôme** (réglages dans `src/episodes/m3/donnees.js`) :

- **La tranche s'arrête au milieu de la manipulation** : la preuve d'Euclide en trois gestes (glisser, tourner, glisser) n'est pas écrite. Elle va avec « les pas de la preuve » et leurs tuiles.
- **Les six emplacements des points sont fixés par l'application** (angles 47°, 93°, 152°, 209°, 269°, 322°), choisis pour que trois cordes ne se croisent jamais au même endroit et que la plus petite région reste touchable. Le joueur « place » un point en touchant un anneau. Six points placés régulièrement ne donneraient que 30 régions (un test le vérifie).
- **Un bouton colorie une région à la demande** (« je n'en trouve plus ») : les plus petites sont étroites pour un doigt. La fiche d'origine dit alors combien l'application en a colorié.
- **Le pari propose 30, 31 ou 32.**
- **L'accroche est un geste** (essayer des triangles) ; le scénario la donnait en récit. Le surnom « la chaise de la mariée » n'y est pas : il attend la preuve.
- **Le dispositif est une construction entière**, alors que le scénario ne demandait qu'une feuille et deux outils.
- **L'origine « démontrée » n'apparaît pas encore** : dans cette tranche, tout est compté. Elle demandera une sixième origine dans `src/lib/valeurs.js`.
- **Giac ne sert pas dans cette tranche.**

Vérifié le 22 novembre 2026 (`src/episodes/m3/histoire.js`), sur des extraits de pages trouvés par une recherche : treize livres, vers 300 avant notre ère à Alexandrie, 465 propositions (une autre source dit « environ 467 »), I.1, I.47 et I.48, « on sait peu de chose d'Euclide ».

Ce qui reste à écrire : la preuve en trois gestes, les pas de la preuve, la formule (développer, avec Giac), le défi (l'angle droit sans équerre), la trouvaille, la carte souvenir, la porte.

À regarder en priorité sur le téléphone :

- les anneaux bleus (les points à placer, A et B, les croisements) se touchent-ils du premier coup ?
- colorier 31 régions : est-ce un plaisir ou une corvée ? Les petites régions se touchent-elles ?
- le sommet du triangle glisse-t-il sans que la page défile ?
- la durée de la tranche.

## Ligne de la mesure, M3 (seconde partie) : ce qui est décidé, ce qui reste à valider

Feu vert de Jérôme le 22 novembre 2026 : « oui, épisodes complets ». Scénario : `../LIGNE-MESURE.md`, 5.1, étapes 5 à 11.

**Ce que joue la seconde partie** (sept écrans, après les 31 régions) :

- **Les trois gestes d'Euclide** (fin de l'étape 5) : le joueur tire un point rouge pour glisser le carré bleu en parallélogramme, le tourner d'un quart de tour, le glisser dans le rectangle sous le grand côté. L'aire de la pièce est affichée à chaque instant : elle ne bouge pas. L'application rejoue les trois gestes pour l'autre carré, puis sur deux autres triangles (2 et 5 ; 4 et 4).
- **Les pas de la preuve** (étape 6) : trois pas, rouges tant qu'ils n'ont pas leur raison. Trois tuiles : « même base, même hauteur », « deux côtés égaux, et le même angle entre eux », et « ça se voit sur le dessin », que le jeu refuse en rappelant le cercle.
- **La formule** (étape 7) : le cadre de M1, l'aire d'un triangle à choisir, puis deux gestes vérifiés par Giac (développer, retrancher 2ab). Giac refait enfin le calcul d'une traite.
- **Le défi** (étape 8) : un segment, un point libre ; trouver quatre endroits où l'angle est droit. Le demi-cercle n'est pas dessiné : ce sont les marques du joueur qui le font apparaître. Puis « chez toi », et la méthode des deux cordes.
- **La trouvaille** (conjecture, démonstration, théorème, axiomes, réciproque), **la carte souvenir** (les Éléments, l'édition de 1482, les surnoms de la figure, la « voie royale », un bœuf pour deux théorèmes) et **la porte**, vers M4.

Choix de Claude, **à valider par Jérôme** :

- **L'origine « démontrée » n'existe pas dans le code.** Le scénario (5.2) en fait le cœur de l'épisode. Ici, les pas passent du rouge au vert, et la trouvaille nomme la démonstration ; mais `src/lib/valeurs.js` n'a toujours que quatre origines. L'ajouter touche tous les épisodes : c'est une décision à prendre à part.
- **Le joueur ne fait les trois gestes que sur un carré** ; l'application fait l'autre, et les autres triangles. Faire les six gestes au doigt aurait doublé la durée.
- **Le mot « conjecture » est ajouté à la trouvaille** ; il n'est pas dans la liste du scénario. Le mot « postulat » y est, « définition » et « proposition » n'ont pas d'encadré.
- **Les cinq demandes d'Euclide** sont dites en mots simples dans le bloc « ce que la preuve admet » ; la cinquième est donnée sous sa forme moderne (une seule parallèle par un point). Savoir de cours, non relu sur une source.
- **Le bloc des admis dit aussi** que les deux raisons des tuiles sont établies plus tôt chez Euclide et ne sont pas prouvées dans l'épisode : la preuve du jeu n'est donc complète qu'à partir de ces deux résultats.
- **La réciproque (I.48)** n'est pas démontrée dans l'épisode : la trouvaille la nomme, sans plus.
- **La formule** suit le cadre aux quatre triangles (le premier calcul du scénario). Le second, avec le petit carré central, n'y est pas.
- **Le défi** ne garde que le compas (le demi-cercle) et les deux cordes du Mozambique. La méthode des Kwakiutl n'y est pas : je ne l'ai pas relue.
- **La porte** dit « quelques dizaines d'années avant lui » là où le scénario dit « cent ans » : les dates lues pour Ménechme (vers 380-320 avant notre ère) et pour Euclide (vers 300) ne donnent pas un siècle.
- **La « voie royale »** : le jeu écrit que Proclus raconte l'histoire « plus de six siècles » après Euclide, comme la source lue ; le scénario disait sept.
- **Non repris du scénario** : la phrase de Proclus sur l'auteur des Éléments (non relue), les « six systèmes » (5.4), la jonction avec le pendule (5.3).
- **La carte souvenir n'a pas d'image.**

Vérifié le 22 novembre 2026 (`src/episodes/m3/histoire.js`), sur des extraits de pages trouvés par une recherche : l'édition de Ratdolt (Venise, mai 1482, plus de quatre cents figures), « plus de mille éditions », les surnoms de la figure, la « voie royale » chez Proclus et chez Stobée, le bœuf de Thalès chez Diogène Laërce, les deux cordes selon Gerdes. Les trois pastilles sont celles du scénario, relevées le 19 novembre.

À regarder en priorité sur le téléphone :

- le point rouge se saisit-il bien ? Le quart de tour se fait-il d'un seul mouvement du doigt ?
- dans le défi, le point se pose-t-il sur le demi-cercle sans effort, ou faut-il chercher au millimètre ? (réglage : `TOLERANCE_DU_DEFI`)
- la durée de l'épisode entier : douze écrans, sans doute plus de dix minutes.

## Ligne de la mesure, M4 : ce qui est décidé, ce qui reste à valider

Feu vert de Jérôme le 22 novembre 2026 : « oui, épisodes complets ». Scénario : `../LIGNE-MESURE.md`, section 6. L'épisode est sur la branche `ligne-mesure`.

**Ce que joue l'épisode** (treize écrans) :

- **L'accroche** : trois mots du livre d'Apollonius, qui sont aussi des mots de tous les jours. Un premier avis, non jugé ; la réponse est sur la carte souvenir.
- **Le dispositif** : une lampe, un mur, deux vues côte à côte (de profil, et le mur de face). Le joueur allume, approche, éloigne : la tache reste ronde.
- **L'échauffement** (le composant partagé de la ligne de l'eau) et **le pari** : combien de sortes de courbes ?
- **La lampe** : le joueur penche la lampe, de 5° en 5° ou degré par degré. Une valeur dit à quelle hauteur finit la tache : 2 m, 11 m, 57 m… À 65°, le bord du haut du faisceau est parallèle au mur, et la tache ne se referme plus.
- **La ficelle** : une punaise, une droite, une règle qui glisse, une ficelle. Le crayon trace la courbe.
- **Redresser** : trois points relevés ; avec x en bas ils ne sont pas alignés, avec x × x ils le sont.
- **Les deux distances** : un point libre ; sur la courbe les deux longueurs sont égales, au-dessus la punaise est plus près, en dessous c'est la droite.
- **La formule** : trois écritures, essayées par Giac sur les trois points ; puis Giac compare les deux distances pour tous les points à la fois ; puis deux gestes pour isoler x.
- **Le défi** : le réflecteur d'un phare, vu en coupe. Le joueur déplace l'ampoule et voit les rayons rebondir ; à 5 cm du fond seulement, ils repartent parallèles. Puis le calcul (Giac, avec ses unités), une antenne, et « chez toi ».
- **La trouvaille**, **la carte souvenir** et **la porte**, vers M5.

Choix de Claude, **à valider par Jérôme** (réglages dans `src/episodes/m4/donnees.js`) :

- **Le faisceau s'ouvre de 25°** de chaque côté de son axe ; la tache cesse donc de se refermer à 65°. La lampe est à 1 m du mur. Ce sont mes choix.
- **Les rayons du défi ne sont pas dans le scénario.** Il demandait seulement le calcul. J'ai ajouté le réglage de l'ampoule, pour que la mauvaise place se voie par sa conséquence. Cela repose sur une loi admise : la lumière rebondit sur un miroir avec le même angle qu'à l'arrivée.
- **Giac compare les carrés des deux distances**, et non les distances : l'écriture du scénario (avec `assume` et une racine carrée) n'a pas été essayée ; celle-ci rend `0` sans condition. C'est dit dans le bloc des admis.
- **Le geste qui isole f** (pour le défi) part de l'égalité intermédiaire du geste qui isole x.
- **Que la tache à 65° et la courbe à la ficelle soient la même courbe est admis**, et c'est dit deux fois. Les sphères de Dandelin ne sont pas citées (date non vérifiée).
- **La trouvaille dit que le rond est une ellipse particulière.**
- **Qui a donné les trois noms ?** Le scénario (6.4) dit « probablement Apollonius, selon Toomer ». Ce que j'ai lu le 22 novembre va dans l'autre sens : l'archive MacTutor rapporte que Toomer tient « parabole » et « hyperbole » pour plus anciens qu'Apollonius. La carte dit donc : « on les attribue d'ordinaire à Apollonius ; un historien pense que deux d'entre eux sont plus anciens ; la question reste ouverte ». L'accroche évite de dire qu'il les a donnés. **À trancher.**
- **Non repris du scénario** : Galilée et les projectiles (date à vérifier), les jonctions avec l'oscillateur (6.3), la nuance sur la naissance des coniques (décision 14) : la carte dit seulement que Ménechme les aurait trouvées en cherchant à doubler un cube.
- **La carte souvenir n'a pas d'image.**

**Essai : la lampe et le mur en volume (22 novembre 2026, branche `essai-volume-m4`)**

Demande de Jérôme, après la carte : essayer le rendu en trois dimensions sur une simulation. Il a choisi M4.

- Au-dessus du dessin de la lampe, deux boutons : « Deux vues » (le dessin d'origine, montré d'abord) et « En volume ». Les étapes du dispositif et de la lampe s'en servent. Rien d'autre ne change dans l'épisode.
- En volume : la lampe, son faisceau entier (un cône de lumière), le mur qui le coupe, la tache. Trois boutons mènent à trois points de vue : « De profil » et « De face », qui sont les deux vues du dessin d'origine, et « De trois quarts ». Glisser le doigt de gauche à droite fait tourner autour de la scène ; de haut en bas, la page défile comme d'habitude.
- À 65°, le bord du haut du faisceau est une tige rouge qui monte le long du mur sans le toucher.
- La lumière est coupée à 4 m, la hauteur du morceau de mur montré : sinon on croirait la voir passer par-dessus le mur.
- La caméra ne passe pas derrière le mur.
- Si l'appareil ne sait pas dessiner en 3D, le jeu revient aux deux vues et le dit.
- Le choix du joueur tient d'une étape à l'autre, pas d'une partie à l'autre.

Choix de Claude, **à valider par Jérôme** : les deux vues restent le dessin de départ, parce que c'est là que les hauteurs se lisent ; la vue en volume sert à comprendre. Un quadrillage au sol et un pied sous la lampe ont été ajoutés pour donner la profondeur : ils ne sont pas dans le dessin d'origine.

À regarder sur le téléphone : la fluidité quand on tourne et quand on penche la lampe ; le doigt qui glisse sur le dessin gêne-t-il le défilement de la page ; les trois petites étiquettes « 1 m », « 2 m », « 3 m » restent-elles lisibles ; et surtout : comprend-on mieux, ou est-ce seulement plus joli ?

Vérifié sur ordinateur : `essais/jouer_m4_volume.py` (22 vérifications, et des photos à regarder), `jouer_m4.py` inchangé. La 3D y est dessinée par logiciel ; rien ne dit encore ce qu'elle donne sur un téléphone.

Vérifié le 22 novembre 2026 (`src/episodes/m4/histoire.js`), sur des extraits de pages trouvés par une recherche : les dates d'Apollonius et son surnom, les huit livres et leur transmission, les anciens noms des trois courbes (encore employés par Archimède), l'application des aires, Ménechme. Les trois pastilles et « parabole / parole » sont celles du scénario, relevées le 19 novembre.

À regarder en priorité sur le téléphone :

- le curseur de la lampe : arrive-t-on à s'arrêter sur 65° ? (les boutons « + 1° » et « − 1° » sont là pour cela) ;
- la règle de la ficelle suit-elle bien le doigt d'un bord à l'autre ?
- dans les deux distances, le point se pose-t-il sur la courbe sans effort ? (réglage : `PRISE_DE_LA_COURBE`) ;
- la durée : treize écrans, sans doute plus de dix minutes.

## Ligne de la mesure, M5 : ce qui est décidé, ce qui reste à valider

Feu vert de Jérôme le 22 novembre 2026 : « oui, épisodes complets ». Scénario : `../LIGNE-MESURE.md`, section 7. L'épisode est sur la branche `ligne-mesure`.

**Ce que joue l'épisode** (onze écrans) :

- **L'accroche** : la Terre et la Lune à l'échelle de leur distance ; où Hipparque place la Lune, et la valeur d'aujourd'hui.
- **Le dispositif** : un cercle, deux rayons, une corde. Le joueur ouvre l'angle jusqu'au demi-tour, du doigt ou par boutons, de 7,5° en 7,5°.
- **L'échauffement** (le composant partagé) et **le pari** : si l'angle double, la corde double-t-elle ?
- **La table** : le joueur relève les cordes de 30°, 60° et 120°. À côté de chaque corde, la table écrit le double de la corde de l'angle moitié : 3 559,3 contre 3 438,0, puis 6 876,0 contre 5 954,8. L'application remplit ensuite les vingt-quatre lignes et trace le graphique, qui se courbe.
- **La demi-corde** : le rayon qui passe par le milieu de la corde découpe un triangle à angle droit. Le joueur change l'angle, puis le cercle (rayon 3438 ou 60) : le rapport « demi-corde ÷ rayon » ne bouge pas. Puis les deux autres rapports.
- **La formule** : Giac recalcule une ligne de la table avec la formule de la corde ; puis un geste isole h dans le triangle de visée.
- **Le défi** : un arbre à 20 m. Le joueur lève sa ligne de visée jusqu'à la cime (35°), fait calculer 14,00 m, et voit que l'arbre calculé est trop court : la visée part des yeux. Puis « chez toi », avec trois cases à remplir ou un exemple.
- **La trouvaille**, **la carte souvenir** et **la porte**, vers M6.

Choix de Claude, **à valider par Jérôme** (réglages dans `src/episodes/m5/donnees.js`) :

- **La distance de la Lune : « entre 62 et 73 rayons terrestres », et non « entre 59 et 67 »** comme dans le scénario. Les sources lues le 22 novembre donnent 62 à 73 (NASA, d'après Pannekoek), ou 62 au plus près et 67 1/3 en moyenne (Ptolémée et Pappus). Le livre d'Hipparque est perdu ; le bloc des admis le dit. **À trancher.**
- **Les touches sin et tan sont écrites dans la formule, avant la trouvaille.** La règle veut que les noms viennent à la fin ; mais une formule doit bien écrire ces rapports. Le jeu les présente comme des touches de calculatrice, et garde les noms entiers et leur histoire pour la trouvaille. Avant la formule, on dit « en face ÷ grand côté », « à côté ÷ grand côté », « en face ÷ à côté ».
- **Le joueur ne relève que trois lignes** de la table (30°, 60°, 120°) ; l'application remplit le reste. Vingt-quatre lignes au doigt auraient pris tout l'épisode.
- **Le rayon de 3438 est gardé, sans unité affichée.** Le bloc des admis dit d'où il vient. Il est discuté par certains historiens : le jeu dit « table reconstituée ».
- **Le cercle de rayon 60** (celui de Ptolémée) sert de second cercle dans la demi-corde, et revient dans le bonus de la carte.
- **L'arbre mesure 15,50 m** : 14 m au-dessus des yeux, plus 1,50 m. Le scénario disait « 14,0 m » ; l'oubli des yeux y était une nuance (7.4), j'en ai fait le cœur du défi.
- **Le téléphone tenu comme un viseur** (décision 12) n'est pas fait : il faudrait lire les capteurs de l'appareil, et demander une permission.
- **Le niveau « prouver »** (7.3) et la jonction avec l'épisode 4 (7.4) ne sont pas dans l'épisode.
- **Le bonus de la carte** (60 × √2 = 84 ; 51 ; 10, les chiffres de la tablette de M1) est un calcul, vérifié par les tests ; je n'ai pas relu la valeur dans la table de Ptolémée elle-même.
- **La carte souvenir n'a pas d'image.**

Vérifié le 22 novembre 2026 (`src/episodes/m5/histoire.js`), sur des extraits de pages trouvés par une recherche : la vie d'Hipparque, ses 850 étoiles, son seul livre conservé, la table reconstituée (7,5°, 3438), la table de Ptolémée, l'histoire du mot « sinus » et ses deux attributions, Gunter (1620) et Fincke (1583). Les pastilles « trigonométrie » et « sinus » sont celles du scénario, relevées le 19 novembre.

À regarder en priorité sur le téléphone :

- le point rouge du cercle se tire-t-il bien, et s'arrête-t-il sur les angles voulus ?
- les trois cases du défi tiennent-elles sur la largeur, clavier ouvert ?
- la demi-corde est le plus long des écrans : est-il lisible sans trop faire défiler ?

## Ligne de la mesure, M6 : ce qui est décidé, ce qui reste à valider

Feu vert de Jérôme le 22 novembre 2026 : « oui, épisodes complets ». Scénario : `../LIGNE-MESURE.md`, section 8. L'épisode est sur la branche `ligne-mesure`. **Avec lui, la ligne de la mesure est écrite en entier : M1 à M6.**

**Ce que joue l'épisode** (onze écrans) :

- **L'accroche** : le joueur tire une corde du doigt et lui donne une forme. Puis un premier avis, non jugé : y a-t-il une formule pour n'importe quel dessin ?
- **Le dispositif** : un monocorde. Le joueur pince la corde, **entend la note** (le téléphone joue un son à la bonne fréquence) et lit la fréquence, mesurée pour lui.
- **L'échauffement** (le composant partagé) et **le pari** : chevalet au milieu, la note monte-t-elle ?
- **Les mesures** : le joueur déplace le chevalet et pince ; chaque pincement ajoute une ligne à son tableau. Puis le graphique : la fréquence en face de L se courbe ; en face de 1 ÷ L, elle s'aligne avec zéro.
- **Les formes superposées** : la corde pincée au tiers est un triangle. Le joueur ajoute des formes simples une à une ; leur somme s'approche du triangle. La forme numéro 3 a une part nulle. Chaque forme ajoutée fait entendre sa note.
- **La formule** : Giac calcule la vitesse sur la corde (143 m/s, avec ses unités). La règle devient une machine, f(L) : le joueur y entre une longueur jamais mesurée, la machine prévoit, le monocorde vérifie. Puis trois gestes isolent la tension T, que Giac calcule (102,2 N).
- **Le défi** : le manche d'une guitare. Trouver 220 Hz au doigt ; retourner la machine (deux gestes) ; faire calculer la place de 165 Hz et vérifier. Puis « chez toi » : un élastique, une boîte, une règle.
- **La trouvaille**, **la carte souvenir** et **la porte**, qui reste fermée : c'est celle du calcul différentiel.

Choix de Claude, **à valider par Jérôme** (réglages dans `src/episodes/m6/donnees.js`) :

- **Le son.** Le téléphone joue un son simple à la fréquence mesurée (`src/episodes/m6/son.js`). Ce n'était pas dans le scénario, qui parle seulement d'une fréquence « mesurée pour le joueur ». Le son n'a été vérifié que par l'absence d'erreur dans le script : **je ne l'ai pas entendu.** Si le téléphone le refuse, le jeu continue sans lui.
- **La masse par mètre de la corde : 5 g.** Le scénario ne donne pas ce nombre ; il fallait en choisir un pour calculer la tension. C'est un ordre de grandeur plausible, que je n'ai pas vérifié sur une source.
- **La formule arrive en deux temps** : d'abord f = v ÷ (2L), tirée de la droite ; ensuite la formule entière avec T et μ, qui est admise.
- **La citation d'Euler est remplacée par une paraphrase.** Le scénario donne sa phrase de 1748 entre guillemets ; je l'ai lue dans une traduction anglaise récente, et j'ai préféré dire l'idée avec nos mots, sans guillemets.
- **« Tout à fait charmé »** (la lettre de 1746) n'est pas cité : je n'ai pas relu cette phrase.
- **La date du mémoire de d'Alembert** : le jeu dit seulement « le volume de l'Académie de Berlin pour l'année 1747 ». Les sources lues donnent 1749 ou 1750 pour l'impression ; le jeu n'en dit rien.
- **La dispute entre d'Alembert, Euler et Daniel Bernoulli** est le bonus de la carte : c'est la réponse à la question de l'accroche. Elle est racontée en trois phrases, sans dates.
- **Dirichlet (1837)** n'est pas dans la carte : la date n'a pas été relue.
- **L'hypothèse d'une erreur de copie** pour les marteaux de Pythagore n'est pas reprise (non relue).
- **Le niveau « prouver »** (8.3) et les jonctions avec l'oscillateur (8.4) ne sont pas dans l'épisode.
- **La porte ne mène à aucun épisode** : elle dit que la ligne s'arrête là.
- **La carte souvenir n'a pas d'image.**

Vérifié le 22 novembre 2026 (`src/episodes/m6/histoire.js`), sur des extraits de pages trouvés par une recherche : la lettre du 2 octobre 1746 et sa redécouverte (Hug et Steiner, 2015), le mémoire de d'Alembert, la définition d'Euler en 1748 et le mot « fonction » chez Leibniz en 1673, la loi de Mersenne (1636), la légende des marteaux chez Nicomaque. Les pastilles « fonction » et « algèbre » sont celles du scénario, relevées le 19 novembre.

**Corrigé dans M3, M4 et M5 au passage** : sur un ordinateur, un glissement à la souris pouvait sélectionner du texte, et le navigateur arrêtait alors le geste. Tous les dessins qu'on fait glisser portent maintenant `user-select: none`. Sur un téléphone, cela évite aussi qu'un appui long sélectionne un chiffre.

À regarder en priorité sur le téléphone :

- **le son** : l'entend-on ? Est-il agréable ? Monte-t-il bien d'une octave à la moitié de la corde ?
- le chevalet se pose-t-il bien sur les repères 1/2, 2/3 et 3/4 ?
- dans le défi, trouve-t-on 220 Hz sans s'énerver ?

## Ligne de l'eau, C4 : ce qui est décidé, ce qui reste à valider

Demande de Jérôme (22 novembre 2026) : « attaque C4 ». Un **épisode d'enquête** (variante de la matrice de `../ZONE-ELECTRICITE.md`, section 2) : quatre étapes datées, le joueur n'a que les connaissances de chaque époque, il parie comme les acteurs, chaque étape porte un calcul. Scénarios : `../LIGNE-CHIMIE-EAU.md` (section 6) et `../LIGNES-COURANT-EAU-SCENARIOS.md` (section 12).

Recommandations des scénarios appliquées par Claude, **à valider par Jérôme** :
- **Dalton, 1808** : sur sa boîte, l'oxygène n'a qu'un trou (une boule peut maintenant porter son propre nombre de trous) ; on construit HO ; calcul : l'oxygène pèse 7 hydrogènes (sa mesure, « 1:7, nearly ») ;
- **Gay-Lussac (1808-1810)** : 200 volumes d'hydrogène pour 100 d'oxygène (valeurs admises, sa mesure avec Humboldt) ; calcul : le double exactement ; le pari « Dalton a-t-il raison de douter ? », avec sa phrase de 1810 ;
- **Avogadro (Verceil, 1811)** : il rappelle les deux volumes de vapeur ; « un volume, une molécule » ; le tableau des quatre comptages, trop dense pour un téléphone, se joue **une hypothèse à la fois** (gaz seuls ou par paires, eau HO ou H₂O), volumes prévus face aux volumes mesurés ; en « prouver », des gaz par quatre colleraient aussi : le comptage écarte HO sans trancher le reste (dit dans ce qu'on admet) ;
- **Karlsruhe, 1860** : Cannizzaro ; calcul : 2 × 7,94 = 15,9, soit 16 et non 8 ; le 7 de Dalton cumulait une erreur de mesure et une erreur de formule ; le lien avec la porte du 7b ;
- **l'ammoniac, avant Karlsruhe** : 1 + 3 volumes donnent 2 : NH₃ (l'azote entre dans la paillasse et les comptes) ; et le verrou : si l'hydrogène allait en atomes seuls, chaque ammoniac aurait un hydrogène et demi ;
- **carte** : Avogadro dans son français de 1811 (« oxigène »), Berzelius et son « 2H + O » ; « vrai ou légende ? » : Dalton écrivait déjà H₂O (légende) ;
- **porte** : pourquoi 1, 2, 3 ou 4 trous ? Mendeleïev, 1869 ; et la liaison des épisodes 7a et 7b ;
- **pas d'enveloppe scellée** : le jeu ne garde rien d'un épisode à l'autre.

**Sources relues le 22 novembre 2026** : Dalton, New System (1808, 1810), Gay-Lussac (Mémoires d'Arcueil, 1809), Berzelius (Annals of Philosophy, 1813-1814), extraits du Le Moyne College ; Avogadro, Journal de physique t. 73 (1811), numérisation ; congrès de Karlsruhe (récit de Lothar Meyer) ; TLF. **Non retenus** : la date du 31 décembre 1808 ; le dessin de l'eau de Dalton en deux cercles ; une date chimique pour « formule » ou « indice ». Les deux volumes de vapeur et d'ammoniac sont attribués à Avogadro, qui les rapporte, et non au mémoire de Gay-Lussac.

**Relecture indépendante du 22 novembre 2026.** Corrigés :

- *Bloquant, logique* : le comptage de l'eau n'écarte HO que si l'hydrogène et l'oxygène sont faits de la même façon ; une hypothèse « mixte » (hydrogène seul, oxygène par paires, eau HO) colle aussi à 2, 1, 2. C'est dit, et l'**ammoniac passe avant Karlsruhe** pour la ruiner (un hydrogène et demi par molécule). Un test la verrouille.
- *Bloquant* : « paires ou quatre, le comptage ne tranche pas » est dit sur le parcours normal, plus seulement au niveau « prouver ».
- *Important, la règle de l'enquête* : « hydrogène » et « oxygène » jusqu'à la conclusion (les mots « dihydrogène » et « dioxygène » supposeraient des paires) ; l'étape Gay-Lussac est datée 1808-1810, puisqu'elle cite Dalton en 1810, et ne donne plus le verdict ; ses volumes sont des valeurs admises, et les deux volumes de vapeur arrivent avec Avogadro, qui les rapporte en 1811 ; la valeur moderne 7,94 sort de l'étape de 1860, dans un encadré « le regard d'aujourd'hui » ; « 16, et non 7,94 (presque 8) » ; Avogadro à **Verceil** ; des paris aussi à l'étape de Karlsruhe (combien de temps avant que l'idée soit acceptée ?).
- *Important* : la « demi-molécule » n'est plus dite « l'atome » ; Berzelius « 2H + O » sans la mention douteuse du chiffre au-dessus ; une molécule par volume dessinée, des milliards de milliards en vrai (admis) ; les trous de la boîte de Dalton sont l'image du jeu (admis).
- *Mineurs* : formules dans l'ordre C, N, H, O (NH₃) ; `ajuster()` compare tous les éléments ; plus d'effet qui réécrit sa propre liste ; le dessin des volumes centré, lisible (11 px), annoncé « volumes d'hydrogène » ; l'accroche nuancée ; Mendeleïev « dans les versions des années suivantes » ; la pastille « volume » sans date douteuse ; le renvoi au « prouver » facultatif du 7b dit comme tel ; la porte ne nomme plus le tableau avant de le présenter.

## Ligne de l'eau, C3 : ce qui est décidé, ce qui reste à valider

Demande de Jérôme (22 novembre 2026) : « attaque C3 ». Scénarios : `../LIGNE-CHIMIE-EAU.md` (section 6) et `../LIGNES-COURANT-EAU-SCENARIOS.md` (section 11). Mêmes règles que C1 et C2.

Recommandations des scénarios appliquées par Claude, **à valider par Jérôme** :
- **la buée** : la flamme sous une casserole d'eau froide, des gouttelettes qu'on essuie ; Giac : 1,50 g d'eau par litre de méthane brûlé (0,668 g/L et 36 g d'eau pour 16 g de méthane, admis) ;
- **la paillasse** : un méthane (le carbone noir, quatre trous, la pyramide donnée) et un dioxygène ; il manque deux oxygènes, on ajoute une **molécule** de dioxygène (les atomes seuls sont refusés) ; on finit avec O=C=O et deux H₂O ;
- **le bilan** compté (carbone, hydrogène, oxygène) : le composant `BilanAtomes` est désormais partagé avec C1 ;
- **la formule** par les coefficients ; en « prouver », le système (une égalité par élément) résolu par Giac ;
- **le défi** de la flamme qui manque d'air : 2 CH₄ + 3 O₂ → 2 CO + 4 H₂O ; le **monoxyde de carbone reste dans l'équation, pas sur la paillasse** (sa liaison ne suit pas la règle des trous, c'est dit) ; la sécurité est une information, jamais une expérience ;
- **la carte** : Hofmann et ses boules de croquet (1865), « vrai ou légende ? » : les atomes ont une couleur (légende) ;
- **la porte** vers C4 : « Qui a tranché, H₂O ou HO ? ».

**Sources relues le 22 novembre 2026** : Museo Galileo (Volta, 1776, « l'air inflammable natif des marais ») ; Christie's (lettres au père Carlo Giuseppe Campi, 14 et 21 novembre 1776) ; Montclair State University (Franklin et le gaz des marais, 1764) ; Dataphys et H. Rzepa (Hofmann, 1865, modèles plats) ; Science History Institute (van 't Hoff et Le Bel) ; Connaissance des énergies (gaz naturel, environ 95 % de méthane) ; Santé publique France (CO : 3 000 à 4 000 intoxications par an, une centaine de morts) ; cours de 4e de l'académie de Normandie (la buée, la combustion incomplète) ; TLF (méthylène 1835, méthane vers 1876, carbone 1787 chez Guyton de Morveau, tétraèdre 1542). **Non retenus faute de source ouverte** : le bâton, Angera, le jour de l'observation, le 7 avril 1865, le « croquet de table ».

**Relecture indépendante du 22 novembre 2026.** Calculs, équations, système et géométrie vérifiés : justes. Corrigés :

- *Bloquant* : la scène de la paillasse se terminait dès qu'il y avait « un CO₂ et deux H₂O », même avec des liaisons simples (chaque oxygène touché une seule fois) ; elle exige maintenant qu'il ne reste **aucun trou libre**, et le dit quand le CO₂ n'est pas fini. Un test verrouille ce chemin.
- *Important, sécurité* : le bouton « passer le doigt sous la casserole » devient « éteindre, puis essuyer avec un chiffon » ; « ne touche jamais une casserole sur le feu » s'ajoute à ce qu'on admet.
- *Important* : « ni le gaz ni l'air sec » (l'air humide de la cuisine apporte un peu de vapeur, la flamme bien davantage) ; **le gaz de ville** (gaz naturel, autour de 95 % de méthane) et non « le gaz de la cuisinière », qui peut être du butane ou du propane ; le lecteur d'écran dit « atome de carbone » (élision partagée, `deNom` dans paillasse.js) ; l'admis de la paillasse ne dévoile plus la réponse du « vrai ou légende ? » ; « combustion » et « dioxyde de carbone » ne sont plus nommés avant la trouvaille.
- *Mineurs* : l'explication de la couleur des atomes ; « ressemblent encore à » ; le système « à trois inconnues, comme ceux de seconde » ; la question de multiple commun, sans suite, retirée de l'échauffement ; la porte dit depuis quand le carbone a quatre trous ; la flamme reste animée tant que le gaz est allumé ; la réponse de Giac au système est comparée à (2, 1, 2).
- *À valider* : le bilan partagé change un peu l'écran de C1 (une ligne par élément, « avant » et « après » côte à côte).

## Ligne de l'eau, C1 et C2 : ce qui est décidé, ce qui reste à valider

Décisions de Jérôme (20 novembre 2026) : **la paillasse en 3D tout de suite**, et **C1 puis C2** d'abord. Scénarios : `../LIGNE-CHIMIE-EAU.md` (section 6) et `../LIGNES-COURANT-EAU-SCENARIOS.md` (sections 9 et 10).

**La paillasse 3D.** Bibliothèque three.js **0.187.0** (licence MIT, version épinglée), chargée **seulement** quand un épisode de l'eau l'affiche (un morceau à part de 188 Ko compressés ; les autres épisodes ne le téléchargent pas). Le monde est en logique pure dans `src/lib/paillasse.js` (atomes, trous, liaisons simples et doubles, molécules entières, bilan, formules) ; la vue, `src/composants/Paillasse3D.svelte`, dessine et transmet les gestes :
- **décrocher** : maintenir le doigt sur la poignée d'une liaison ; un anneau se remplit, le téléphone vibre par petites secousses ; une liaison double résiste deux fois plus longtemps ;
- **accrocher** : toucher une boule, puis une autre ; un éclair et une vibration brève ;
- **tourner** : glisser sur le fond ;
- chaque atome et chaque liaison a un **vrai bouton** superposé (doigt, lecteur d'écran, scripts d'essai) ;
- **sans WebGL**, la paillasse devient une liste de boutons : les mêmes gestes, sans le dessin.

**Pour l'essai sur ordinateur** : le Chrome sans écran du serveur n'a pas de WebGL par défaut ; il en a avec `--enable-unsafe-swiftshader --ignore-gpu-blocklist --enable-webgl --use-gl=angle --use-angle=swiftshader --disable-gpu-sandbox` (rendu logiciel, lent : les scripts attendent que les boules se posent).

Recommandations des scénarios appliquées par Claude, **à valider par Jérôme** :
- l'étape « flèches » devient le **bilan** (un tableau des atomes avant et après) ; une quatrième origine des valeurs, **comptée** (bleu), pour un nombre d'atomes ;
- **on n'ajoute que des molécules entières** (« ajouter un atome d'oxygène » est refusé, avec son explication) ; « hydrogène » pour l'atome, « dihydrogène » pour le gaz ;
- **pas d'enveloppe scellée** de C1 vers C4 : le jeu ne garde rien d'un épisode à l'autre ;
- **pas d'expérience d'électrolyse à la maison** : aucun protocole sûr n'a été trouvé dans une source d'enseignement ; à faire relire avant d'en proposer un ;
- **C1** : les tubes se remplissent (37 et 18 mL lus au bout de 10 min, rapport 2,06 calculé par Giac), l'oxygène orphelin d'une seule molécule d'eau, le bilan compté, 2 H₂O → 2 H₂ + O₂ par les coefficients (H₄O₂ refusé : on ne change jamais une formule), le défi du sous-marin (20 et 20) ;
- **C2** : le pari (1 dioxygène), défaire coûte puis refaire rend, la cuillère d'eau (1,50 g pour 3 L de gaz), l'équation retournée (une équation a un sens), le défi Apollo (6 et 3) et un seul nombre d'énergie (29 km pour 1 kg).

**Sources relues le 20 novembre 2026** : Electrochemical Society (Carlisle chirurgien, Nicholson chimiste-ingénieur, Banks, la goutte, Ritter qui recueille les gaz séparément) ; Royal Society (lettre de Volta datée du 20 mars, lue le 26 juin 1800) ; Kim, Paik et Rhee 2021 (graphite) ; A. Cook (sous-marins) ; Cavendish, Phil. Trans. 1784 ; Sabers en acció (février 1785, Meusnier et Mégnié, 82 et 86) ; Smithsonian (Apollo, « la plus grande partie » de l'eau) ; APS (Grove 1842) ; NIST (285,83 kJ/mol) ; TLF. **Non retenus faute de source primaire lue** : le 30 avril, les 17 demi-couronnes, la présence de Blagden à l'expérience.

À regarder en priorité sur le téléphone : **la fluidité de la 3D**, l'appui long sur les liaisons (assez long ? trop ?), la précision du toucher sur les boules, la vibration, et le chargement de three.js sur une connexion lente.

**Relecture indépendante du 20 novembre 2026.** Tous les calculs ont été refaits : justes, sauf deux, corrigés. Corrigés :

- *Bloquant, calcul* : les 2,02 volumes de Cavendish supposent 21 % de dioxygène dans l'air (admis), pas « un cinquième » (qui donnerait 2,12).
- *Bloquant* : « la pesée de Lavoisier à 25 % près » n'était vrai que d'une des deux mesures ; la carte dit maintenant « l'une d'environ un quart, l'autre de plus de 40 % ».
- *Bloquant* : « grand tube, petit tube » contredisait le dessin (deux tubes égaux) et dévoilait le pari ; c'est « tube 1, tube 2 », et ce que contient chaque tube n'est dit qu'après la lecture des volumes.
- *Important, paillasse* : le composant ne crée plus rien s'il disparaît pendant le chargement de three.js, et rend son contexte WebGL tout de suite (les téléphones en limitent le nombre) ; les poignées des liaisons sont posées à côté de leur milieu, pour ne plus se cacher sous les boules ; la paillasse laisse défiler la page au doigt (rotation horizontale seulement) ; un éclair aussi quand une liaison devient double ; l'appui long garde le doigt (capture du pointeur), la vibration dure tout l'effort ; un choix oublié si l'atome disparaît ; la liste de secours montre les trous libres et distingue un échec de chargement.
- *Important* : le bilan fait compter le joueur (un compteur par case, vérifié) : l'origine « comptée » n'est plus un affichage tout fait.
- *Important* : l'hypothèse « deux fois plus de molécules, deux fois plus de volume » est admise au moment où la paillasse la suggère ; la cuillère d'eau devient « une trentaine de gouttes, le tiers d'une cuillère à café », avec « 1 mL d'eau pèse 1 g » et « les molécules d'un gaz sont très écartées » en valeurs et phrases admises ; l'énergie du défi Apollo a son origine (deux valeurs admises, une calculée) ; C2 répond au pari « plus d'énergie qu'on n'en a dépensé » : jamais plus, en vrai un peu moins.
- *Important, histoire* : « aucune source lue ne leur attribue ce rapport » (Carlisle et Nicholson) ; « électrolyse » formé par Faraday avec l'aide de Whewell.
- *Mineurs* : relectures du pari de C2 (un dioxygène entier en trop) ; « plus de cent vingt ans » ; Lavoisier « le premier à l'expliquer sans phlogistique » ; « un courant qui dure » ; le sulfate de sodium « n'est pas transformé » ; la pile à combustible « sans flamme » ; des boutons ±5 au défi du sous-marin ; une astuce au défi Apollo ; l'échauffement de C2 ne suppose plus l'épisode 6b joué ; la trouvaille de C1 nomme la formule et l'indice (atome et molécule étaient nommés dès le dispositif).
- *Restent* : l'anneau de focus des poignées au clavier (masqué par leur forme) ; les animations en JavaScript ne suivent pas encore « réduire les animations ».

## Épisodes 7a et 7b : ce qui est décidé, ce qui reste à valider

Décisions de Jérôme (20 novembre 2026) : **l'épisode 7 est coupé en deux**, 7a « La liaison-ressort » et 7b « L'hydrogène lourd » ; **la liaison qui casse est une vraie scène** (le doigt étire, le téléphone vibre) ; la carte « prouver » de la porte, **16 et pas 8**, est gardée, avec « d'après les tables ». Scénario : `../EPISODES-6-7.md`, partie « ÉPISODE 7 ».

**Sources relues le 20 novembre 2026** : Herschel, *Philosophical Transactions* 1800 (deux articles signés à Slough, lus le 27 mars et le 24 avril ; bulbes noircis ; rouge et violet « as 55 to 16 » ; l'essai au-delà du rouge est **délibéré**, pas un hasard) ; Foote 1856 (texte original) ; Tyndall 1859 (source secondaire, NASA) ; Imes (APS News, Physics Today) ; Loomis, *Nature* 1920 (16 ± 4 Å lus, 13 Å calculés ; Kratzer en même temps) ; Grandbois et coll., *Science* 1999 (2,0 nN) ; NIST (HCl, DCl, enthalpies, abondances du chlore) ; TLF pour les pastilles. **Pas d'image** : la photo d'Imes n'est pas libre, et son spectre n'a pas été trouvé sous une licence compatible.

Recommandations du scénario appliquées par Claude, **à valider par Jérôme** :

- **Nouveau dans le jeu : les puissances de 10.** Une valeur peut s'écrire en notation scientifique (8,65 × 10¹³ Hz), dans les fiches comme dans les calculs envoyés à Giac (`src/lib/valeurs.js`, `scientifique: true`).
- **7a, le rythme** : une molette de 2 à 6 µm ; la molécule vibre de plus en plus fort près de 3,465 µm (la résonance est admise, par la balançoire ; le creux du dessin est volontairement élargi) ; la lecture se pose au fond du creux ; f = c/λ = 8,65 × 10¹³ Hz, puis T = 1/f = 11,6 fs (le « produit » est montré par sa conséquence : deux millions d'années).
- **7a, le mur de chlore** : deux flèches égales ; l'hydrogène fait presque tout le chemin ; le chlore devient le mur de l'épisode 5 ; en « prouver », la masse réduite, 0,980 u.
- **7a, la raideur** : trois gestes guidés jusqu'à k = 4π² m / T² ; 495 N/m, 124 fois le ressort souple ; en « prouver », les trois raideurs (495, 481, 516 N/m) et ce que chacune suppose.
- **7a, le défi** : une horloge qui bat la seconde mettrait 2,7 millions d'années pour battre autant que la liaison en une seconde (diviser des puissances de 10).
- **7a, la carte** : Herschel et l'expérience à refaire ; « vrai ou légende ? » : l'air arrête l'infrarouge (légende, pour l'essentiel de l'air ; Tyndall, Foote).
- **7b, le défi** : diviser les deux formules (k disparaît, Giac vérifie) ; prévision 4,90 µm, mesure 4,78 µm, 2,4 % ; en « prouver », 4,83 µm et 1 %.
- **7b, la liaison qui casse** : modèle de Morse ajusté sur 516 N/m ; l'effort plafonne vers 7 nN à 37 pm puis faiblit ; la liaison lâche à 115 pm ; l'énergie plafonne : 431 kJ/mol, soit 7,2 × 10⁻¹⁹ J par molécule ; ce qui explique le dernier pour-cent du défi.
- **7b, la trouvaille** : le nom de toute la zone, l'oscillateur harmonique (cinq exemples).
- **7b, la porte** : l'eau qui plie à 6,3 µm, la question de la ligne de l'eau ; en « prouver », 15,9 donc 16, avec les deux prudences (anachronisme, constantes des tables).

À regarder en priorité sur le téléphone : la molette du rythme (trouve-t-on le creux ?), la vibration de la liaison qui casse, la lisibilité des puissances de 10, la durée de chaque moitié.

**Relecture indépendante du 20 novembre 2026.** Tous les nombres et toutes les vérifications Giac ont été recalculés : justes. Corrigés :

- *Important, physique* : la trouvaille du 7b conseillait d'asseoir « quelqu'un de plus lourd » sur la balançoire pour changer son rythme ; une balançoire est un pendule, sa masse ne compte pas. Le conseil dit maintenant le contraire, avec le renvoi au 6a.
- *Important* : la liaison lâchait à 115 pm, après n'avoir reçu que les trois quarts de l'énergie de liaison. La course va maintenant jusqu'à 300 pm et la liaison lâche à 240 pm (98 % de l'énergie, effort retombé sous 5 % du plafond) ; la courbe d'énergie rejoint son plafond.
- *Important* : le spectre de l'eau montrait un seul creux là où le texte annonçait deux raies : chaque creux a maintenant sa finesse, et les deux raies O–H se voient.
- *Important* : le « vrai ou légende ? » du 7a porte maintenant sur « l'azote et l'oxygène » (légende sans discussion : l'air entier contient de la vapeur d'eau) ; le critère est dit justement : la lumière pousse une molécule si sa vibration fait bouger des charges séparées (jamais pour N₂ et O₂ ; pour CO₂, quand il plie).
- *Important* : la mauvaise réponse « T = f × 1 s » est devenue « T = f », commentée par les unités (des hertz ne sont pas des secondes), sans dévoiler le défi.
- *Important* : l'animation de la molette sautait à chaque cran ; la phase s'accumule maintenant image après image, et la boucle s'arrête quand plus rien ne bouge.
- *Mineurs* : « µm » écrit avec \mu pour KaTeX ; micromètres, picomètres et nanonewtons traduits une fois ; « l'oscillateur de Planck » remplacé par « la physique quantique » ; Slough « près de Windsor » partout ; Loomis « environ 16 Å » ; le doublement « sur la bande de 1,76 µm » ; la mesure de 1999 dite « une autre liaison, même ordre de grandeur » ; le plafond du modèle (446 kJ/mol) expliqué face aux 431 kJ/mol des tables ; la formule du rapport ne dévoile plus √(m_D/m_H) avant la réponse ; 4,782 partout ; formules de la trouvaille empilées.
- *Gardé* : la date de 1260 pour Villard de Honnecourt, celle que donne le Trésor de la langue française (le relecteur la croyait plus ancienne).

## Épisodes 6a et 6b : ce qui est décidé, ce qui reste à valider

Décisions de Jérôme (20 novembre 2026) : les **triangles semblables** sont montrés animés (niveau « voir ») et la proportion s'écrit au niveau « prouver », facultatif ; on **garde les quatre longueurs** (25, 50, 75 cm et 1 m) mais on allège le reste : deux billes (50 et 100 g), un seul écart refait (8°), un bouton « accéléré ». Scénarios : `../EPISODE-6-PENDULE.md` et `../EPISODES-6-7.md`.

**Sources de première main** : Newton, *Principia*, livre III, propositions XIX (le rapport 230 à 229) et XX (l'horloge de Richer, « 2′ 28″ » par jour, le pendule raccourci d'« une ligne et un quart ») ; Galilée, *Discorsi* (Leyde, 1638), troisième journée, le pendule au clou, traduction Crew et de Salvio ; la figure du livre pour la carte du 6b (domaine public, `CREDITS-IMAGES.md`). Étymologies : Trésor de la langue française (pendule, gravité, penser, potentiel).

Recommandations du scénario appliquées par Claude, **à valider par Jérôme** :

- **6a, g change d'origine** : la fiche de g de l'épisode 1 (admise) se retourne et devient calculée, avec sa généalogie (une longueur lue, une durée lue, deux lois).
- **6a, le monde** : cinq allers-retours chronométrés, écarts de 8° au plus ; 5,02 s, 7,09 s, 8,69 s et 10,03 s pour les quatre fils ; T² en fonction de L est une droite par l'origine, de pente 4,02 s²/m.
- **6a, les flèches** : le poids partagé en deux ; les triangles des longueurs et des forces superposés ; raideur équivalente m g / L (3,92 N/m, « presque 4 ») ; au niveau « prouver », deux gestes vers la proportion, puis l'arc et l'écart horizontal à 60° (17 % d'écart).
- **6a, la formule** : cinq gestes guidés de T = 2π √(m/k) jusqu'à g = 4π² L / T² ; Giac trouve 9,81 N/kg avec le fil de 1 m.
- **6a, le défi de Richer** : 148 s sur 86 400 = 0,17 % de période en plus ; le rapport des deux formules (vérifié par Giac) ; la pesanteur baisse du double, 0,34 % ; g à Cayenne 9,776 N/kg. La carte donne en bonus l'écart entre les 148 s de 1672 et les quelque 128 s qu'on attendrait aujourd'hui ; elle ne tranche pas l'origine exacte du chiffre de Newton (pas de « vrai ou légende ? » là-dessus).
- **6b, la ligne CD** : fil de 50 cm, lâcher à 20 cm ; clous à 10, 20, 30 cm : la bille remonte toujours à la ligne, deux jauges « hauteur » et « mouvement » s'échangent ; le clou à 40 cm avec un lâcher à 25 cm : le fil s'enroule, **montré, pas expliqué**.
- **6b, l'effort** : un curseur soulève la bille ; la flèche garde la même longueur ; l'aire est un rectangle (le triangle est refusé par sa conséquence) ; Giac : 196 mJ pour 100 g et 20 cm.
- **6b, la formule et le défi** : trois gestes de ½ m v² = m g h jusqu'à v = √(2 g h) ; 1,98 m/s (7,1 km/h) lu par une barrière ; une balançoire de 2,5 m à 45° : 3,8 m/s. g s'écrit en N/kg.
- **6b, la carte** : la figure de 1638, la citation de Galilée traduite pour le jeu ; « vrai ou légende ? » : la balle remonte exactement jusqu'à la ligne (presque).

À regarder en priorité sur le téléphone : le rythme des mesures du 6a (même en accéléré), la lisibilité des triangles superposés, le clou qui s'enroule, la durée de chaque épisode.

**Relecture indépendante du 20 novembre 2026.** Corrigés :

- *Important, physique* : le triangle des forces du 6a découpait le poids à l'horizontale, ce qui ne donnait pas F / (m g) = x / L. Le poids est maintenant partagé **perpendiculairement au fil** (F = m g sin θ) ; le triangle des forces s'agrandit **et se retourne** pour recouvrir celui des longueurs (le poids sur le fil, F sur l'écart) : la proportion est exacte, et l'approximation des petits écarts n'est plus que « l'arc ≈ l'écart horizontal ».
- *Important* : « tenue immobile » contredisait « deux forces » (la main en est une troisième) : la bille « vient d'être lâchée ». À 60°, c'est l'écart horizontal qui est 17 % plus court que l'arc (l'arc est 21 % plus long).
- *Important, histoire* : sans clou, Galilée écrit lui-même « presque » (l'air et le fil) ; « exactement » n'arrive qu'avec les clous. La citation, la légende de la figure et le « vrai ou légende ? » le disent ; ils notent aussi que le clou F de la figure est sous la ligne, là où un vrai fil se détendrait.
- *Important, histoire* : Galilée n'a pas fait l'expérience aveugle en 1638 : c'est l'année du livre. Newton « rapporte » les 148 s dans ses Principia (la source lue est la 3e édition, pas celle de 1687).
- *Mineurs* : vérifications Giac des gestes « élever au carré » (6a) et « racine » (6b) remplacées par de vraies vérifications par différences ; lâcher du clou trop bas porté à 27 cm (2,5 fois le fil restant, avec de la marge) ; la carte de Richer dit que le réglage d'une ligne un quart ne rattrape qu'environ 123 s ; étymologie : deux verbes latins, pendēre et pendĕre ; Sienne puis Arcetri à la fin de 1633 ; « triangles semblables, cousins de Thalès » ; la tige de l'horloge (et non le fil) ; consigne propre au passage à 60° ; message d'erreur Giac effacé après un nouvel essai ; le clou dessiné dès le pari du 6b ; carte d'accueil « Épisode 6, suite » ; un mot propre à chaque avis du « vrai ou légende ? ».
- *Gardé, à vérifier sur le texte* : Molière et « centre de gravité » dans *Les Femmes savantes* (1672), tiré du Trésor de la langue française.

## Épisodes 5a et 5b : ce qui est décidé, ce qui reste à valider

Décisions de Jérôme (20 novembre 2026) : **l'épisode 5 est coupé en deux**, 5a (les jauges, l'effort et le triangle) et 5b (la formule, la vitesse, le portrait de phase, le lanceur) ; **la vibration** du téléphone à la scène de l'effort ; **l'accroche garde la phrase du cadrage** sur Émilie du Châtelet ; les gestes algébriques **par choix**, comme la preuve de l'épisode 4. Scénario : `../EPISODES-4-5.md`, partie II.

**Sources de première main** : Thomas Young, 1807, p. 78 (« *The term energy may be applied… to the product of the mass… into the square… of its velocity* » : l'énergie de Young est m v², sans le ½ ; l'image de la carte du 5a) ; le *Dictionary of Scientific Biography* pour 's Gravesande (proposition X, citée en français, et la machine d'Orffyreus) et pour Coriolis (le ½, « simple affaire de coefficient »).

Une réserve sur l'accroche du 5a, gardée par décision de Jérôme : le rédacteur du scénario a lu le livre de 1740 et relève que du Châtelet s'y appuie surtout sur des ressorts fermés, et note que ses adversaires récusaient les expériences d'enfoncement. La carte souvenir raconte donc aussi les ressorts, sans contredire l'accroche.

Propositions de Claude, **à valider par Jérôme** :

- **5a, le monde** (`src/lib/energie.js`, `src/episodes/ep5a/donnees.js`) : le ressort souple et 100 g, couchés ; la règle part du mur, le repos est à 20 cm ; on tire la masse au doigt (anneau), au demi-centimètre ; il faut lâcher à 4 cm, puis à 8 cm.
- **5a, les jauges** en haut de l'écran, en carreaux (un carreau = 0,2 mJ, révélé à la scène de l'effort) ; trois arrêts sur image ; un bouton « ralenti » (× 1/4) ; les lectures sont des valeurs lues.
- **5a, l'effort** : le doigt pousse la masse vers le mur ; le téléphone vibre un peu plus à chaque demi-centimètre (`navigator.vibrate`, sans effet hors d'Android) ; le graphique force-compression se construit ; seize bandes remplissent le triangle ; trois façons de calculer l'aire, que Giac juge (le rectangle donne 6,4 mJ, la force est refusée) ; puis « pourquoi quatre » : quatre petits triangles dans le grand.
- **5a, la carte** : 's Gravesande et l'argile, du Châtelet et ses ressorts, Orffyreus ; « vrai ou légende ? » : Young appelle énergie la moitié de m v² (légende, image à l'appui).
- **5b, le titre** : « Le lanceur de billes », puis « L'énergie et la vitesse ». Pas d'accroche historique (un rappel du 5a à la place).
- **5b, la formule** : la loi des jauges, ½ m v² + ½ k x² = ½ k A² (le ½ de ½ m v² est admis), puis quatre gestes guidés jusqu'à v = A √(k/m) ; 25,30 cm/s.
- **5b, la barrière lumineuse** lit 25,3 cm/s (vitesse moyenne sur 2 mm, dit dans « ce qu'on admet ») ; Giac vérifie que A √(k/m) est bien le 2πA/T de l'épisode 4.
- **5b, « prouver »** (facultatif) : le geste « retrancher » donne 21,9 cm/s à 2 cm, l'instant du défi de l'épisode 4 ; le portrait de phase passe de l'ellipse au cercle ; Pythagore sur ce cercle, multiplié par ½ k, redonne la loi des jauges : le ½ vient du triangle.
- **5b, le défi** : trois gestes jusqu'à x = v √(m/k), 7,91 cm ; un curseur règle la compression ; la barrière de sortie lit la vitesse (7,9 cm → 1,00 m/s ; 4 cm → 0,51 m/s).
- **5b, la carte** : Coriolis, 1829, le ½ ; « vrai ou légende ? » : le ½ a été mesuré (légende).

À regarder en priorité sur le téléphone : le geste « tirer l'anneau » et « pousser vers le mur » ; la vibration ; la lisibilité des jauges ; la durée de chaque moitié.

**Relecture indépendante du 20 novembre 2026.** Corrigés :

- *Important* : au défi et au niveau « prouver » du 5b, si Giac ne répondait pas au dernier calcul, le joueur restait bloqué ; un bouton « Calculer avec les nombres » permet maintenant de relancer.
- *Important* : la jauge « ressort » restait vide pendant que le doigt tenait le ressort étiré ; elle se remplit maintenant dès le geste.
- *Important* : **la vibration demande une permission Android**, ajoutée au manifeste (`android.permission.VIBRATE`) ; sans elle, la WebView l'ignorait sans rien dire.
- *Important* : du Châtelet n'a pas inventé l'argument des ressorts ; la carte dit maintenant qu'elle reprend un raisonnement déjà avancé avant elle.
- *Important* : le niveau « prouver » du 5b ne prétend plus démontrer l'origine du ½ en général : avec le ressort, il va de pair avec le ½ du triangle ; ailleurs (une chute), il vient d'un autre triangle.
- *Important* : la trouvaille du 5a relie maintenant l'argile aux jauges par la vitesse de l'épisode 4 (2πA/T double avec l'écart), et dit que l'argile est supposée résister avec une force constante.
- *Mineurs* : le portrait de phase est bien décrit (ellipse plus large que haute) ; une liste « ce qu'on admet » propre à la preuve ; la tolérance du lanceur (± 0,01 m/s, comparée en centièmes entiers) ; le curseur du lanceur plafonné à 8 cm ; le travail a la raideur parmi ses parents, et la valeur d'un carreau est calculée (W ÷ 16) ; les totaux des jauges viennent des lectures du joueur ; la barrière lumineuse est coupée par un drapeau de 2 mm ; la masse ne saute plus sous le doigt au moment de la saisie ; la droite du graphique ne va pas plus loin que le doigt.
- *Gardés après vérification* : 's Gravesande à Kassel « en 1721 et 1722 » (le Dictionary of Scientific Biography dit « In 1721 and again in 1722 ») ; « énergie potentielle » chez Littré en 1869 (Trésor de la langue française).

## Épisode 4 : ce qui est décidé, ce qui reste à valider

Décisions de Jérôme (20 novembre 2026) : le monde (ressort souple, 100 g, lâcher à 4 cm, disque de rayon 4 cm) ; une **molette à crans** ; le niveau **« prouver » codé et facultatif** ; la carte « vrai ou légende ? » du **faux manuscrit du Michigan**. Scénario détaillé : `../EPISODES-4-5.md`, partie I.

**La source principale est le livre lui-même** : le *Sidereus Nuncius* (1610), lu sur l'exemplaire de la Smithsonian (CC0). Il tranche deux points : trois points le 7 janvier ; **quatre pour la première fois le 13** (« *Die decimatertia primum a me quatuor conspectae fuerunt Stellulae* »). L'accroche suit les croquis des 7, 8, 10, 11, 13 et 15 janvier (côtés et ordre ; distances simplifiées).

Propositions de Claude, **à valider par Jérôme** (réglages dans `src/episodes/ep4/donnees.js` et `src/lib/disque.js`) :

- **La molette a un réglage fin.** La bonne vitesse est 1 / 0,9935 = **1,0066** tour par seconde : elle ne tombe sur aucun cran de 0,05. Entre 0,95 et 1,05 apparaissent deux boutons « ± 0,001 ». À 1,007, l'écart reste sous le millimètre pendant cinq tours ; à 1,00, il atteint presque un centimètre.
- **« Ensemble », c'est à un millimètre près** pendant cinq tours (la lecture de la règle).
- **Chaque nouveau réglage relance tout du départ** : la masse et le plot repartent ensemble.
- **Scène 2** : temps arrêté, curseur au vingt-quatrième de tour, trois flèches (rayon, vitesse, accélération) et leurs ombres sur le mur ; le petit graphique compte « positif vers le haut » sur ses deux axes, pour que la droite descende comme dans F = −k x.
- **Scène 3 (prouver)** : les copies de la flèche vitesse tracent un cercle ; trois écritures de l'accélération, que Giac juge par les unités (2πvT refusé ; v/T accepté par les unités mais il manque le tour) ; les nombres partent de la durée **lue** à la scène 1 : 1,60 m/s² par le cercle et par le ressort.
- **Scène 4 (prouver)** : six égalités ; à chaque étape, trois gestes, dont un seul mène à T. Un autre geste est montré par sa conséquence. Plus guidé que la scène « isoler k » de l'épisode 1, pour tenir en quelques minutes.
- **Le défi** : la prévision se place avec un curseur sur la règle ; la réponse « proportionnelle au temps » (1,3 cm) reçoit son explication.
- **La trouvaille** définit le cosinus comme l'ombre en partant **du bas** (le repère du jeu, positif vers le bas), et le dit.
- **Pastilles** : satellite, sinus (le voyage *jiva*, *djayb*, *sinus*), cosinus (Gunter, 1620), vérifiées dans le TLF et l'Académie.
- **La carte** : la page des 13 et 15 janvier du livre, Rømer (1676) en bonus.

À regarder en priorité sur le téléphone :

- la scène 1 : la molette et le réglage fin se touchent-ils bien ? Trouve-t-on sans aide ?
- la scène 2 : le curseur « instant », et la lisibilité des trois flèches et de leurs ombres ;
- la durée : sans « prouver », l'épisode doit tenir en dix minutes ; avec, il les dépassera.

**Relecture indépendante du 20 novembre 2026.** Corrigés :

- *Important* : à la scène 1, l'expérience tournait sans fin, alors que le réglage était jugé sur cinq tours ; à 1,007, l'ombre finissait par dériver de plusieurs millimètres pendant que le texte affirmait « au millimètre près ». L'expérience dure maintenant cinq allers-retours et repart en boucle, ensemble.
- *Important* : les vérifications de la preuve comparaient des écritures identiques. Giac vérifie maintenant que chaque égalité **découle** de la précédente (différence des membres transformée par le geste) ; pour la racine, que le carré de chaque nouveau membre redonne l'ancien. Le signe positif est admis (une durée est positive).
- *Important* : l'ombre du disque lui-même et la vue du mur de face sont deux idéalisations, maintenant dites dans « ce qu'on admet ».
- *Important* : la porte citait 25 cm/s, valeur calculée seulement au niveau « prouver » ; retirée.
- *Mineurs* : le remplacement de v est un geste choisi par le joueur ; une panne de Giac n'est plus prise pour un refus d'unités ; la minuterie de la scène 3 s'arrête si l'on quitte ; les commentaires de la scène 2 montrent la conséquence sans donner la réponse ; le bilan de la scène 2 ne conclut plus plus vite que la preuve ; le signe de la prévision au défi ; la molette va au cran voisin depuis un réglage fin ; la convention du cosinus (départ en bas) est dite et rapprochée de celle du lycée ; « jiva » est la demi-corde ; Nicotra « emprisonné » en 1934.

## Épisode 3b : ce qui est décidé, ce qui reste à valider

Décisions de Jérôme (19 novembre 2026) : le titre « Peser un astronaute » ; commencer par cet épisode.

**La source principale est de première main** : le chapitre des deux inventeurs de la chaise, W. E. Thornton et J. Ord, « Physiological Mass Measurements in Skylab », dans *Biomedical Results from Skylab* (NASA SP-377, 1977). Il confirme le scénario du cadrage et donne trois détails exploités : trois allers-retours chronométrés, une période voisine de 2 s, la masse calculée au sol à partir de la durée lue à voix haute. Toutes les sources sont dans `src/episodes/ep3b/histoire.js`.

Propositions de Claude, **à valider par Jérôme** (réglages dans `src/episodes/ep3b/donnees.js`) :

- **L'arrondi de $g$ (décision ouverte n° 2 du parcours) disparaît** : l'épisode repart des deux ressorts de l'épisode 3a, de raideurs connues (4 et 16 N/m, valeurs admises du fabricant). Aucun $g$ n'entre dans le calcul ; les huit quotients tombent entre 6,27 et 6,30, les écarts venant du seul chronomètre.
- **Les huit mesures sont celles de l'épisode 3a, refaites pour le joueur** et annoncées comme telles (l'application ne garde rien d'un épisode à l'autre).
- **L'échauffement** : le rappel du 3a (masse × 4, période × 2), une accélération en m/s², et le tour d'une roue de rayon 1 m. Cette dernière question sème le 6,28.
- **Scène 1, les unités, en trois phases** : de quoi est fait un newton (puis Giac le confirme avec `mksa`), de quoi est fait un newton par mètre, puis six combinaisons de $m$ et $k$ à toucher. Giac essaie chacune en secondes ; s'il refuse, il dit son unité (s², kg/s, s⁻¹…), et la scène dit ce qu'elle veut dire. Le point fragile du cadrage est dit au joueur : les unités ne voient pas le 2π.
- **Scène 2, le nombre caché** : le joueur fait la première division, l'application les sept autres en le disant ; puis « ce nombre, tu le connais ? » ; puis la période de 100 g **prévue** par la formule, comparée à la période **lue**. C'est la réponse à la porte du 3a.
- **Scène 3, isoler $m$** : la scène « isoler $k$ » de l'épisode 1, avec un geste nouveau, « élever les deux membres au carré ». « 2π » est une seule tuile. L'impasse la plus probable (élever au carré avant d'avoir écarté 2π) est nommée, sans être interdite.
- **Le défi** : la chaise oscille à l'écran au vrai rythme (trois allers-retours en 5,69 s). Le joueur divise par trois, applique sa formule, puis répond à « est-ce la masse de l'astronaute ? » : non, il faut retirer la chaise. Puis une seconde pesée au 28e jour, faite pour lui : 2 kg de moins. **Les nombres de la chaise sont inventés** (900 N/m, 10 kg, 72 puis 70 kg), du même ordre que Skylab ; la NASA n'a pas publié sa raideur.
- **La trouvaille** nomme la formule (et sa forme retournée), l'analyse dimensionnelle avec sa limite, la masse inerte (et l'idée d'Einstein, en une phrase), la lettre π (Jones 1706, Euler 1737). **Pastilles** : astronaute, masse, dimension, seconde, vérifiées dans l'Académie et le TLF.
- **La carte souvenir** : la photo NASA d'Alan Bean sur la chaise (domaine public, `CREDITS-IMAGES.md`) ; le « vrai ou légende ? » « dans Skylab, il n'y a plus de pesanteur » (légende : 8,6 N/kg, 88 % de celle du sol, calcul montré) ; le lycéen Vincent Converse et son expérience ED-74 ; la « balance d'inertie » en lames de scie du livret NASA pour les lycées, à refaire chez soi ; le bonus de la Lune.
- **La porte** annonce l'épisode 4, « Les lunes de Jupiter ».
- **Un correctif commun** : dans une formule touchable, la mise en page de KaTeX est désormais transparente au doigt (`Formule.svelte`). Sous une racine, toucher le centre d'une lettre ne désignait rien.

À regarder en priorité sur le téléphone :

- les six cases de la scène 1 : se touchent-elles bien, les fractions sont-elles lisibles ?
- la scène 3 : la formule tient-elle dans la largeur à chaque étape (elle peut défiler sinon) ?
- le défi : l'oscillation de la chaise est-elle lisible ? La seconde pesée allonge-t-elle trop l'épisode ?
- la durée de l'épisode (dix minutes au plus) : il est long, la seconde pesée et la balance d'inertie sont les premières à couper.
- la photo de la carte est petite (379 × 213) : une meilleure numérisation est à chercher.

**Relecture indépendante du 19 novembre 2026** (un relecteur neuf, sur le code seul). Aucun blocage. Corrigés :

- *Important* : la scène 3 annonçait « m est sorti de la racine » après « diviser par 2π, élever au carré » sans simplifier entre les deux ; cette impasse est maintenant nommée (« simplifie avant d'élever au carré »).
- *Important* : le commentaire de √(m k) parlait de « la masse du ressort », alors que l'épisode admet que le ressort ne pèse rien. Réécrit.
- *Important* : le geste vécu de la balançoire était un pendule, que le poids ramène ; c'est désormais le chariot de supermarché, vide puis plein, qui fait sentir l'inertie sans le poids.
- *Important* : le dessin de la chaise est schématique (la vraie était sur pivots flexibles) ; c'est maintenant dit dans « ce qu'on admet », avec la source.
- *Mineurs* : la période prévue et la masse perdue sont des valeurs calculées, touchables ; l'opération de la masse montre ses nombres ; une panne de Giac n'affiche plus de commentaire trompeur ; un indice qui donnait la réponse suivante est retiré ; la carte reprend l'avis du joueur ; l'étymologie de « seconde » part du degré du cercle.
- *La vérification des gestes est renforcée* : Giac contrôle maintenant que chaque nouvelle égalité reste vraie quand T = 2π √(m/k) (commande `subst`). Avant, il comparait deux écritures fabriquées de la même façon.

Deux points restent **à trancher par Jérôme** :

- la même vérification faible existe dans la scène « isoler k » de l'épisode 1 : faut-il la renforcer de la même façon ?
- dans la scène 3, la consigne nomme le geste suivant (« élever au carré », « touche k ») dès que la situation se présente : aide voulue, ou réponse donnée trop tôt ?

## Épisode 3a : ce qui est décidé, ce qui reste à valider

Décisions de Jérôme (19 novembre 2026) :

- **Le ressort souple de l'épisode 2** (4 N/m), avec des masses plus légères : 25, 50, 75 et 100 g. Les périodes vont de 0,50 à 0,99 s ; le point à 100 g redonne la période de l'épisode 2. La règle de 38 cm suffit.
- **Un second ressort, quatre fois plus raide** (16 N/m) : la période est divisée par 2.
- **Le joueur mesure les quatre masses sur chaque ressort** : huit mesures.
- **L'application chronomètre cinq allers-retours**, et non dix : l'épisode est plus court à rejouer. Giac divise par cinq. L'épisode 2 reste à dix.
- **Ni accroche historique, ni carte souvenir.** L'épisode s'ouvre sur le dispositif.
- **On redresse la courbe au graphique seulement** : pas de formule en tuiles dans cet épisode.

Propositions de Claude, **à valider par Jérôme** (réglages dans `src/episodes/ep3a/donnees.js`) :

- **Quatre masses marquées, suspendues une à la fois**, et non quatre masses de 25 g empilées : la pile ne tiendrait pas dans le dessin du montage.
- **L'écart au lâcher n'est plus mesuré** : l'épisode 2 a montré qu'il ne change rien. Le joueur tire librement, jusqu'à 4 cm. Sur le ressort raide, le maximum tombe à 2,5 cm pour 50 g et à **1 cm pour 25 g**, parce que le ressort doit rester étiré : mouvement très petit et très vif, à juger sur le téléphone.
- **Le ressort raide est dessiné d'un fil plus épais et plus sombre.**
- **L'échauffement** pose la première question du cadrage sur un carré dessiné (aire multipliée par 4, côté multiplié par ?), pour ne pas supposer que le joueur connaît déjà $T$.
- **Le geste vécu** : une règle en plastique qui vibre au bord d'une table, avec puis sans gomme au bout.
- **Le titre** affiche « Le jeu de masses » jusqu'à la trouvaille, puis « Masse et raideur ».
- **Scène 2, la division** : le joueur divise lui-même la première durée par cinq ; pour les sept suivantes, l'application le fait pour lui et le dit. C'est toujours Giac qui calcule.
- **Scène 2, la courbe** : aucune courbe n'est tracée. Une droite part de l'origine et passe par le premier point ; les trois autres points passent en dessous. C'est ce qui montre que $T$ n'est pas proportionnelle à $m$.
- **Scène 2, les trois boutons** : chacun peut être essayé, dans n'importe quel ordre, autant de fois qu'on veut. Le bouton « Changer de ressort » n'apparaît qu'avec $T^2$.
- **Scène 2, le ressort raide** : le graphique reste en $T^2$ ; l'application divise et élève au carré à chaque mesure. Les deux droites sont comparées à 100 g : $T^2$ quatre fois plus petit, $T$ deux fois plus petite.
- **L'idéalisation « le ressort ne pèse rien »** est rappelée dans le bloc « ce qu'on admet » dès que la droite passe par l'origine.
- **Scène 3, deux comparaisons** à 2 cm d'écart, lâchées au même instant : 25 g et 100 g sur le ressort souple (même force, la légère va deux fois plus vite), puis 100 g sur les deux ressorts (force quatre fois plus grande). Avant la première, le joueur prévoit laquelle prendra de la vitesse le plus vite.
- **Scène 3, aucun nombre** : deux flèches seulement, la force de rappel et la vitesse. $F = m\,a$ est écrit à la fin, avec le mot « accélération », et présenté comme un constat non démontré.
- **La trouvaille** nomme « redresser une courbe », « $T^2$ proportionnel à la masse », le rôle de la raideur et l'inertie ; elle montre le tableau du joueur. Le geste de la règle qui vibre y revient, avec le son plus grave.
- **La pastille « inertie »**, vérifiée le 19 novembre 2026 dans le Trésor de la langue française. Elle cite Descartes (1648), d'après la rubrique d'étymologie du dictionnaire : citation à relire sur la page avant diffusion.
- **La porte** propose trois réponses à « peut-on prévoir la période sans la mesurer ? ».

À regarder en priorité sur le téléphone :

- le ressort raide avec 25 g : un écart d'un centimètre au plus, quatre allers-retours par seconde. Est-ce lisible ?
- la rangée des quatre boutons de masse, au-dessus du montage : se touche-t-elle bien ?
- les huit mesures à la suite : est-ce trop long, malgré les cinq allers-retours ?
- la scène 3 : les deux montages côte à côte restent-ils fluides, et les flèches lisibles ?
- la durée de l'épisode (le cadrage demande dix minutes au plus).

| Tranche | Contenu | État |
|---|---|---|
| 1 | Banc de mesure partagé, accueil, dispositif, échauffement, scène 1 (pari) | écrite le 19 novembre 2026, à essayer sur le téléphone |
| 2 | Scène 2 : huit mesures, graphique, trois redressements, second ressort | écrite le 19 novembre 2026, à essayer sur le téléphone |
| 3 | Scène 3 (les flèches), trouvaille, porte | écrite le 19 novembre 2026, à essayer sur le téléphone |

## Épisode 2 : ce qui est décidé, ce qui reste à valider

Décisions de Jérôme (18 novembre 2026) :

- **Un nouveau ressort, plus souple** (4 N/m, une masse de 100 g), annoncé comme tel. Un aller-retour dure presque une seconde. Avec le ressort de l'épisode 1, le mouvement était trop vif, ou l'amplitude trop petite.
- **L'amplitude est calculée** : la position de lâcher lue sur la règle, moins la position de repos lue aussi. Le joueur tire librement ; la position se cale au demi-centimètre.
- **L'application chronomètre dix allers-retours** (valeur lue) ; Giac divise par dix (période calculée). Le chronomètre est parfait, sans dispersion.
- **Un écran d'accueil sans mémoire.** Le pari de la porte de l'épisode 1 est donc reposé dans la scène 1 de l'épisode 2. (Depuis le 22 novembre 2026, l'accueil retient les épisodes traversés ; il ne retient toujours pas les réponses, et le pari reste reposé.)
- **Trois ajouts au scénario du cadrage** : la scène « Terre et Lune », placée juste après le dispositif ; le réglage de la vitesse par le joueur dans la scène des flèches ; le mode « compter au pouls ».
- **Le geste algébrique** : trois gestes vérifiés par Giac. Remplacer $x$ par $2x$, sortir le 2, reconnaître $F$.

Propositions de Claude, **à valider par Jérôme** (réglages dans `src/episodes/ep2/donnees.js`) :

- **La scène « Terre et Lune » du début est statique** : rien n'y oscille. La mesure chronométrée sur la Lune est un détour facultatif, à la fin de la scène 2.
- **Lâcher vers le bas seulement**, de 0,5 à 6 cm. C'est le libellé de la question de départ, et la place manque en dessous.
- **Trois mesures** dans la scène 2 ; la consigne suggère de doubler la première amplitude. Une amplitude déjà mesurée est refusée.
- **La seconde masse de la scène 3 est une marionnette** pendant le réglage de vitesse, et la scène le dit. Quatre réglages : aussi vite, 1,5 fois, 2 fois, 3 fois plus vite.
- **Le pendule** fait 25 cm et se lâche à 10° puis à 60°. La scène annonce « environ 7 % » de plus, calculé par Giac à partir des deux durées lues ; la valeur exacte du monde est 7,3 %.
- **Le titre** affiche « Le lustre de Pise » jusqu'à la trouvaille, puis « L'isochronisme ».
- **L'accroche est racontée au conditionnel** (« on raconte que ») : le récit du lustre n'est pas établi, et c'est le sujet de la carte « vrai ou légende ? ».
- **Les pastilles** : oscillation, période, amplitude, isochrone, vérifiées dans le Trésor de la langue française. Celle d'« oscillation » s'écarte de l'inventaire : le dictionnaire donne pour *oscillum* « balançoire », sans le petit masque.
- **La porte** propose quatre réponses à « qu'est-ce qui change la période ? ».

À regarder en priorité sur le téléphone :

- la fluidité du mouvement, surtout avec les deux montages côte à côte de la scène 3 ;
- le geste « tirer puis lâcher » : l'anneau se saisit-il bien, tout en bas de l'écran ?
- la lisibilité des deux montages et de leurs flèches ;
- la durée de l'épisode : six mesures de dix secondes font déjà une minute d'attente.

## Comment c'est fait

- **Svelte 5** dessine l'écran, **Vite 8** assemble les fichiers, **Capacitor 8** emballe le tout dans une application Android.
- **Giac** (le moteur de calcul de Xcas, GPL3) fait les calculs avec unités. Il est embarqué : `public/vendor/giac/giacwasm.js`.
- **KaTeX** dessine les formules.
- **MathLive** 0.111.4 (licence MIT, version épinglée) est la case où l'élève écrit une formule, dans « Ma séance » et l'Olympiade, avec un pavé de touches à l'écran (`src/clavier/`, depuis le 10/12/2026). Comme three.js pour la paillasse, il est chargé **seulement** quand une réponse est à taper : un morceau à part de 216 Ko compressés (792 Ko sans compression), que les autres écrans ne téléchargent pas. Ni polices ni sons de plus : il prend les polices de KaTeX, que le jeu déclare déjà pour ses énoncés. Le clavier du téléphone ne s'ouvre pas (le pavé le remplace) ; sur un ordinateur, on tape aussi au clavier (`/` fait une fraction, `sqrt` une racine, `^` une puissance, Entrée passe à la case suivante puis valide). S'il ne se charge pas, l'écran le dit et propose de recharger la page.
- Rien n'est chargé depuis Internet pendant l'utilisation.

## Décisions de conception (Jérôme, 17 novembre 2026)

- **Cadre web** : un framework léger. Svelte 5 avec Vite a été retenu pour sa lisibilité.
- **Allongement** : il n'est pas lu directement. Le joueur fait deux lectures sur la règle, puis une soustraction ; l'allongement est une valeur calculée.
- **Valeur de g** (scène 3, à venir) : 10 N/kg par défaut, avec un commentaire sur l'arrondi, qui sert à apprendre à manier les ordres de grandeur. Un réglage permet de revenir à 9,81 N/kg.
- **Le monde simulé n'arrondit pas** : le ressort obéit toujours à g = 9,81 N/kg (`src/lib/ressort.js`). L'arrondi ne concerne que les calculs du joueur.
- **Lectures sans hasard** : la règle se lit au millimètre, sans dispersion. La place des incertitudes de mesure reste à décider.
- **Identifiant de l'application** : `fr.jeuphysique.essaigiac` est provisoire. Il devra être fixé avant toute publication sur le Play Store.

## Scène 2 : ce qui est décidé, ce qui reste à valider

Décision de Jérôme (17 novembre 2026) :

- **Trois flèches** : le poids, la force du ressort et leur somme. Sur un ressort vertical chargé, la flèche du ressort ne se retourne pas quand on soulève les masses : tant que le ressort est étiré, il tire vers le haut. C'est la somme des deux forces qui se retourne. `CADRAGE.md` a été corrigé en ce sens.

Propositions de Claude, **à valider par Jérôme** (réglages dans `src/episodes/ep1/donnees.js`) :

- **Deux masses suspendues** pendant la scène, et non quatre : il reste autant de place pour tirer que pour soulever.
- **Aucun nombre affiché** : les forces ne sont que des flèches. Leur valeur en newtons demande $g$, qui n'arrive qu'à la scène 3. La règle « toute valeur affichée a une origine » n'a donc rien à porter ici.
- **Deux limites au déplacement** : vers le haut, la position à vide (le ressort n'y tire plus ; on ne le comprime pas) ; vers le bas, la position mesurée avec quatre masses (au-delà, la scène 1 n'a rien mesuré).
- **Un anneau sous les masses** sert de poignée : le doigt qui le tient ne cache ni les masses ni les flèches.
- **Deux questions** : la longueur de la flèche du ressort au repos (une mauvaise réponse est montrée par sa conséquence, sans dire « faux ») ; puis une prévision avant de soulever les masses.
- **Le graphique de la scène 1 reste affiché**, avec un curseur qui suit le ressort : c'est lui qui justifie la longueur de la flèche du ressort.
- **Le joueur avance à son rythme** : aucune phase ne se termine toute seule.
- **Ce qui est admis** est listé dans un bloc repliable, sous le graphique (`ADMIS_SCENE_2`).
- **Les noms** « force de rappel » et « raideur » ne sont pas prononcés : ils attendent la trouvaille.

À regarder en priorité sur le téléphone :

- l'anneau se saisit-il bien, et le doigt laisse-t-il voir les trois flèches ?
- la consigne, en haut, se lit-elle pendant qu'on retient les masses ?
- les flèches et leurs noms sont-ils assez gros ?
- sur un écran moins haut que le Galaxy S24 Ultra, les boutons du bas demandent-ils de faire défiler ?

## Découpage de l'épisode 1

| Tranche | Contenu | État |
|---|---|---|
| 1 | Socle, dispositif, scène 1 (suspendre, graphique, pari) | livrée le 17 novembre 2026 |
| 2 | Scène 2 : les flèches (poids, force du ressort et leur somme) | écrite le 17 novembre 2026, à essayer sur le téléphone |
| 3 | Scène 3 : la formule en tuiles, isoler $k$, réglage de g | écrite le 17 novembre 2026, à essayer sur le téléphone |
| 4 | Scène 4 : le défi, peser un objet inconnu, surcharge | écrite le 17 novembre 2026, à essayer sur le téléphone |
| 5 | Accroche, échauffement, trouvaille, carte souvenir, porte | écrite le 17 novembre 2026, image de la carte ajoutée le 18 |

## Tranches 3 à 5 : ce qui reste à valider

Ces tranches ont été écrites par Claude le soir du 17 novembre 2026, sans Jérôme, à partir du cadrage.

**Validé par Jérôme le 18 novembre 2026**, après avoir joué tout l'épisode sur son téléphone : les gestes algébriques, le signe moins avec les mêmes lettres, les mesures « faites pour le joueur », les réglages du défi (250 g, écart d'un gramme, limite à 420 g), le titre en deux temps, le « vrai ou légende ? » et la légende de l'image. **Deux points modifiés à sa demande** : la valeur de $k$ gardée (la pente, lue au triangle) et la pastille « élastique » (les deux étages du mot grec). Le triangle de pente reste **à essayer sur le téléphone**.

Scène 3, la formule :

- **Sept phases** : la loi en mots, le poids et $g$, les tuiles, isoler $k$, calculer $k$, la pente, le signe moins.
- **Les tuiles** traduisent une phrase affichée (« F vaut k fois x ») : c'est la réponse au point fragile « l'assemblage peut tourner au tâtonnement ». Une formule différente est relue en mots, sans dire « faux ». Giac accepte aussi $F = x\,k$.
- **Les gestes algébriques** offerts : diviser ou multiplier les deux membres par la lettre touchée, simplifier, échanger les membres, annuler. Chaque geste est vérifié par Giac avant d'être appliqué. Le cadrage range le choix des gestes parmi les décisions à ne pas trancher sans Jérôme : ceux-ci sont le minimum pour isoler $k$.
- **Diviser par $x$** : la scène rappelle que c'est permis parce que $x$ n'est pas nul.
- **$k$ est calculé ligne par ligne**, puis **lu comme une pente** : c'est la pente qui est gardée pour la suite (décision de Jérôme, 18 novembre 2026).
- **La pente** se lit sur un nouveau graphique, la force en fonction de l'allongement, avec un **triangle de pente** : le joueur touche deux de ses points, et Giac divise l'écart de force par l'écart d'allongement. Les mesures du second ressort (40 N/m) sont « faites pour le joueur », et la scène le dit.
- **Le signe moins** : la scène dit en toutes lettres que l'on change de point de départ ($x$ devient l'écart à la position de repos, $F$ la somme des deux forces), mais elle garde les mêmes lettres, comme le cadrage.

Scène 4, le défi :

- **L'objet inconnu** pèse 250 g ; il est dessiné comme une masse marquée « ? ».
- **Multiplier la force par $g$** au lieu de la diviser : c'est Giac qui refuse, à cause des unités.
- **La balance** donne 250 g, le ressort 251 g : l'écart est commenté.
- **La surcharge** : limite d'élasticité à 420 g, puis un supplément d'allongement qui grandit comme le carré du dépassement (`src/lib/ressort.js`). Les mesures à 500, 600 et 700 g sont faites pour le joueur, parce que la règle du montage est trop courte.

Tranche 5 :

- **Le titre** de l'épisode ne nomme Hooke qu'à partir de la trouvaille ; avant, il affiche « Le message codé ».
- **L'échauffement** : une erreur ouvre un détour d'une ou deux phrases, puis le joueur réessaie.
- **Les pastilles étymologiques** : ressort, élastique, force, vecteur, vérifiées dans le Dictionnaire de l'Académie française (9e édition). Celle d'« élastique » a été recoupée le 18 novembre 2026 avec le Trésor de la langue française : le grec *elastos* veut dire « étiré, ductile », et vient du verbe *elaunô*, « pousser ». La pastille donne les deux étages, et l'inventaire du projet a été corrigé.
- **Le « vrai ou légende ? »** porte sur le rôle prêté à Newton dans la disparition du portrait de Hooke.
- **L'image de la carte** : la planche des ressorts du livre de 1678, choisie par Jérôme et intégrée le 18 novembre 2026 (voir `CREDITS-IMAGES.md`). Sa légende est une proposition.
- **Les sources** de l'anecdote sont rangées dans `src/episodes/ep1/histoire.js` et affichées sur la carte.

## Où est quoi

```
index.html                 la page d'entrée, presque vide
essais/                    les scripts Python qui jouent un épisode de bout en bout dans Chrome
                           (lignes M et V) ; mode d'emploi dans essais/LISEZ-MOI.md
src/main.js                le point de départ du programme
src/App.svelte             le composant principal : choix de l'écran (accueil ou épisode),
                           chargement de Giac, bandes des barres d'Android, ascenseur
src/app.css                couleurs et réglages communs
src/lib/                   la logique pure, sans affichage
  valeurs.js                 une valeur et son origine (lue, calculée, admise)
  ressort.js                 le modèle du ressort : « le monde » de l'épisode 1 (allongement et forces)
  oscillateur.js             le monde des épisodes 2 et 3a : la masse qui oscille au bout du ressort
  pendule.js                 le pendule, contre-exemple de l'épisode 2
  temps.js                   faire avancer le temps d'une expérience, lire le chronomètre
  horloge.svelte.js          la boucle qui fait avancer le temps, image après image
  giac.js                    charger Giac et lui parler
  couplage.js                deux masses reliées par un petit ressort (épisode V1) : positions, énergies, forces
  file.js                    la file de masses et de ressorts (épisode V2) : la règle des voisins, un pas de calcul, le chronométrage
  corde.js                   la corde tendue (épisode V3) : célérité, fréquences, corde pincée, corde secouée à un bout
  air.js                     l'air qui porte le son (épisode V4) : Newton, Laplace, la température, le piston, la pompe
  interferences.js           deux ondes au même endroit (épisodes V5 et V6) : trajets, flèches, niveau au micro, battements, franges
  arbre.js                   l'arbre d'expression : une formule, ses deux écritures, ses gestes
  fiche.svelte.js            quelle fiche d'origine est ouverte
  *.test.js                  les tests
src/composants/            les morceaux d'écran réutilisables
  EnTete.svelte              le bandeau d'un épisode, avec le retour à l'accueil
  Chronometre.svelte         l'affichage du chronomètre
  Question.svelte            une question au milieu d'une scène : une bonne réponse, un commentaire par réponse (ligne de la vague)
  BancDeMesure.svelte        le montage et son chronomètre : tirer, lâcher, compter les allers-retours
  CourbesTemps.svelte        des courbes en fonction du temps, superposées
  Pendule.svelte             le dessin du pendule et de son rapporteur
  Admis.svelte               le bloc repliable « ce qu'on admet ici »
  Formule.svelte             une formule dessinée par KaTeX
  ValeurAffichee.svelte      un nombre que l'on peut toucher
  FicheOrigine.svelte        le panneau « d'où vient ce nombre ? »
  Montage.svelte             le dessin : ressort, règle, loupe, masses ; pour la scène 2,
                             les masses que l'on déplace et les flèches
  Fleche.svelte              une flèche de force
  Choix.svelte               une question à choix
  Graphique.svelte           le graphique, le pari, et le curseur de la scène 2
src/carte/                   LA CARTE DE L'ACCUEIL
  Carte.svelte               l'écran : la carte, les boutons des étapes, la fiche
  monde.js                   les îles, leurs sentiers, leurs décors, les liens, la place des îles
  laboratoire.js             l'île du laboratoire : quelle étape ouvre quel défi de l'atelier des
                             formules, et quelle carte du Chimiodex la fait passer pour traversée
  parentheses.js             l'île des parenthèses : quelle étape ouvre quelle compétence de l'appli
                             de la famille, et ce que l'appli dit du joueur (voir CARTE-MAQUETTE.md, 11)
  chantiers.js               les étapes « en construction » : dessinées sur la carte, pas encore codées
                             (vérifié par chantiers.test.js ; voir LIGNE-AIR.md, 5)
  geometrie.js               la vue de trois quarts, la fabrication d'une île, l'état des épisodes
  dessin.js                  le dessin de la carte (du texte SVG)
  pictos.js                  les pictogrammes, un par étape
  episodes.js                la liste des épisodes, ligne par ligne (titres, résumés)
  iles/                      les 22 îles nouvelles : résumés et pictogrammes, une île par fichier
  iles-de-l-ocean.js         ces îles : nom, région, place sur la carte
  lignes-de-l-ocean.js       leurs lignes, assemblées pour la carte
  carte.test.js              les tests de tout ce dossier (laboratoire.test.js pour l'île du laboratoire,
                             parentheses.test.js pour celle des parenthèses)
src/ocean/                   L'OCÉAN : les mers, les archipels, les îles, les cartes (voir OCEAN.md)
  Ocean.svelte               l'écran et ses quatre niveaux, le fil d'Ariane
  FicheDeLIle.svelte         la fiche d'une île : idée, étapes, cartes, la carte en grand
  PlancheDesCartes.svelte    les 106 cartes côte à côte, pour relire (adresse #ocean-cartes)
  PastilleDIle.svelte        le rond d'une île, avec son symbole
  ocean.js                   la logique : étapes, cartes gagnées, comptes, lieux (ocean.test.js)
  catalogue.js, cartes.js, figures.js   FABRIQUÉS par outils/ocean/fabriquer.mjs : ne pas les
                             modifier à la main (fabrique.test.js vérifie qu'ils sont à jour)
src/composants/CarteDeLOcean.svelte  une carte de l'océan : recto, verso, dos
outils/ocean/                la fabrique de l'océan et ses sources, venues de l'ébauche
src/lib/pression.js          l'île « Le poids de l'air » : la force de l'air sur une surface, dite en kilos,
                             le poids d'une colonne d'eau, le rapport des deux (pression.test.js)
src/lib/progression.js       la mémoire du parcours : lire et écrire le carnet de l'appareil
src/lib/progression.svelte.js  la même mémoire, vivante : les écrans la regardent
src/lib/journal.js           le journal : une liste de faits qu'on ne fait qu'allonger (3 décembre 2026) ;
                             voir REGISTRE-ET-JOURNAL.md à la racine du dépôt
src/lib/journal.svelte.js    le même journal, vivant ; la progression y lit ses étapes traversées
src/lib/depot.js             le dépôt du journal chez l'appli de la famille (4 décembre 2026) : qui joue,
                             quoi déposer, quoi recevoir, la question « Cet appareil est-il à toi ? » ;
                             voir REGISTRE-ET-JOURNAL.md, section 3
src/lib/depot.svelte.js      le même dépôt, vivant : une synchronisation à la fois, la surveillance de l'onglet
src/composants/QuestionAppareil.svelte  le bandeau de la question
src/registre/                le registre des cartes validées : le fond de chaque carte relue, et son empreinte
outils/registre/registre.mjs l'outil qui valide, révise ou retire une carte du registre
src/lib/titres.js            la liste des titres des étapes et des cartes, tirée des îles
outils/titres/titres.mjs     l'outil qui écrit cette liste dans ../commun/titres-du-jeu.js,
                             pour la page du parent ; voir ../UN-SEUL-DEPOT.md, section 3
src/lib/hote.js              l'appli qui a ouvert le jeu, l'« hôte » : où lui demander le suivi du
                             joueur, comment lire sa réponse avec prudence, où ouvrir une étape,
                             et quand la relire (retour sur l'onglet, note touchée par un autre onglet)
src/lib/hote.svelte.js       la même chose, vivante : la carte et la liste la regardent
src/episodes/Accueil.svelte  la liste des épisodes en colonne (bouton « Liste » de la carte)
src/lib/energie.js         le monde des épisodes 5a et 5b : le ressort couché, ses deux énergies, les jauges
src/episodes/ep5a/         l'épisode 5a, « Les deux jauges » (BancHorizontal et Jauges servent aussi au 5b)
src/episodes/ep5b/         l'épisode 5b, « Le lanceur de billes » (GestesGuides : les gestes algébriques par choix)
src/episodes/ep6a/         l'épisode 6a, « L'horloge qui retarde » (PendulePlein : le pendule de face, sert aussi au 6b)
src/episodes/ep6b/         l'épisode 6b, « Le clou de Galilée »
src/lib/liaison.js         le monde des épisodes 7a et 7b : la lumière qui pousse, le spectre, la liaison de Morse
src/episodes/ep7a/         l'épisode 7a, « La liaison-ressort » (Molecule et Spectre servent aussi au 7b)
src/episodes/ep7b/         l'épisode 7b, « L'hydrogène lourd »
src/lib/paillasse.js       le monde de la ligne de l'eau : atomes, trous, liaisons, molécules, bilan, équations
src/composants/Paillasse3D.svelte  la paillasse en 3D (three.js chargé à la demande), et sa liste de secours
src/lib/molecule-3d.js     la molécule en 3D des cartes du Chimiodex : tourner, projeter, ranger du plus loin au plus près
src/composants/Molecule3D.svelte  son dessin en SVG (sans three.js), la rotation, le doigt et le clavier
src/lib/paillasse-gants.js la paillasse des gants de l'atelier des formules : serrer, lâcher, faire le point, placer les boules
src/episodes/labo/PaillasseDesGants.svelte  son dessin en SVG et ses gestes ; elle s'ouvre après une formule fausse
src/episodes/c1/, c2/, c3/  les épisodes C1 « Défaire l'eau », C2 « Refaire l'eau », C3 « La flamme qui fabrique de l'eau »
src/episodes/c4/           l'épisode C4 « Pourquoi H₂O et pas HO ? » (Volumes : les volumes de gaz dessinés en boîtes)
src/composants/BilanAtomes.svelte  le bilan compté des atomes, avant et après (C1, C3)
src/lib/geoplan.js         le monde de l'épisode M1 : les carreaux, le carré penché, l'angle, la base soixante
src/episodes/m1/           l'épisode M1, « Le carré de la diagonale » (entier)
  EpisodeM1.svelte           le chef d'orchestre
  donnees.js, histoire.js    la déclaration du concepteur ; la tablette et ses sources
  dessin.js                  deux outils pour les dessins : écrire des points, suivre le doigt
  Grille.svelte              le quadrillage du géoplan
  Clous.svelte, Tablette.svelte   un nombre écrit en clous ; la tablette et ses quinze lignes
  TroisCarres.svelte         le triangle et ses trois carrés, dont on pousse le sommet
  Accroche, Dispositif, Echauffement, ScenePari, SceneCompter, SceneJauge   (première partie)
  SceneBaguettes, SceneDecoupage, SceneFormule, SceneIsoler, SceneLogique,
  Defi, Trouvaille, CarteSouvenir, Porte                                    (seconde partie)
src/lib/ombres.js          le monde de l'épisode M2 : le Soleil, l'ombre d'un objet, l'ombre qui dépasse d'une pyramide, la droite par des points
src/episodes/m2/           l'épisode M2, « L'ombre de la pyramide » (entier)
  EpisodeM2.svelte           le chef d'orchestre
  donnees.js, histoire.js    la déclaration du concepteur ; la pyramide, Thalès et leurs sources
  Paysage.svelte             le dessin partagé : la pyramide, le Soleil qu'on déplace, les ombres, le bâton en grand
  BoutonsDuSoleil.svelte     « Plus haut » et « Plus bas », pour qui ne veut pas glisser le doigt
  GraphiqueOmbres.svelte     le graphique des deux ombres, dont l'axe descend sous zéro
  Accroche, Dispositif, Echauffement, ScenePari, SceneBonMoment, SceneHeures   (première partie)
  SceneRayons, SceneFormule, Defi, Trouvaille, CarteSouvenir, Porte           (seconde partie)
src/lib/regions.js         le monde de l'épisode M3 : points sur un cercle, cordes, régions du disque, leur nombre
src/lib/euclide.js         la figure d'Euclide : le triangle, ses trois carrés, la pièce à chaque instant des trois gestes
src/episodes/m3/           l'épisode M3, « La figure qui prouve »
  EpisodeM3.svelte           le chef d'orchestre
  donnees.js, histoire.js    la déclaration du concepteur ; Euclide, les Éléments et leurs sources
  Cercle.svelte              le dessin partagé : le cercle, ses points, ses cordes, ses régions coloriées
  FigureEuclide.svelte       le dessin partagé : la figure d'Euclide, ses pièces, sa poignée rouge
  Accroche, Dispositif, Echauffement, ScenePari, SceneRegions                 (première partie)
  SceneEuclide, ScenePas, SceneFormule, Defi, Trouvaille, CarteSouvenir, Porte (seconde partie)
src/lib/coniques.js        le monde de l'épisode M4 : la tache d'une lampe sur un mur, la courbe à la ficelle, la lumière qui rebondit
src/episodes/m4/           l'épisode M4, « Le cône coupé »
  EpisodeM4.svelte           le chef d'orchestre
  donnees.js, histoire.js    la déclaration du concepteur ; Apollonius, les Coniques et leurs sources
  Lampe.svelte               le dessin partagé : la lampe de profil, et le mur de face avec sa tache
  LampeEnVolume.svelte       ESSAI : la même scène en trois dimensions (three.js)
  VueDeLaLampe.svelte        ESSAI : les deux boutons « Deux vues » / « En volume », et le dessin choisi
  volume.js                  ESSAI : le repère de la scène en volume, la place de la caméra (et ses tests)
  vue.svelte.js              ESSAI : la façon de voir choisie par le joueur
  dessin.js                  le quadrillage de la courbe à la ficelle : des carreaux aux unités du dessin
  Accroche, Dispositif, ScenePari, SceneLampe, SceneFicelle, SceneRedresser   (jusqu'à la manipulation)
  SceneDistances, SceneFormule, Defi, Trouvaille, CarteSouvenir, Porte        (la suite)
src/lib/cordes.js          le monde de l'épisode M5 : la corde d'un angle, la table, les trois rapports, la visée d'un arbre
src/episodes/m5/           l'épisode M5, « La table des cordes »
  EpisodeM5.svelte           le chef d'orchestre
  donnees.js, histoire.js    la déclaration du concepteur ; Hipparque, sa table perdue et leurs sources
  Cercle.svelte              le dessin partagé : le cercle, ses deux rayons, la corde, le triangle de la demi-corde
  Accroche, Dispositif, ScenePari, SceneTable, SceneDemiCorde, SceneFormule, Defi, Trouvaille, CarteSouvenir, Porte
src/lib/monocorde.js       le monde de l'épisode M6 : la loi des cordes, la corde pincée et ses formes simples
src/episodes/v1/           l'épisode V1, « Deux horloges qui s'accordent » (ligne de la vague)
  EpisodeV1.svelte           le chef d'orchestre : les douze étapes et le carnet
  donnees.js                 la déclaration du concepteur : nombres, questions, origines
  histoire.js                Huygens, Georgia Tech, la pastille, et leurs sources
  DeuxMasses.svelte          le dessin du montage : murs, ressorts, masses, flèches
  JaugeTrois.svelte          la jauge d'énergie à trois parts
  Accroche, Dispositif, ScenePari, SceneEchange, SceneEnsemble, SceneFleches,
  SceneFormule, Defi, Trouvaille, CarteSouvenir, Porte      une étape par fichier
src/episodes/v2/           l'épisode V2, « La file de ressorts » (ligne de la vague)
  EpisodeV2.svelte           le chef d'orchestre : les onze étapes et le carnet
  donnees.js                 la déclaration du concepteur : nombres, questions, origines
  histoire.js                Jean Bernoulli, Lagrange, la ola, les pastilles, et leurs sources
  simulation.svelte.js       la file qui vit à l'écran : le poussoir, la main, le guet des repères
  File.svelte                le dessin de la file : masses, repères, voisines, flèches
  Accroche, Dispositif, ScenePari, SceneMesures, SceneFleches, SceneFormule,
  Defi, Trouvaille, CarteSouvenir, Porte      une étape par fichier
src/episodes/v3/           l'épisode V3, « La note de la corde » (ligne de la vague)
  EpisodeV3.svelte           le chef d'orchestre : les douze étapes et le carnet
  donnees.js                 la déclaration du concepteur : nombres, questions, origines
  histoire.js                Mersenne, Vincenzo Galilei, Sauveur, Melde, Hertz, et leurs sources
  Corde.svelte               le dessin de la corde : poulie, poids, chevalet, enveloppe, nœuds et ventres
  CordePincee.svelte         la corde qu'on pince : le ralenti, l'extinction, le son
  CordeSecouee.svelte        la corde dont une main secoue le bout, à une cadence réglable
  Accroche, Dispositif, ScenePari, SceneMesures, SceneRetour, SceneFuseaux,
  SceneFormule, Defi, Trouvaille, CarteSouvenir, Porte      une étape par fichier
src/episodes/v4/           l'épisode V4, « Le son a besoin d'air » (ligne de la vague, épisode d'enquête)
  EpisodeV4.svelte           le chef d'orchestre : les dix étapes et le carnet
  donnees.js                 la déclaration du concepteur : nombres, questions, origines
  histoire.js                Boyle, Newton, 1738, Laplace, 1822, Colladon, et leurs sources
  sons.js                    les bruits de l'épisode : tic-tac, coup de canon, tonnerre
  Cloche.svelte              le dessin de la pompe à air : la cloche, la montre, les points d'air
  Nuit.svelte                le dessin de la nuit : deux collines, la lueur, le bruit en route
  Piston.svelte              le dessin du piston, qui glisse lentement ou d'un coup
  Accroche, SceneNewton, SceneCanon, SceneLaplace, SceneMesure, Defi,
  Trouvaille, CarteSouvenir, Porte      une étape par fichier
src/episodes/v5/           l'épisode V5, « Deux ondes au même endroit » (ligne de la vague)
  EpisodeV5.svelte           le chef d'orchestre : les onze étapes et le carnet
  donnees.js                 la déclaration du concepteur : nombres, questions, origines
  histoire.js                Young, Lueg, les pastilles, et leurs sources
  sons.js                    le son du micro (une note qui suit l'aiguille), et les deux cordes jouées ensemble
  Cuve.svelte                la cuve à ondes, dessinée sur une toile (<canvas>)
  Salle.svelte               la salle vue de dessus : haut-parleurs, rail, micro que l'on tire
  Aiguille.svelte            la jauge du niveau du son
  DeuxFleches.svelte         deux flèches mises bout à bout, et leur somme
  Battements.svelte          la force du son pendant une seconde
  Accroche, Dispositif, ScenePari, SceneReleves, SceneFleches, SceneFormule,
  Defi, Trouvaille, CarteSouvenir, Porte      une étape par fichier
src/episodes/parts/        les cinq étapes du primaire de l'île « Les parts du gâteau » (LIGNE-PARTS.md)
  EpisodeParts1 à 5.svelte   une étape : elle nomme sa scène et ses défis
  Etape.svelte               les cinq moments d'une étape : scène, défis, trouvaille, carte, porte
  Scene1 à 5.svelte          la scène de chaque étape : un pari, puis un geste qui tranche
  Defis1 à 5.svelte          les trois défis de chaque étape, le troisième est un piège
  CadreDeDefi.svelte         l'habillage commun d'un défi : rang, consigne, verdict, bouton
  Trouvaille, CarteGagnee, Porte      les trois derniers moments
  Plat, Disque, Fraction, Coupe, Bande, Partage      les dessins
  glisser.js                 le geste de glisser, au doigt ou à la souris
  donnees.js                 tous les textes, les défis, les verdicts
  histoire.js                l'origine des mots « fraction », « numérateur », « dénominateur », et les sources
src/lib/parts.js           le calcul des fractions, en nombres entiers
src/episodes/air1/         l'étape 1 de l'île « Le poids de l'air », « Le verre retourné » (LIGNE-AIR.md)
  EpisodeAir1.svelte         le chef d'orchestre : les sept écrans et le carnet
  donnees.js                 la déclaration du concepteur : le verre, les trois calculs de Giac, les paris
  histoire.js                l'origine des mots, l'atmosphère normale de 1954, le « vrai ou légende ? », les sources
  Verre.svelte               le dessin : le verre, la carte, la main, le doigt, les flèches de l'air
  Accroche.svelte            l'écran d'ouverture
  SceneRetourne.svelte       retourner le verre, puis le pencher dans tous les sens
  SceneTrou.svelte           le gobelet percé : le doigt levé, tout tombe
  ScenePesee.svelte          l'ouverture sur un quadrillage, les trois nombres, les deux barres
  Trouvaille.svelte          les noms : la pression de l'air, l'atmosphère
  CarteSouvenir.svelte       la carte souvenir et ses sources
  Porte.svelte               la porte vers l'étape 2
  donnees.test.js            les tests des nombres et des textes de l'étape
src/episodes/v6/           l'épisode V6, « La lumière fait des franges » (ligne de la vague, épisode d'enquête)
  EpisodeV6.svelte           le chef d'orchestre : les dix étapes et le carnet
  donnees.js                 la déclaration du concepteur : nombres, questions, origines
  histoire.js                Young en 1803 et 1807, Fresnel, Poisson, Arago, et leurs sources
  Prevision.svelte           les deux prévisions, vues de dessus : des grains, ou une onde
  Franges.svelte             l'écran vu de face, colorié tranche par tranche, et sa règle
  Mesureur.svelte            viser deux franges, compter les intervalles, calculer le pas
  Triangles.svelte           la figure des deux triangles de même forme
  OmbreDuDisque.svelte       l'ombre d'un disque, et le point brillant en son centre
  Accroche, SceneYoung, SceneMesure, SceneTriangles, Defi, SceneFresnel,
  Trouvaille, CarteSouvenir, Porte      une étape par fichier
src/episodes/m6/           l'épisode M6, « La machine à prévoir »
  EpisodeM6.svelte           le chef d'orchestre
  donnees.js, histoire.js    la déclaration du concepteur ; Euler, d'Alembert, la corde vibrante et leurs sources
  Monocorde.svelte           le dessin partagé : la planche, la corde, le chevalet qui glisse, la règle
  son.js                     faire jouer une note au téléphone, à une fréquence donnée
  Accroche, Dispositif, ScenePari, SceneMesures, SceneFormes, SceneFormule, Defi, Trouvaille, CarteSouvenir, Porte
src/lib/disque.js          le monde de l'épisode 4 : le disque, son plot, l'ombre, la molette
src/episodes/ep4/          l'épisode 4, « Les lunes de Jupiter »
  Episode4.svelte            le chef d'orchestre (le niveau « prouver » est facultatif)
  donnees.js, histoire.js    la déclaration du concepteur ; l'histoire et ses sources (le livre de 1610)
  BancOmbre.svelte           le dessin : ressort et masse devant un mur, disque, lampe, ombre
  Scene1Superposer.svelte    la scène 1 : la molette, l'arrêt sur image, cinq tours chronométrés
  Scene2Fleches.svelte       la scène 2 : rayon, vitesse, accélération et leurs ombres
  Scene3Vitesses.svelte      la scène 3 (prouver) : le cercle des vitesses
  Scene4Preuve.svelte        la scène 4 (prouver) : T = 2π √(m/k) démontrée
  Defi.svelte                le défi : au sixième de la période ; l'ombre déroulée
  Accroche, Dispositif, Echauffement, Trouvaille, CarteSouvenir, Porte
src/episodes/ep3b/         l'épisode 3b, « Peser un astronaute »
  Episode3b.svelte           le chef d'orchestre
  donnees.js                 la déclaration du concepteur : combinaisons, mesures, chaise de Skylab
  histoire.js                l'accroche, la carte, les pastilles et leurs sources (NASA)
  Scene1Unites.svelte        la scène 1 : le newton, la raideur, assembler m et k
  Scene2Nombre.svelte        la scène 2 : le nombre caché, 2π
  Scene3Isoler.svelte        la scène 3 : isoler m (élever au carré)
  Defi.svelte                le défi : la chaise de Skylab
  Accroche, Dispositif, Echauffement, Trouvaille, CarteSouvenir, Porte
src/episodes/ep3a/         l'épisode 3a
  Episode3a.svelte           le chef d'orchestre : étapes et carnet de l'épisode
  donnees.js                 la déclaration du concepteur : ressorts, masses, valeurs et origines
  histoire.js                la pastille étymologique et sa source
  Scene1Pari.svelte          la scène 1
  Scene2Explorer.svelte      la scène 2 : mesurer, redresser la courbe, changer de ressort
  Scene3Fleches.svelte       la scène 3 : deux comparaisons, puis F = m a
  Dispositif.svelte, Echauffement.svelte, Trouvaille.svelte, Porte.svelte
                             les étapes qui encadrent les scènes
src/episodes/ep2/          l'épisode 2
  Episode2.svelte            le chef d'orchestre : étapes et carnet de l'épisode
  donnees.js                 la déclaration du concepteur : réglages, valeurs et origines
  histoire.js                l'anecdote, les pastilles étymologiques et leurs sources
  ScenePesanteur.svelte      « Terre et Lune »
  Scene1Pari.svelte          la scène 1
  Scene2Chronometrer.svelte  la scène 2, avec ses détours Scene2Galilee et Scene2Lune
  Scene3Fleches.svelte       la scène 3 : régler la vitesse, puis les flèches
  Scene3Formule.svelte       la scène 3, suite : les trois gestes sur F = −k x
  Scene4Pendule.svelte       la scène 4 : le contre-exemple
  Accroche.svelte, Dispositif.svelte, Echauffement.svelte, Trouvaille.svelte,
  CarteSouvenir.svelte, Porte.svelte
                             les étapes qui encadrent les scènes
src/episodes/ep1/          l'épisode 1
  Episode1.svelte            le chef d'orchestre : étapes et carnet de l'épisode
  donnees.js                 la déclaration du concepteur : quelles valeurs, quelles origines
  Dispositif.svelte          la présentation du montage
  Scene1Suspendre.svelte     la scène 1
  Scene2Fleches.svelte       la scène 2
  Scene3Formule.svelte       la scène 3, avec ses quatre fichiers Scene3Tuiles, Scene3Isoler,
                             Scene3Pente et Scene3Signe
  Scene4Defi.svelte          la scène 4
  Accroche.svelte, Echauffement.svelte, Trouvaille.svelte, CarteSouvenir.svelte, Porte.svelte
                             les étapes qui encadrent les scènes
  histoire.js                l'anecdote, les pastilles étymologiques et leurs sources
src/clavier/                LE CLAVIER MATHÉMATIQUE (10/12/2026) : là où l'on tape une réponse dans
                             « Ma séance » et l'Olympiade, au doigt ou au clavier, sans jamais écrire sqrt
  latex-vers-giac.js         le LaTeX de la case → l'écriture de Giac, ou la raison du refus
                             (case vide, lettre, illisible) (latex-vers-giac.test.js)
  touches.js                 les 23 touches du pavé, où vont les flèches, ⌫ bloqué (touches.test.js)
  mathlive.js                MathLive chargé à la demande, une seule fois (mathlive.test.js)
  ChampMath.svelte           une case où l'on écrit (un champ MathLive)
  Pave.svelte                le pavé de touches à l'écran
  SaisieMath.svelte          la réponse entière : une ou deux cases, le pavé, l'attente, l'échec
src/olympiade/gabarits.js    les exercices de l'Olympiade et leur correction (jugerDesChamps : les
                             cases du clavier, traduites, puis jugées par Giac)
src/seance/                  « Ma séance » : dix exercices de vecteurs choisis par l'engin adaptatif
public/vendor/giac/        Giac, copié tel quel dans l'application
android/                   le projet Android, créé par Capacitor
essai-jour-1/              l'écran d'essai du jour 1, gardé pour mémoire (hors application)
LICENCES/                  les textes des licences
CREDITS-IMAGES.md          le registre des crédits d'images
```

## Lire un fichier `.svelte`

Un composant est un morceau d'écran. Son fichier a trois parties :

1. `<script>` : le JavaScript, c'est-à-dire les données du composant et ce qu'il sait faire.
2. Le HTML : ce qui s'affiche. Les accolades `{ }` y glissent une donnée ; `{#if …}` affiche sous condition ; `{#each …}` répète.
3. `<style>` : l'apparence, qui ne s'applique qu'à ce composant.

Quatre mots de Svelte reviennent partout :

| Mot | Ce qu'il fait |
|---|---|
| `$props()` | reçoit les réglages donnés par le composant parent |
| `$state(…)` | une boîte surveillée : quand son contenu change, l'écran se met à jour |
| `$derived(…)` | une valeur recalculée toute seule à partir d'autres |
| `$effect(…)` | du code relancé chaque fois qu'une donnée qu'il utilise change |

Pour commencer la lecture : `src/lib/valeurs.js`, puis `src/episodes/ep1/donnees.js`, puis `src/episodes/ep1/Scene1Suspendre.svelte`.

Pour la scène 2 : la fin de `src/lib/ressort.js` (« LES FORCES »), puis `src/composants/Fleche.svelte`, puis `src/episodes/ep1/Scene2Fleches.svelte`.

## Les commandes

À lancer dans ce dossier.

| Commande | Effet |
|---|---|
| `npm install` | télécharge les bibliothèques (une fois, après avoir récupéré le projet) |
| `npm run dev` | sert l'application sur l'ordinateur ; l'adresse s'affiche, à ouvrir dans Chrome |
| `npm test` | lance les tests de la logique pure |
| `npm run build` | assemble l'application dans `dist/` |
| `npm run android` | assemble, puis recopie `dist/` dans le projet Android |
| `npm run registre` | dit où en est le registre des cartes validées ; `npm run registre -- valider air1` valide une carte (voir `REGISTRE-ET-JOURNAL.md`) |
| `npm run titres` | réécrit `../commun/titres-du-jeu.js`, la liste des titres que lit la page du parent ; à lancer quand un titre change ou qu'une île arrive, sinon un essai le réclame |

**Faire jouer un épisode par un script** (lignes de la mesure et de la vague) : `npm run build`, puis, dans le dossier `essais/`, `python jouer_v3.py`. Le script joue l'épisode dans Chrome à la taille d'un téléphone et imprime `True` ou `False` à chaque vérification. Il faut Python, Playwright et Chrome : voir `essais/LISEZ-MOI.md`. Ces scripts ont été vérifiés sous Linux, pas encore sous Windows.

**Ouvrir directement la liste en colonne** : ajouter `#liste` à la fin de l'adresse. Les scripts d'essai des épisodes partent de là.

**Ouvrir directement une étape** pendant le développement : avec `npm run dev`, ajouter à la fin de l'adresse `#`, le nom de l'épisode, un tiret et le nom de l'étape (par exemple `http://localhost:5173/#ep1-scene3`, `#ep2-scene2` ou `#ep3a-scene2`). L'étape s'ouvre avec un carnet rempli comme si les scènes précédentes avaient été jouées. L'adresse n'est lue qu'au chargement : il faut recharger la page après l'avoir changée.

- Épisode 1 (`ep1`) : `accroche`, `dispositif`, `echauffement`, `scene1`, `scene2`, `scene3`, `scene4`, `trouvaille`, `carte`, `porte`.
- Épisode 2 (`ep2`) : `accroche`, `dispositif`, `pesanteur`, `echauffement`, `scene1`, `scene2`, `scene3`, `formule`, `scene4`, `trouvaille`, `carte`, `porte`.
- Épisode 3a (`ep3a`) : `dispositif`, `echauffement`, `scene1`, `scene2`, `scene3`, `trouvaille`, `porte`.
- Épisode 3b (`ep3b`) : `accroche`, `dispositif`, `echauffement`, `scene1`, `scene2`, `scene3`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode 5a (`ep5a`) : `accroche`, `dispositif`, `echauffement`, `jauges`, `effort`, `trouvaille`, `carte`, `porte`.
- Épisode 5b (`ep5b`) : `rappel`, `echauffement`, `formule`, `barriere`, `prouver`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode 6a (`ep6a`) : `accroche`, `dispositif`, `echauffement`, `pari`, `explorer`, `fleches`, `formule`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode 6b (`ep6b`) : `accroche`, `dispositif`, `echauffement`, `clou`, `effort`, `formule`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode 7a (`ep7a`) : `accroche`, `dispositif`, `echauffement`, `pari`, `rythme`, `mur`, `formule`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode 7b (`ep7b`) : `rappel`, `defi`, `casse`, `trouvaille`, `carte`, `porte`.
- Épisode C1 (`c1`) : `accroche`, `dispositif`, `echauffement`, `volumes`, `defaire`, `bilan`, `formule`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode C4 (`c4`) : `accroche`, `dispositif`, `echauffement`, `dalton`, `gaylussac`, `avogadro`, `karlsruhe`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode C3 (`c3`) : `accroche`, `dispositif`, `echauffement`, `buee`, `bruler`, `bilan`, `formule`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode C2 (`c2`) : `accroche`, `dispositif`, `echauffement`, `refaire`, `cuillere`, `formule`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode M1 (`m1`) : `accroche`, `dispositif`, `echauffement`, `pari`, `compter`, `jauge`, `baguettes`, `decoupage`, `formule`, `isoler`, `logique`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode M2 (`m2`) : `accroche`, `dispositif`, `echauffement`, `pari`, `moment`, `heures`, `rayons`, `formule`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode M3 (`m3`) : `accroche`, `dispositif`, `echauffement`, `pari`, `regions`, `euclide`, `pas`, `formule`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode M4 (`m4`) : `accroche`, `dispositif`, `echauffement`, `pari`, `lampe`, `ficelle`, `redresser`, `distances`, `formule`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode M5 (`m5`) : `accroche`, `dispositif`, `echauffement`, `pari`, `table`, `demicorde`, `formule`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode M6 (`m6`) : `accroche`, `dispositif`, `echauffement`, `pari`, `mesures`, `formes`, `formule`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode V1 (`v1`) : `accroche`, `dispositif`, `echauffement`, `pari`, `echange`, `ensemble`, `fleches`, `formule`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode V2 (`v2`) : `accroche`, `dispositif`, `echauffement`, `pari`, `mesures`, `fleches`, `formule`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode V3 (`v3`) : `accroche`, `dispositif`, `echauffement`, `pari`, `mesures`, `retour`, `fuseaux`, `formule`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode V4 (`v4`) : `accroche`, `echauffement`, `newton`, `canon`, `laplace`, `mesure`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode V5 (`v5`) : `accroche`, `dispositif`, `echauffement`, `pari`, `releves`, `fleches`, `formule`, `defi`, `trouvaille`, `carte`, `porte`.
- Épisode V6 (`v6`) : `accroche`, `echauffement`, `young`, `mesure`, `triangles`, `defi`, `fresnel`, `trouvaille`, `carte`, `porte`.
- Épisode 4 (`ep4`) : `accroche`, `dispositif`, `echauffement`, `scene1`, `scene2`, `scene3`, `scene4`, `defi`, `trouvaille`, `carte`, `porte` (`scene3` et `scene4` : le niveau « prouver »).

Ce raccourci n'a aucun effet dans l'application installée sur le téléphone. (L'ancienne forme `#scene3`, sans nom d'épisode, ne fonctionne plus.)

## Fabriquer et installer l'APK

Sur la machine de Jérôme, dans PowerShell :

```powershell
npm run android
$env:JAVA_HOME = "$env:USERPROFILE\.jdks\jbr-21.0.11"
cd android
.\gradlew.bat assembleDebug
& "$env:LOCALAPPDATA\Android\Sdk\platform-tools\adb.exe" install -r app\build\outputs\apk\debug\app-debug.apk
```

L'APK se trouve dans `android/app/build/outputs/apk/debug/app-debug.apk`.

Deux pièges connus (détails dans `../JOUR-1-RESULTATS.md`) :

- Capacitor 8 demande un **JDK 21**. Le Java 25 fourni avec Android Studio fait échouer la construction.
- **Refuser la mise à niveau du plugin Android Gradle** quand Android Studio la propose : Capacitor 8 est prévu pour la version 8.13 de ce plugin et Gradle 8.14.3.

## Licences

Le code de ce projet est publié sous licence GPL, version 3 ou ultérieure, comme l'exige l'embarquement de Giac.

- Giac / Xcas : B. Parisse et R. De Graeve, Institut Fourier, Université Grenoble Alpes. GPL3. Version embarquée : `giac 1.9.0`, fichier `giacwasm.js` de l'archive https://www-fourier.univ-grenoble-alpes.fr/~parisse/giacjs.tar.gz (datée du 22 octobre 2025). Texte de la licence : `LICENCES/Giac-GPL-3.0.txt`.
- KaTeX : licence MIT, `LICENCES/KaTeX-MIT.txt`.
- MathLive (le champ où l'on écrit une formule, Arno Gourdol) : licence MIT, version épinglée `0.111.4`, `LICENCES/MathLive-MIT.txt`.
- Svelte, Vite, Capacitor : licence MIT.
