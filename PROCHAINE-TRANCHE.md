# Prochaine tranche

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code sur le PC (qui construit). Écrit par claude.ai, recopié par Jérôme depuis le Projet. Règle : Claude Code le lit en premier à chaque séance ; il y trouve les réponses aux questions de son dernier journal, puis la tranche à faire ; ses bilans vont dans `journal/`, que claude.ai lit sur GitHub. Ce fichier est réécrit à chaque tranche ; son histoire est dans git.*

*Version du 18 décembre 2026, 12 h 15, après la fusion de la PR #85 (P4a), `main` à `33b9cc5`. Tranche : **« la chimie au propre »** — les molécules en vraie 3D par le viewer existant, et les trois corrections de typographie. P4b (les transformations) juste après.*

## 0. Les réponses aux questions de P4a

1. **Valider les cinq cartes et étapes** : à Jérôme, sur son PC (`#tableau11`, `#carbone2` à `#carbone5`). Hors ligne d'ici là.
2. **Les trois remarques « pour claude.ai »** : toutes justes, toutes prises dans cette tranche (parties B, C, D ci-dessous). Merci de les avoir vues.
3. **Après P4a : ni Blender, ni les promenades.** Jérôme met l'atelier des promenades de côté pour se concentrer sur l'outil de ses garçons. Et Blender n'est pas le bon outil ici (partie A) : les molécules se font en 3D avec ce qui est déjà dans le dépôt. Donc : d'abord cette tranche de finition, puis **P4b** (finir la chimie : avancement, titrage, redox, acide-base, combustion).

Et le ménage : il ne reste que `premiere-p4a` à supprimer après fusion (les autres branches fusionnées sont bien parties).

## 1. La tranche : « la chimie au propre » (branche `chimie-au-propre`, partie de `main`)

### A. Les molécules en vraie 3D — par `Molecule3D`, pas Blender

Le journal de P4a reliste comme « mériterait Blender » le méthane tétraédrique, les deux isomères de C₄H₁₀ en volume, une molécule à groupe qui tourne. **Aucun ne mérite Blender : c'est exactement ce que `composants/Molecule3D.svelte` + `lib/molecule-3d.js` dessinent déjà** — des boules-bâtons en SVG, recentrées, **qu'on tourne au doigt** (lacet, tangage). Le Chimiodex s'en sert déjà (`CarteChimiodex.svelte`). P4a a dessiné à plat (`molecules.js`, un canevas 2D) : c'est bon pour **compter** les H et montrer les ramifications, mais ça ne montre pas la forme. On ajoute la forme, sans rien enlever.

À faire :

1. **Une géométrie 3D des alcanes.** Un module pur testé `lib/geometrie-alcanes.js` : `geometrieAlcane(n, { ramifie })` rend `[symbole, x, y, z]` + `liaisons` au format de `molecule-3d.js` — un squelette de carbones en **zigzag tétraédrique** (liaison C–C ≈ 1,54 Å, C–H ≈ 1,09 Å, angle 109,5°), chaque carbone complété d'hydrogènes. `ramifie: true` pour l'isobutane (le 2-méthylpropane). Et `geometrieAvecGroupe(n, groupe)` pour –OH, –COOH, –NH₂ au bout. Un essai vérifie le compte d'atomes et que toutes les liaisons du carbone sont à ~109,5°.
2. **La 3D sur la carte.** Sur le recto des cartes `carbone2`, `carbone3`, `carbone5` (et en option `carbone12`, le schéma de Lewis), afficher la molécule avec `Molecule3D`, nourri par (1), **comme le fait déjà `CarteChimiodex`** — à la place du dessin plat, ou en complément si le plat sert au comptage. Le méthane devient un tétraèdre qui tourne ; le butane et l'isobutane se comparent en volume ; la molécule à groupe tourne, groupe en couleur.
3. **La 3D dans l'atelier** (si c'est simple) : un bouton « voir en 3D » dans les modes `alcanes`, `isomeres`, `groupes` qui ouvre la même vue `Molecule3D`. Sinon, la carte suffit pour cette tranche ; dis-le au journal.

Le 2D de `molecules.js` **reste** là où il compte les atomes (c'est sa force). On n'ajoute que la forme. Essais navigateur : le méthane en 3D a quatre liaisons à 109,5° ; une capture de chaque molécule tournée d'un quart de tour.

### B. Les symboles chimiques en romain (toutes les cartes de chimie)

Les formules KaTeX rendent les symboles en italique (*H*, *Cl*, *C*ₙ). En chimie, les symboles d'éléments s'écrivent **droits**. À faire : rendre droits les symboles d'éléments dans les formules des cartes de chimie — `\mathrm{H}^{\delta+}\!-\!\mathrm{Cl}^{\delta-}`, `\mathrm{C}_n\mathrm{H}_{2n+2}`, etc. **Pour toutes les cartes de chimie, pas seulement P4a** : repère-les (l'île ou la nature chimie) et corrige la source. Les variables mathématiques (x, n, f) restent en italique : seuls les symboles d'éléments passent en romain.

### C. Les espaces insécables à la française (dans la fabrique)

Une espace ordinaire avant « ; » « : » « ? » « ! » laisse le navigateur commencer une ligne par ce signe (vu au verso de `carbone4`). À faire : dans `fabriquer.mjs`, **à la fabrication**, remplacer l'espace avant `;` `:` `?` `!` `»` par une **espace fine insécable** (U+202F), et après `«` de même. Pour **toutes les cartes** (primaire au lycée) : c'est de la typographie, aucune ne s'en trouve mal. Un essai de la fabrique le vérifie sur une carte témoin.

### D. L'adresse de `carbone5`, corrigée

Elle dit « –COOH, greffé sur deux carbones » : inexact (dans CH₃–COOH le groupe est sur **un** carbone, l'acide en a deux en tout). Nouvelle adresse, mot pour mot : **« Le goût acide du vinaigre tient à un groupe caractéristique, –COOH, au bout d'une chaîne de deux carbones : c'est l'acide acétique. »** (138 signes.)

### E. Le ménage

Supprime `premiere-p4a` après fusion.

## 2. Essais, captures, journal

`npm test` vert (la géométrie des alcanes, la fabrique avec les espaces fines, les cartes) ; `brique.py` sur les cartes de chimie touchées (les symboles droits ne débordent pas) ; captures : le méthane, le butane, l'isobutane et la molécule à groupe en 3D, tournés ; une carte de chimie avant/après pour les symboles romains. **Regarde-les avant le journal.** Journal `2026-12-18-chimie-au-propre.md`, PR, pas de mise en ligne. Mets `ARCHITECTURE.md` à jour (nouveau module `lib/geometrie-alcanes.js`, `Molecule3D` réutilisé hors du Chimiodex).

## 3. Ce qui vient après (P4b, déjà cadré pour la fois d'après)

Les transformations de la chimie de première : `douzaine7` (tableau d'avancement), `douzaine8` (titrage, avec le monde balance), `douzaine10` (volume molaire), `rouille6`/`rouille7` (oxydant-réducteur, demi-équations), `chou8` (couple acide-base), `vite7` (énergie de combustion). Monde « matière » existant. claude.ai écrira les cartes et fiches, comme pour P4a. **Rien à faire maintenant** : c'est pour la prochaine tranche.

## 4. Ce qui attend Jérôme

- Valider P4a sur le PC, puis cette tranche de finition (surtout le méthane qui tourne).
- Après : **P4b** (finir la chimie). C'est la suite droite. Ensuite, le grand pas vers tes garçons : l'écran « Aujourd'hui » (V2-C), déjà maquetté et décidé.

## 5. À la fin

Le bilan dans `journal/`, un commit (ou plusieurs, lisibles), la PR, la rubrique « Questions à Jérôme ».
