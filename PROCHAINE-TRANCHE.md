# PROCHAINE TRANCHE — « Mon album » unifié (V2, lieu n° 3)

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code sur le PC (qui construit).
Écrit par claude.ai le 19 décembre 2026, recopié par Jérôme à la racine du clone, puis
« lis PROCHAINE-TRANCHE.md et fais-le ». Claude Code le lit en premier : il y trouve les
réponses à son dernier journal, puis la tranche. Ses bilans vont dans `journal/`.*

## Où on en est

PR #89 (« aujourd-hui ») est fusionnée, `main` à `ad63863`. L'écran **Aujourd'hui**
compose la journée (1 découverte + 1 entraînement + 3 révisions), il est l'accueil par
défaut d'un compte d'enfant, et on revient à l'ancien accueil par le lien du bas. Bon travail.

Au bas de cet écran, trois lieux : **Aujourd'hui · Le monde · Mon album**. Aujourd'hui
« Mon album » ouvre l'océan (chaque île y range ses cartes). Il n'existe pas encore d'album
unique de toutes les cartes gagnées. **Cette tranche le construit.**

## Les décisions de Jérôme (tes questions du journal « aujourd-hui »)

- **J11 — les trois portes (S'entraîner / Découvrir / Réviser).** Elles **restent**, en
  **menu secondaire** : on y accède par « Revenir à l'ancien accueil » (→ `#portes`), comme
  aujourd'hui. **Ne retire rien.** On tranchera un éventuel retrait plus tard, une fois
  « Aujourd'hui » éprouvé quelques jours.
- **Q3 — « Mon album ».** Un **vrai album unifié** : c'est l'objet de cette tranche.
- **Q4 — fidélité de l'écran Aujourd'hui à la maquette.** J'ai confronté
  `accueil/Aujourd-hui.svelte` aux planches du canevas Design. **Il est fidèle** : même ordre
  (date et ligne neutre, sans prénom → Découvrir → S'entraîner → Revoir → le devoir s'il
  existe → les trois lieux), les couleurs de nature sont reprises, l'esprit « jamais obligé »
  est là. Tu as même **amélioré** l'entraînement en nommant la compétence fragile du jour.
  Rien à corriger. (Une seule retouche de mot possible, tout en bas, facultative.)
- **Q5 — la suite.** Après cette tranche, V2-C est complet (Aujourd'hui + album + les trois
  lieux). Restera, dans l'ordre que Jérôme choisira : **V2-F** (la page du parent, tableau
  de bord par enfant) et le **contenu** (P3 : algèbre et probabilités de première ; P5 : le
  reste de la physique). On en reparle à la fin de cette tranche.

---

## Ce qu'il y a déjà, et qu'on réutilise tel quel

Tout existe ; on ne réinvente rien. On **rassemble**.

- `ocean/ocean.js` : `cartesDeLIle(cle)`, `cartesGagnees(traverses)`, `ILE`, `ARCHIPEL`,
  `ILES` (via `catalogue.js`), `etapesDeLIle(cle)` (quelles étapes se jouent), `compter(...)`.
- `ocean/brique.js` : `rangeesDeLIle(cartesDeLIle, traversees, jouables)` → `{ rangees }`,
  l'album **par lignées** d'une île (une rangée par brique de tête, ses ancêtres dessous, le
  talon de bout de rangée quand on est à une brique). C'est ce que montre la fiche d'île.
- `composants/RangeesDeBriques.svelte` : affiche ces rangées (repli/dépli, vignettes,
  emboîtement). On le **réemploie sans le toucher**.
- `ocean/FicheDeLIle.svelte` : le modèle — comment il appelle `rangeesDeLIle`, passe
  `figures`, et ouvre une carte **en grand** (le bloc « enGrand » : `CarteDuJeu retournable`
  + `BriqueQuiGlisse`).
- `ocean/Ocean.svelte` : le modèle pour **charger `figures`** (import dynamique de
  `ocean/figures.js`), de façon que l'album marche hors ligne une fois chargé.

---

## Partie B — le rassemblement : `src/album/album.js` (+ tests)

Un nouveau fichier, **pur calcul** (aucun DOM), testable au banc.

Fonction principale :

```
monAlbum(traverses) → {
  gagnees,            // nombre total de cartes gagnées (toutes îles)
  ilesCommencees,    // nombre d'îles où au moins une carte est gagnée
  sections,          // [{ cle, nom, couleur, gagnees, total, rangees }]
}
```

Règles :

- **On ne garde que les îles où au moins une carte est gagnée**, dans **l'ordre de l'océan**
  (l'ordre de `ILES` du catalogue — stable, calme).
- Pour chaque île gardée : `rangees` = `rangeesDeLIle(cartesDeLIle(cle), traverses, jouables)`,
  où `jouables` = les étapes construites de l'île (comme la fiche :
  `etapesDeLIle(cle).filter(e => e.construite).map(e => e.nom)`), **puis filtrées** aux rangées
  qui contiennent au moins une brique gagnée (`rangee.briques.some(b => b.gagnee)`). C'est un
  **album-trophée** : on montre ce qu'on a gagné et sa lignée, pas une liste de choses à
  faire. Les ancêtres non encore gagnés d'une rangée gardée restent pâles / silhouettes
  (l'esthétique de la brique, et la petite envie de compléter), et le talon « à 1 brique » de
  bout de rangée reste — c'est encourageant, jamais un verrou ni un score.
- `gagnees` de l'île = le nombre de ses cartes gagnées ; `total` = le nombre de ses cartes.
- `nom` = `ILE[cle].nom` ; `couleur` = la couleur de son archipel
  (`ARCHIPEL[ILE[cle].archipel].couleur`), comme la pastille de l'île.

Tests `src/album/album.test.js` (node --test ou Vitest, comme les voisins), au moins :
- album vide (aucune carte gagnée) → `gagnees: 0`, `ilesCommencees: 0`, `sections: []` ;
- une seule carte gagnée sur une île → une section, une rangée, totaux justes ;
- des cartes sur **deux** îles → deux sections, **dans l'ordre de l'océan** ;
- une île **commencée mais** avec une rangée entièrement non gagnée → cette rangée est
  **absente**, les rangées à brique gagnée sont présentes ;
- les totaux `gagnees` / `total` par île et en global.

---

## Partie C — l'écran : `src/album/MonAlbum.svelte`

Calme, sobre, dans l'esprit d'Aujourd'hui. De haut en bas :

1. **Un titre** « Mon album » et **une ligne de bilan**, sans classement ni pourcentage :
   « Tu as gagné **X** cartes, sur **Y** îles. » (accord singulier/pluriel ; `compter(...)`).
2. **Les sections**, une par île gardée, dans l'ordre de l'océan. Chaque section :
   - un **en-tête** : une pastille de la couleur de l'île + le nom de l'île + un petit
     « **n / m** » discret (gagnées sur total). Pas de barre de progression, pas de %.
   - `<RangeesDeBriques rangees={section.rangees} {figures} ileEnBriques auOuvrir={...} />`
     (toutes les cartes de l'océan sont au moule de la brique → `ileEnBriques`).
3. **Ouvrir une carte en grand** : au clic (`auOuvrir` reçoit le nom de l'étape), la montrer
   **en grand dans une surcouche**, comme la fiche (le bloc « enGrand » : `CarteDuJeu
   retournable` + `BriqueQuiGlisse` pour la lignée). Réutilise ce bloc de `FicheDeLIle.svelte`.
   *Si la surcouche est trop lourde pour cette tranche, un lien « voir dans l'île » qui ouvre
   la fiche de l'île sur cette carte suffit — mais la surcouche est le bon moment « regarde
   ma carte ».*
4. **`figures`** : chargées comme dans `Ocean.svelte` (import dynamique de `figures.js`),
   `null` tant qu'elles chargent — l'album s'affiche sans dessins puis les reçoit.
5. **Un bouton retour** vers l'accueil (Aujourd'hui), comme les autres écrans.
6. **L'album vide** (aucune carte gagnée) : un mot doux, pas un reproche — « Ton album est
   vide pour l'instant. Gagne ta première carte, et elle viendra s'y poser. » Pas de bouton
   injonctif.

**Rien de neuf à inventer côté visuel** : les briques, l'emboîtement, le repli/dépli viennent
de `RangeesDeBriques`. Pas d'animation de « brique fraîche » ici (elle appartient à la fiche,
juste après le gain) : l'album est un lieu calme.

Pour cette tranche, l'album couvre **les cartes-briques** (la collection principale). Le
**Chimiodex** et l'**Album des parenthèses** restent sur leurs îles ; on pourra, plus tard,
poser en bas de Mon album un lien « les albums spéciaux ».

---

## Partie D — le branchement (additif)

- Dans `App.svelte` : une nouvelle **vue `"album"`**, ouverte par l'adresse `#mon-album`.
  Ajoute `MonAlbum` à l'import et un `{:else if vue === "album"}` qui le rend, avec le retour
  vers l'accueil. Fais entrer `"mon"` dans le calcul de `vue` (ligne ~175), sur le modèle de
  `"aujourd"` → `"aujourd-hui"`.
- `auAlbum` passé à `<AujourdHui>` : aujourd'hui `voirLOcean` ; fais-le pointer vers la
  nouvelle vue (une petite fonction `voirLAlbum()` qui pose `#mon-album`, sur le modèle de
  `voirLOcean`).
- Dans `accueil/Aujourd-hui.svelte` : mets à jour le commentaire d'en-tête et celui du prop
  `auAlbum` (ligne 14 et ligne 41) — « Mon album : l'album unifié des cartes gagnées », non
  plus « l'océan ». Le bouton (ligne 152) ne change pas.
- **Ne touche pas aux portes** (décision J11). On y arrive toujours par « Revenir à l'ancien
  accueil ».

---

## Partie A (facultative, tout à la fin) — un mot sur Aujourd'hui

Le libellé des révisions dit « elles attendront ». La maquette disait « tu peux les garder
pour demain ». **Si c'est trivial**, aligne-le ; sinon laisse — ce n'est pas important. (La
petite phrase d'accroche sous la découverte, présente sur la maquette, attendra qu'une
découverte ait un résumé d'une ligne : **ne la fais pas** cette fois.)

---

## L'essai et la vérification

- Un banc `jeu-physique/essais/mon-album.py` (Playwright), sur le modèle des autres : ouvre
  `#mon-album` avec un dépôt de progression qui a gagné des cartes sur **deux** îles, vérifie
  le titre, la ligne de bilan, **deux** sections dans l'ordre de l'océan, des briques gagnées
  visibles, et l'ouverture d'une carte en grand. Un second cas : dépôt sans carte gagnée → le
  mot de l'album vide. **Capture** `essais/mon-album/*.png`.
- **`npm run build` d'abord**, puis le banc Playwright : il sert `dist/` tel quel, il faut
  qu'il voie le travail neuf (le piège de P4a).
- `npm test` à la racine (les trois suites : commun, olympiade, jeu) **au vert**, la suite
  `jeu` enrichie des tests de `album.js`.

## Les règles (rappel)

- Rien en ligne sans l'accord de Jérôme. Commentaires en français. Dater avec `git log`.
- **Clés jamais renommées** (on ajoute, on ne renomme pas).
- **Fichiers fabriqués** (`cartes.js`, `figures.js`, `catalogue.js`…) **jamais retouchés à la
  main** ; ici on ne fait que les **lire**.
- Jamais de score, de verrou, de chrono, d'obligation visible. Les polices ne se chargent pas
  depuis le réseau (l'album doit marcher hors ligne).
- Une branche, un journal dans `journal/`, une PR. Supprime la branche `aujourd-hui`
  (fusionnée) au passage.

## Le journal

Dans `journal/2026-12-19-mon-album.md` : ce que fait `album.js` (et comment le filtre
« rangée à brique gagnée » marche), l'écran et sa surcouche (ou le lien vers la fiche si tu
as pris ce chemin), le branchement, l'essai, l'état de `npm test`. Mets `ARCHITECTURE.md` à
jour (le dossier `album/`). Et **tes questions** s'il en reste.
