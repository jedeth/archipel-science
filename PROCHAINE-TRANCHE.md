# Prochaine tranche

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code sur le PC (qui construit). Écrit par claude.ai, recopié par Jérôme depuis le Projet. Règle : Claude Code le lit en premier à chaque séance ; il y trouve les réponses aux questions de son dernier journal, puis la tranche à faire ; ses bilans vont dans `journal/`, que claude.ai lit sur GitHub. Ce fichier est réécrit à chaque tranche ; son histoire est dans git.*

*Version du 17 décembre 2026, 20 h 15, après la fusion de la PR #84 (confort + P2), `main` à `2bcf645`. Tranche proposée : **P4a, la chimie de première — le bloc structure** (l'électronégativité et les chaînes de carbone). Si Jérôme préfère P3 (algèbre-probas) ou l'atelier des promenades, claude.ai réécrit.*

## 0. Les réponses aux questions de « confort + P2 »

1. **Les six cartes et étapes de la roue, la calculatrice, la netteté** : à valider par Jérôme sur son PC. Hors ligne d'ici là.
2. **Ne cacher que les étapes du lycée (ta décision 1)** : **oui, c'est le bon choix.** La règle à la lettre aurait masqué des étapes déjà en ligne et jouées (`ep1`, `air6`, `pente1`) ; les cacher aurait été un défaut. On garde ta règle : seules les étapes dont la carte est du lycée se cachent.
3. **Les textes trop longs de P2** (adresses de `roue5`/`roue7`, pastilles de `roue4`/`roue5`) : gardés mot pour mot, c'était à claude.ai de viser plus court. Fait ci-dessous : adresses ≤ 140, pastilles datées en chiffres arabes.
4. **Après P2 : P4 (la chimie), P3, ou les promenades ?** claude.ai conseille la chimie, dont le monde existe ; elle est grande (13 étapes, 4 séances au plan), donc **coupée** : P4a ci-dessous (5 étapes, le bloc structure), P4b ensuite (les transformations : avancement, titrage, redox, acide-base).

## 1. Le ménage des branches (en premier, vite)

Les branches fusionnées s'accumulent. **Supprime-les, sur le PC et sur GitHub** : `brique-m0`, `brique-m1`, `brique-m4b`, `brique-m4d`, `retouches-revision`, `revision-a1-a2`, `revision-a3`, `testeur-windows`, `usine-locale` (et `confort-et-p2` et `premiere-p1` si elles traînent encore). **Garde** `ci-essais`, `couverture-seconde`, `figures-blender`, `hors-ligne-h3` : Jérôme n'a pas tranché leur sort.

## 2. La tranche : P4a, la chimie de première — le bloc structure (branche `premiere-p4a`, partie de `main`)

Cinq étapes, deux îles (Le grand tableau, Les chaînes de carbone), **sans monde neuf** : le monde « matière » (et l'atelier de Lewis `atome-lewis`) existent et servent. C'est le bloc « de quoi une molécule est faite » ; le bloc « ce qu'elle devient » est P4b.

Les étapes : `tableau11` (électronégativité), `carbone2` (alcanes), `carbone3` (isomères), `carbone4` (formules semi-développée et topologique), `carbone5` (groupes caractéristiques). `carbone1` (le carbone à quatre liaisons, collège) et `carbone12` (le schéma de Lewis) se jouent déjà : on ne les touche pas.

### 2.1 Le fil des cinq étapes

| Étape | Notion | Porte reçue → question | Carnet |
|---|---|---|---|
| `tableau11` Qui tire le plus fort | électronégativité | « dans une liaison, les électrons sont-ils partagés également ? » | la liaison polarisée, δ+ / δ− |
| `carbone2` Un, deux, trois, quatre | alcanes | « le carbone fait quatre liaisons : qu'en fait-il en s'enchaînant ? » | CₙH₂ₙ₊₂ |
| `carbone3` Les mêmes pièces, un autre meuble | isomères | « même formule, forcément même molécule ? » | droit ou ramifié |
| `carbone4` L'écriture rapide | formules semi-dév. et topologique | « faut-il tout dessiner à chaque fois ? » | la ligne brisée |
| `carbone5` La poignée de la molécule | groupes caractéristiques | « qu'est-ce qui décide de ce que fait une molécule ? » | –OH, –COOH, –NH₂ |

`tableau11` reçoit le carnet de la liaison covalente et des familles du tableau (seconde). `carbone2` reçoit le carbone à quatre liaisons (`carbone1`, collège).

### 2.2 Les cartes (au moule de la brique, « Lycée · première »)

Résumé ≤ 160, adresse ≤ 140, règle ≤ 330, pastille datée en chiffres arabes, « à vérifier » (CADRAGE.md), dessins au cran 3. Aucune référence de culture populaire (on continue sans, comme en P2).

- **`tableau11` · Qui tire le plus fort** — nature : un objet (une propriété)
  - résumé : Dans une liaison, l'atome le plus électronégatif tire les électrons à lui : la liaison se polarise, un côté un peu −, l'autre un peu +.
  - adresse : L'eau dissout le sel parce que ses liaisons O–H sont polarisées : l'oxygène, très électronégatif, donne à la molécule deux pôles.
  - règle : L'électronégativité mesure à quel point un atome attire les électrons d'une liaison. Elle croît vers la droite et vers le haut du tableau ; le fluor est le plus électronégatif. Quand deux atomes liés diffèrent, la liaison est polarisée : des charges partielles δ+ et δ− apparaissent.
  - formule : `H^{\delta+}\!-\!Cl^{\delta-}`
  - pastille : Pauling publie la première échelle d'électronégativité en 1932, à partir des énergies de liaison.
  - dessin : deux atomes liés, le nuage d'électrons décalé vers le plus électronégatif, δ+ et δ− marqués, une flèche de polarité.
- **`carbone2` · Un, deux, trois, quatre** — nature : un objet
  - résumé : Le carbone fait quatre liaisons ; enchaîné avec des hydrogènes, il donne les alcanes : méthane, éthane, propane, butane — un, deux, trois, quatre carbones.
  - adresse : Le gaz d'un briquet est du butane, celui de la cuisinière du propane : des alcanes, rangés par le nombre de carbones de leur chaîne.
  - règle : Un alcane est une chaîne de carbones, chacun complété par des hydrogènes pour avoir ses quatre liaisons. Sa formule est CₙH₂ₙ₊₂. Les premiers : méthane CH₄, éthane C₂H₆, propane C₃H₈, butane C₄H₁₀. Leurs noms finissent en -ane.
  - formule : `C_nH_{2n+2}`
  - pastille : La nomenclature des chaînes carbonées est fixée au congrès de Genève en 1892, première convention internationale.
  - dessin : méthane, éthane, propane, butane en bâtons, le carbone à quatre liaisons visible, la chaîne qui s'allonge d'un carbone.
  - Blender : **candidat fort** (les molécules en volume, voir § 2.4).
- **`carbone3` · Les mêmes pièces, un autre meuble** — nature : un objet
  - résumé : Deux isomères ont la même formule brute mais un agencement différent : le butane en ligne et l'isobutane ramifié sont tous deux C₄H₁₀, et pourtant distincts.
  - adresse : L'indice d'octane de l'essence vient d'un isomère ramifié, l'isooctane, qui résiste mieux à la détonation que la même molécule en ligne.
  - règle : Des isomères ont la même formule brute (le même compte d'atomes) mais un enchaînement différent, donc des propriétés différentes. À partir de quatre carbones, la chaîne peut être droite ou ramifiée : C₄H₁₀ donne le butane et le 2-méthylpropane.
  - formule : `C_4H_{10}`
  - pastille : Berzelius nomme l'isomérie en 1830, après que Wöhler eut trouvé deux corps de même formule et de propriétés opposées.
  - dessin : butane en ligne et 2-méthylpropane ramifié, le même compte d'atomes marqué (C₄H₁₀) des deux côtés.
  - Blender : candidat (le même compte, deux formes).
- **`carbone4` · L'écriture rapide** — nature : une opération
  - résumé : Pour ne pas tout dessiner, on abrège : la formule semi-développée groupe les H (CH₃–CH₂–CH₃), la topologique ne garde que la ligne brisée des carbones.
  - adresse : Une base de données de médicaments code chaque molécule par sa structure (le format SMILES) : une ligne de texte plutôt qu'un dessin.
  - règle : Trois écritures d'une même molécule : développée (toutes les liaisons), semi-développée (les hydrogènes groupés par carbone, CH₃–CH₂–CH₃), topologique (une ligne brisée dont chaque sommet et chaque extrémité est un carbone, les H sous-entendus). On choisit la plus lisible.
  - formule : `CH_3\!-\!CH_2\!-\!CH_3`
  - pastille : Kekulé donne en 1865 la structure en anneau du benzène ; les dessins de squelette carboné en descendent.
  - dessin : le pentane en trois écritures côte à côte — développée, semi-développée, topologique.
- **`carbone5` · La poignée de la molécule** — nature : un objet
  - résumé : Greffé sur une chaîne de carbones, un petit groupe — OH, COOH, NH₂ — décide de ce que fait la molécule : c'est son groupe caractéristique.
  - adresse : Le goût acide du vinaigre tient à un groupe caractéristique, –COOH, greffé sur deux carbones : c'est l'acide acétique.
  - règle : Un groupe caractéristique est un arrangement d'atomes qui donne à une molécule organique sa famille et ses réactions : –OH pour les alcools, –COOH pour les acides, –NH₂ pour les amines, C=O pour les cétones et aldéhydes. La chaîne porte, le groupe agit.
  - formule : `-OH,\ -COOH,\ -NH_2`
  - pastille : Vers 1850, Gerhardt range les molécules organiques en familles d'après ces groupes communs : l'idée de fonction chimique.
  - dessin : une chaîne de carbones avec, greffés, –OH, –COOH, –NH₂, chacun étiqueté de sa famille (alcool, acide, amine).

### 2.3 Les fiches (dans le monde « matière » / l'atelier de Lewis)

Mêmes règles qu'au Ressort (`PARCOURS-OSCILLATEUR.md` § 2) ; l'origine de chaque valeur est dite.

- **`tableau11`** : comparer deux atomes liés ; placer le nuage d'électrons ; lire δ+ / δ− ; **piège** : une liaison entre deux atomes identiques (H–H) n'est pas polarisée ; **défi** : classer O, H, Cl, Na par électronégativité (le tableau tranche).
- **`carbone2`** : bâtir méthane, puis allonger la chaîne d'un carbone ; compter H à chaque fois ; retrouver CₙH₂ₙ₊₂ ; nommer méthane → butane. On **admet** que chaque carbone veut quatre liaisons.
- **`carbone3`** : avec C₄H₁₀, bâtir deux molécules différentes ; constater même compte, formes distinctes ; **piège** : tourner une molécule ne fait pas un isomère (c'est la même).
- **`carbone4`** : partir d'une molécule développée ; grouper les H (semi-développée) ; effacer les carbones et les H (topologique) ; **défi** : lire une formule topologique et dire combien de carbones.
- **`carbone5`** : repérer un groupe greffé sur une chaîne ; nommer sa famille ; **défi dans l'atelier** : donner à une même chaîne un –OH, puis un –COOH, et voir la famille changer.

### 2.4 Blender (à lister, sans rien faire)

Le bloc structure est le **premier vrai terrain de l'agent Blender** (`AGENT-BLENDER.md`, B3, `Gravure.svelte`) : une molécule a un volume et une géométrie que le trait rend mal (le méthane est un tétraèdre, pas une croix plate). Candidats, par ordre : le méthane tétraédrique (`carbone2`), les deux isomères de C₄H₁₀ en volume (`carbone3`), une molécule à groupe caractéristique qui tourne (`carbone5`). **Ne rien faire** : liste-les au journal ; claude.ai écrira la tranche Blender quand Jérôme le décidera, avec la règle des trois niveaux (image fixe / clip / manipulation Three.js).

### 2.5 La carte des notions

Vérifie la **nature** dans `sortes.js` de chaque notion (sinon ajoute : `electronegativite` objet, `alcanes` objet, `isomeres` objet, `formules-semi-developpee-topologique` opération, `groupes-caracteristiques` objet). Noms courts si l'essai en demande. `tableau11` et `carbone2`-`carbone5` restent dans `PARCOURS_EN_PREPARATION` (et cachés aux enfants, le réglage de la tranche précédente). Les deux îles sont mêlées.

## 3. Essais, captures, journal

`npm test` vert (dont les cinq cartes, les fiches, `parcours.test.js` étendu) ; `brique.py` sur les cinq cartes (recto, verso, vignette, contraste, débordements) ; captures des cinq étapes dans le jeu et des cinq cartes. **Regarde-les avant le journal.** Si un texte dépasse la cible du moule, dis-le nommément (comme tu l'as fait), ne le coupe pas. Journal `2026-12-17-premiere-p4a.md` (ou daté du lendemain), PR, pas de mise en ligne. Mets `ARCHITECTURE.md` à jour si besoin (ici, sans doute rien : pas de monde neuf).

## 4. Ce qui n'est pas là

P4b (les transformations : `douzaine7` avancement, `douzaine8` titrage, `douzaine10` volume molaire, `rouille6`/`rouille7` redox, `chou8` acide-base, `vite7` combustion) ; P3, P5, P6, P7 ; `roue8`-`roue9` (terminale) ; la tranche Blender B3 ; l'atelier des promenades ; les images du lot 1 ; A5 ; H2 ; la mise en ligne.

## 5. Ce qui attend Jérôme

- Valider les cinq cartes et étapes de P4a sur le PC.
- Après P4a : **P4b** (finir la chimie), ou autre chose ? Et : veux-tu lancer la **tranche Blender** (les molécules sont le bon premier sujet), ou cadrer l'**atelier des promenades** (ses six décisions du § 8 attendent) ?

## 6. À la fin

Le bilan dans `journal/`, un commit (ou plusieurs, lisibles), la PR, la rubrique « Questions à Jérôme ».
