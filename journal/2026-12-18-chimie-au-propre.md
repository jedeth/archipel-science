# La chimie au propre : les molécules en 3D, les symboles droits, les espaces fines — 18/12/2026

**Statut :** fait sur la branche `chimie-au-propre`, partie de `main` à `33b9cc5`. `npm test` vert, `brique.py` vert, captures regardées. Pas en ligne.
**Participants :** Jérôme et Claude sur claude.ai (`PROCHAINE-TRANCHE.md`, version du 18/12 à 12 h 15), Claude Code sur le PC.

## Les décisions de Jérôme et de claude.ai

- La PR #85 (P4a) est **fusionnée**. Les trois remarques du journal de P4a sont prises dans cette tranche.
- **Pas de Blender, pas d'atelier des promenades** : les molécules se font en 3D avec ce qu'il y a déjà dans le dépôt (`Molecule3D`). P4b vient ensuite.

## Ce qui est fait

### A. Les molécules en vraie 3D, avec `Molecule3D`

- **`src/lib/geometrie-alcanes.js`** est un module pur, avec son essai (14 tests). Il calcule la place de chaque atome :
  - les alcanes droits, avec les carbones en zigzag dans un plan ;
  - les alcanes ramifiés : l'isobutane, et les trois isomères de C₅H₁₂ par `geometrieDuSquelette` ;
  - les molécules à groupe : –OH, –COOH, –NH₂.

  Les valeurs sont celles des manuels : C–C 1,54 Å, C–H 1,09 Å, et un angle de 109,47° (arccos(−1/3)) autour de chaque carbone à quatre liaisons simples. Les hydrogènes sont posés en conformation décalée. Le carbone du –COOH est le dernier de la chaîne, comme `carbonesDessines` dans le monde de l'atome : l'acide éthanoïque a deux carbones. Ce carbone a trois voisins à 120°, et une liaison double vers un oxygène.

  L'essai vérifie :
  - le compte CₙH₂ₙ₊₂ de 1 à 8 carbones ;
  - les longueurs de liaison ;
  - **tous** les angles des carbones à quatre liaisons ;
  - qu'aucun atome n'en chevauche un autre ;
  - que `molecule-3d.js` dessine chaque modèle.
- **La 3D sur les cartes.** Une nouvelle clé de source, **`volume`**, dit quelles molécules montrer. La fabrique la garde (`CLES_DE_LA_BRIQUE`), et `src/ocean/volume.js` prépare les modèles. `Brique.svelte` montre ces molécules sur le recto, **à la place du dessin plat**, et le dessin plat reste pour la vignette :
  - `carbone2` : le méthane, un tétraèdre qui tourne ;
  - `carbone3` : le butane et l'isobutane côte à côte, **à la même échelle**, pour comparer leurs volumes ;
  - `carbone5` : l'acide éthanoïque, celui de l'adresse, avec ses oxygènes en rouge et la double liaison visible.

  Trois réglages, à cause de la taille du recto :
  - `Molecule3D` reçoit trois props : `largeur` (le cadre épouse la case mesurée, sinon la molécule restait petite au milieu), `invite` (l'étiquette « Tourne-moi ! », réduite de moitié sur la brique) et `focusable` (on ne s'arrête au clavier que sur une brique qu'on manipule) ;
  - l'étiquette « Tourne-moi ! » ne s'imprime pas ;
  - les molécules ne sont pas dans `.dessin` : ses règles « pas de dégradé » éteignaient les reflets des boules.
- **La 3D dans l'atelier : faite.** Le monde de l'atome dit quelle molécule il montre (`avecVolume`, `volume`, `volumeDesMolecules` dans `molecules.js`, avec un essai). L'atelier ajoute alors un bouton « Voir en 3D » dans les modes `alcanes`, `isomeres` et `groupes`. La vue s'ouvre sous le canevas et **suit le curseur** : la boucle des images redemande la molécule au monde, et la vue change quand la molécule change. L'essai vérifie que la 3D a autant de C et de H que le dessin plat en compte, pour les cinq isomères comme pour les groupes. Le dessin plat reste : c'est lui qui sert à compter.
- **`carbone12` (en option) : pas fait.** Le schéma de Lewis montre les doublets non liants. Une vue en boules et bâtons ne les montre pas : l'eau en volume ne dirait rien de plus que le dessin du schéma.

### B. Les symboles chimiques en romain

J'ai passé en revue toutes les formules des cartes (36). Seules les cinq de P4a avaient des symboles d'éléments ; elles passent en `\mathrm` :
- `\mathrm{H}^{\delta+}\!-\!\mathrm{Cl}^{\delta-}` ;
- `\mathrm{C}_n\mathrm{H}_{2n+2}` (la variable n reste en italique) ;
- `\mathrm{C_4H_{10}}` ;
- `\mathrm{CH_3\!-\!CH_2\!-\!CH_3}` ;
- `-\mathrm{OH},\ -\mathrm{COOH},\ -\mathrm{NH_2}`.

Les autres formules de chimie, celles de `douzaine2` à `douzaine4` (n = N/N_A, m = n × M, C = n/V), sont des **grandeurs** : elles restent en italique, c'est la règle. Celle de `tableau10` (¹⁴₆C) était déjà en `\text`. Les fiches n'écrivent aucune formule de chimie en KaTeX.

Un essai (`brique.test.js`) lit le rendu de KaTeX et vérifie qu'aucune lettre latine ne reste en italique dans ces cinq formules, sauf les deux n. Le δ des charges partielles garde l'écriture des lettres grecques.

### C. Les espaces fines insécables, dans la fabrique

`aLaFrancaise` (dans `fabriquer.mjs`) remplace l'espace avant ; : ? ! », et l'espace après «, par une **espace fine insécable** (U+202F). Une espace insécable ordinaire (U+00A0) est remplacée aussi.

- **Ce qui est touché :** tous les textes de toutes les cartes, du primaire au lycée (titre, compétence, règle, phrase, pastille, pont, résumé, adresse).
- **Ce qui ne l'est pas :** la formule (du LaTeX : le « ; » de roue3 reste) et la référence.
- **Les essais :** un essai de la fabrique vérifie la fonction, puis la carte témoin (la pastille de `carbone4`), et enfin qu'aucune carte n'a plus d'espace ordinaire devant ces signes.
- **Les polices :** les trois polices des briques ont le caractère. L'espace fine y fait la moitié d'une espace, l'italique compris (mesuré dans le navigateur).

Trois essais comparaient le texte d'une carte à une autre source. Ils comparent maintenant à la typographie près :
- le titre de l'étape au catalogue ;
- la phrase de la lanterne pour le pont ;
- la pastille de Leibniz dans le film du conférencier.

**Les titres des étapes** (le catalogue, les fiches) et les lanternes ne sont pas touchés : le brief disait « les cartes ».

### D. L'adresse de `carbone5`

Elle est remplacée, mot pour mot, par celle du brief : « Le goût acide du vinaigre tient à un groupe caractéristique, –COOH, au bout d'une chaîne de deux carbones : c'est l'acide acétique. »

### E. Le ménage

La branche distante `premiere-p4a` est supprimée.

## Les essais

- `npm test` vert : `commun` 57 ; appli 816, dont 7 sautés sous Windows ; jeu 4 181. Les 20 de plus sont 14 pour la géométrie, 2 pour la fabrique et 4 pour l'atelier.
- `brique.py` : 1 362 vérifications, aucun raté.
- Les comptes ne changent pas : **390 étapes jouables, 369 cartes, 76 briques**.

## Les captures, regardées

Elles sont dans `essais/captures/` :
- `chimie-carbone2|carbone3|carbone5-grande-recto.png` : les molécules au départ ;
- `…-quart-de-tour.png` : les mêmes, tournées d'un quart de tour au doigt (131 pixels de glissement) ;
- `chimie-tableau11|carbone4-grande-verso.png` : les formules droites et les espaces fines ;
- `chimie-atelier-carbone3-2.png` : le bouton « Voir en 3D » dans l'étape.

Elles ont fait corriger trois choses :
- la molécule était petite dans sa case : le cadre de 600 sur 250 ne remplissait pas une case presque carrée ;
- l'étiquette « Tourne-moi ! » était énorme ;
- le premier script de photos se trompait de carte : la démo ne se recharge pas quand seule la fin de l'adresse change.

Il n'y a pas d'erreur de chimie. Le méthane montre quatre liaisons à 109,5°, l'isobutane a son carbone central lié à trois carbones, et l'acide est bien CH₃–C(=O)–OH.

## Les décisions prises parce que le brief ne les disait pas

1. **La 3D remplace le dessin plat sur le recto** (grande et petite brique), et la vignette garde le plat. Sur papier (la planche), la molécule s'imprime à son angle de départ, sans l'étiquette.
2. **`carbone2` montre le méthane seul**, pas le méthane et le propane du dessin plat : c'est le tétraèdre que le brief demandait.
3. **Une clé de source `volume`**, plutôt qu'une table dans le jeu : la carte dit elle-même ce qu'elle montre, et claude.ai pourra l'écrire pour d'autres cartes, par exemple `{ alcane: n }` ou `{ groupe: "OH", carbones: 2 }`.
4. **Les petites aides par lot** (« insecable » dans `lycee-4`, `-5`, `-6`, `-10`, `-11` et `-12`) restent en place : elles posaient déjà la fine autour des guillemets, et la fabrique les rend inutiles sans les contredire.

## Après les premiers essais de Jérôme (18/12, l'après-midi)

- **La 3D de la carte** : « très bien », à la souris.
- **Dans l'étape, la 3D était trop petite** à côté du dessin, surtout pour les isomères. Le dessin et la molécule ont maintenant **deux cases de même taille** : côte à côte quand la colonne de l'étape est assez large (deux fois 260 px), l'une sous l'autre sinon (téléphone, et la colonne actuelle sur PC). La case de la molécule prend la proportion du canevas, et l'étiquette « Tourne-moi ! » est réduite. Capture : `chimie-atelier-5050-telephone.png`, où canevas et 3D mesurent 352 × 308.
- **« Le curseur de carbone3 ne marche plus »** : je ne l'ai pas reproduit, ni à la souris, ni au doigt, ni avec la 3D ouverte ; le défi 1 se réussit. Pistes : une page restée ouverte pendant les modifications (rechargement à chaud de Vite, à recharger avec Ctrl + Maj + R) ; ou toucher la barre au lieu du rond, ce qui ne fait rien dans aucun atelier à curseur. Jérôme n'a pas redit le problème.

## Questions à Jérôme

1. **Valider** sur le PC, depuis la carte des îles : les briques de `carbone2`, `carbone3` et `carbone5` (le méthane qui tourne, le butane et l'isobutane côte à côte), ainsi que le bouton « Voir en 3D » de `#carbone2`, `#carbone3` et `#carbone5`. P4a reste à valider aussi.
2. **La suite : P4b**, déjà cadrée par claude.ai : `douzaine7`, `douzaine8`, `douzaine10`, `rouille6`, `rouille7`, `chou8` et `vite7`.
