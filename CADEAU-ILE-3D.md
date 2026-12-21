# 🎁 Cadeau de Noël — une île en 3D où l'on se promène

*Prompt pour Claude Code sur le PC de Jérôme (celui qui a Blender 5.1.1). Un **prototype de plaisir**, hors du jeu, pour sentir la future navigation 3D de la V3 (`V3-VISION.md`, pilier 2). Télécharger ce fichier à la racine du clone, puis « lis CADEAU-ILE-3D.md et fais-le ». Écrit par claude.ai le 21 décembre 2026.*

## Ce que c'est, et ce que ce n'est pas

- **C'est** : une **maquette jouet** — une seule île modélisée en 3D dans Blender, et un petit explorateur web où l'on marche dedans (à la Minecraft / Minetest). Pour voir, et pour se promener.
- **Ce n'est pas** : du jeu. Rien n'entre dans `jeu-physique/`, rien ne va en ligne, aucune carte n'est touchée. Ça vit dans un **bac à sable isolé**, `blender/iles/`. Le gel des cartes et la chaîne des figures de production (`AGENT-BLENDER.md`) ne sont pas concernés : c'est une sortie d'un genre neuf (une **scène**, pas une figure illustrant une carte), assumée comme telle.
- **L'esprit** : joyeux, coloré, *low-poly* façon jeu (Minecraft / l'univers Pokédex du projet) — pas du photoréalisme. Faces plates, couleurs franches, lumière douce.

## L'île : Le Ressort, et son chemin qui monte

On prend **l'île du Ressort** (la première île, notre pilote des promenades). L'idée qui rend ça beau : **le chemin monte de la plage au sommet, et c'est exactement la promenade** — de la sensation (en bas) à l'analytique (en haut). Dix **stations** jalonnent le sentier, une par étape ; on les découvre en marchant.

| # | Station (un repère low-poly) | Ce qu'elle évoque | Niveau |
|---|---|---|---|
| 1 | **La plage au gros ressort** | on comprime un ressort-jouet, on sent l'énergie | Base · sensation |
| 2 | **Le stand de tir** | le pistolet à ressort : l'énergie libérée | travail, transfert |
| 3 | **Le dynamomètre** | on mesure la force : l'échelle, les nombres | quantitatif |
| 4 | **Le totem de Hooke** | une stèle gravée *F = k·x* | la loi |
| 5 | **La balançoire** | l'oscillation commence : réservoir ↔ mouvement | oscillation |
| 6 | **Le métronome** | la période, le temps qui bat | le temps |
| 7 | **L'arche sinusoïde** | une onde figée en arche : la fonction du mouvement | la fonction |
| 8 | **Le val de l'énergie** | une vallée où une bille roule : cinétique ↔ potentielle | l'énergie |
| 9 | **L'observatoire de la pente** | la vitesse lue comme la pente de la courbe | la dérivée |
| 10 | **Le sommet analytique** | un monument abstrait, l'équation différentielle gravée | Légendaire · Lagrange |

*Tu peux ajuster les repères visuels à ta main ; garde l'ordre et la montée (plage → sommet).* Les lois que tu veux rendre justes (le ressort, le pendule) viennent de `commun/physique.py`, déjà testé ; le reste (le relief, les couleurs, les props) est **arrangé** — mets-le en tête du script, comme le veut le kit.

## Partie A — Blender : l'île en `.glb` (et une belle image fixe)

Un script Python dans **`blender/iles/ile_ressort.py`**, qui réutilise `commun/atelier.py` pour parler à Blender et exporter. Il construit :

- **Le relief** : une petite masse de terre low-poly (une quarantaine d'unités de côté) qui s'élève de la plage (niveau 0) à un sommet, avec un **sentier** qui serpente et monte ; une **mer** plate tout autour (un plan bleu). Herbe, sable, roche : trois ou quatre matériaux plats, francs.
- **Les dix stations** le long du sentier, dans l'ordre, chacune un petit repère reconnaissable (un ressort hélicoïdal, un stand, un cadran de dynamomètre, une stèle, une balançoire, un métronome, une arche, une vallée avec une bille, une lunette, un monolithe). Simples, lisibles de loin.
- **Un peu de vie** : quelques arbres et rochers low-poly, répartis, pour que ça respire.
- **Un repère de départ** : un ponton sur la plage (station 1), là où le visiteur arrivera.

Sorties, par `commun/atelier.py` :
1. **`ile_ressort.glb`** — la scène entière (c'est elle que l'explorateur charge). Vise un poids raisonnable (quelques Mo), low-poly, sans texture lourde — des couleurs, pas des images.
2. **`ile_ressort.png`** — un **rendu fixe**, une belle vue d'ensemble de l'île (ta première image, celle du cadeau) : caméra en léger plongé, soleil chaud, le sentier qui monte bien visible.

Tu **ne lances pas Blender** toi-même : prépare la **commande unique** que Jérôme lancera sur son PC (sur le modèle d'`envoyer.ps1`, mais ici juste « rends le PNG et exporte le GLB »), et teste la logique du script avec le **faux Blender** (`tests/faux_bpy.py`) comme le kit le fait. Mets le PNG et le GLB produits dans `blender/iles/sortie/`.

## Partie B — l'explorateur : se promener comme dans Minecraft

Une page web autonome **`blender/iles/explorateur/index.html`** (+ son JS), **hors du build du jeu**, qui charge `ile_ressort.glb` et laisse **marcher dedans** :

- **Three.js** (la même version que le jeu, `0.187`) + **GLTFLoader**, importés en module depuis un CDN (jsdelivr) pour que ça tourne sans build.
- **Vue à la première personne** : la souris pour regarder (`PointerLockControls`), **ZQSD / WASD / flèches** pour avancer, reculer, aller à gauche/droite ; **gravité** et **collision avec le sol** par un simple *raycast* vers le bas contre le relief (pas besoin de Rapier ni d'une nouvelle dépendance pour ce prototype). On marche, on monte le sentier, on ne traverse pas le terrain.
- **Le ciel et la lumière** : une couleur de ciel douce, une lumière directionnelle chaude, un peu d'ambiante — lisible, pas sombre.
- **Les stations étiquetées** : au-dessus de chacune, un petit panneau flottant avec son nom (station 1 « La plage au gros ressort » … station 10 « Le sommet analytique »), qui fait toujours face au visiteur (un *sprite* de texte), pour qu'on lise la promenade en marchant.
- **Au démarrage** : on apparaît sur le ponton (station 1), face à la montée. Un bandeau d'aide discret (« Clique pour entrer · ZQSD pour marcher · souris pour regarder ») qui s'efface.

Comme `ile_ressort.glb` est un fichier local, **l'explorateur s'ouvre par un petit serveur local** (une page `file://` bloque le chargement du GLB). Mets dans un `LISEZ-MOI.md` la commande : `python -m http.server` depuis `blender/iles/explorateur/`, puis ouvrir `http://localhost:8000`.

## Ce que tu fais, toi (Claude Code), et ce que fait Jérôme

- **Toi** : tu écris `ile_ressort.py` (testé au faux Blender), l'explorateur (`index.html` + JS), le `LISEZ-MOI.md`, et tu prépares la commande de rendu. Tu ne lances pas Blender (c'est le PC de Jérôme qui a la carte graphique).
- **Jérôme** : lance la commande de rendu (Blender 5.1.1 sort le PNG et le GLB), regarde l'image, puis ouvre l'explorateur par le serveur local et **se promène**.

## Les règles (rappel, version cadeau)

- **Rien en ligne, rien dans le jeu** : tout reste dans `blender/iles/`. C'est un bac à sable.
- Commentaires **en français**. En-tête « ce qui est exact / ce qui est arrangé » en haut du script Blender.
- **Pas de personnage connu, pas de marque, pas d'œuvre protégée** : des formes génériques low-poly.
- Pas de score, pas de chrono : on se promène, c'est tout.
- Une branche, un petit journal dans `journal/` si tu veux garder trace — mais c'est un cadeau, pas une tranche de production : vise le **plaisir et la première image**, pas la perfection.

---

*Le sens caché du cadeau : en montant de la plage (le ressort-jouet) jusqu'au sommet (l'oscillateur analytique), Jérôme **marchera la promenade** du ressort. L'île en 3D et la lignée de modèles se rencontrent là, pour de vrai. Joyeux Noël. 🎄*
