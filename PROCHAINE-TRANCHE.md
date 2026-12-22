# PROCHAINE TRANCHE — La calculatrice partout + un seul monde (V2-D)

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code (qui construit). Écrit par claude.ai le 22 décembre 2026. À lire à la racine du clone, puis « lis PROCHAINE-TRANCHE.md et fais-le ». Rien en ligne sans l'accord de Jérôme.*

*(Posé dans le clone par Jérôme le 22/12, fait par Claude Code le même jour sur la branche `calculatrice-partout`, A et B dans une seule PR. Le bilan, les écarts et les questions : `journal/2026-12-22-calculatrice-partout.md`. En route, un défaut de la calculatrice : `\frac13`, comme MathLive l'écrit, ne se calculait pas ; corrigé. Le prof de colle n'existe pas encore dans le code : rien n'est branché pour lui. La version précédente de ce fichier : `git show ecd5d11:PROCHAINE-TRANCHE.md`.)*

## Où on en est

`main` à `ecd5d11` (V2-J, la lecture à voix haute, fusionnée). Les garçons testent la pré-version. Jérôme a testé ce matin sur le compte de Côme : **dans certains exercices, la calculatrice n'apparaît pas**, il a dû sortir de l'appli. On règle ça d'abord, puis on avance sur « un seul monde ».

Cette tranche a **deux parties indépendantes** (A et B). Tu peux les livrer en une PR ou deux, à ta main — mais les deux dans cette tranche.

---

## PARTIE A — La calculatrice partout

### Le constat (vérifié dans le code)

La calculatrice existe et elle est bonne : `src/clavier/Calculatrice.svelte` (une case MathLive, le pavé, le résultat **exact** par défaut et décimal à la demande), adossée à **Giac** (`calculatrice.js` → `lib/giac.js`), et **elle marche hors ligne**. Le souci n'est pas la calculatrice, c'est **où elle est montée** :

- Elle n'est montée **qu'à un seul endroit** : `src/episodes/moule/DefiDuMoule.svelte` (les défis « brique »), dans un tiroir ouvert par un bouton, **quand le défi la propose** (`calculatriceProposee(defi)`, `calculatrice.js`).
- **Partout ailleurs, rien** : les ateliers/mondes (`ateliers/Atelier.svelte`, via `Figure.svelte`), les scènes d'épisode (`episodes/*/…`, p. ex. `ScenePage.svelte`, `Episode5b.svelte`), et la **séance du jour** (`seance/Seance.svelte`) ne la montent pas.

Donc ce qu'on avait fait le 17/12 (« correctif B ») était **scopé aux défis du moule**, pas généralisé. C'est ce que Jérôme a rencontré.

### Ce qu'on vise

La calculatrice devient un **outil toujours à portée**, à **un tap**, dans **tout** ce que l'enfant résout : la séance du jour, les ateliers, les scènes d'épisode, les défis. Pas un outil que chaque enveloppe doit penser à inclure — **un seul**, monté une fois, présent partout.

### Comment (grandes lignes, le point de montage à ta main)

- **Monte la calculatrice une seule fois**, au plus haut point sensé du parcours de jeu de l'enfant (par exemple au niveau de `App.svelte` ou de la coquille qui enveloppe la séance / les ateliers / les épisodes), sous la forme d'un **bouton flottant discret « Calculatrice »** (une pastille, coin bas) qui ouvre le **même** `Calculatrice.svelte` dans un tiroir. Réutilise le composant existant — **ne le duplique pas**.
- **`DefiDuMoule.svelte`** : son tiroir actuel se **fond** dans cet outil partagé (supprime la logique en double ; garde, si tu veux, `calculatriceProposee` comme simple raccourci « ouverte d'office » pour les défis de calcul, mais l'outil global reste joignable partout).
- **Où la cacher ?** Si un contexte n'a aucun sens pour elle (une pure découverte en lecture, un écran sans rien à calculer), tu peux la masquer — mais par **défaut elle est là**. En cas de doute, montre-la : Jérôme la veut présente, quitte à ce qu'elle soit parfois inutile, plutôt qu'absente quand il en faut une.
- **Rien ne change au calcul ni au jugement** : la calculatrice **ne juge rien**, c'est un outil (le défi garde sa propre case et sa validation). On ne touche ni aux réponses, ni à la progression, ni aux cartes.
- **Hors ligne** : Giac est déjà embarqué, donc l'outil marche hors ligne comme avant — vérifie-le.

### Vérification (partie A)

Un banc Playwright : ouvrir **un atelier/monde**, **une scène d'épisode**, **un exercice de la séance du jour** → dans chacun, la calculatrice est **joignable** (le bouton est là), s'ouvre, calcule un exact et un décimal (p. ex. `1/3 + 1/6 = 1/2`). Et le défi du moule l'a toujours. Un essai hors ligne : elle répond encore.

---

## PARTIE B — Un seul monde (V2-D, premier pas)

### Pourquoi

La plus grosse source d'**éparpillement** qui reste (plan § 2, § 3.1) : **deux cartes du même monde** —
- `carte/Carte.svelte` : les îles **où l'on joue** (le près) ;
- `ocean/Ocean.svelte` : **tout ce qui est prévu**, en mers → archipels → îles → fiche (le loin).

**V2-D** les réunit : *l'océan devient le **zoom arrière** de la même carte.* On prend le **premier pas** : les relier en un seul lieu, par un geste de zoom, **sans** refondre leur dessin.

### Le premier pas

- **« Le monde »** (le 2ᵉ des trois lieux) est **un seul lieu**. On y entre → on tombe sur la **carte** (le près).
- Sur la carte, un bouton **« vue d'ensemble »** (loupe −, ou le pincement) **dézoome vers l'océan**, posé **sur l'archipel de l'île qu'on regardait** (pas en haut de l'océan).
- Sur l'océan, « entrer » dans une **île jouable** **zoome vers la carte**, à cette île. Une île **en construction / en préparation / dans la brume** garde l'océan (fiche, sans « Jouer »).
- **Un seul fil, continu** : la place est **partagée et gardée** (`App.svelte` garde déjà le `lieu` de l'océan ; étends-le pour que carte ↔ océan se retrouvent au même endroit). Le fil d'Ariane de l'océan = la navigation du **loin** ; la carte = le **près**. On passe de l'un à l'autre par le **zoom**, jamais par deux entrées de menu.
- **La recherche et le prof de colle** (catalogue, sans IA) **vivent dans « Le monde »**, joignables des deux côtés.

**Ce qu'on NE fait PAS ici** : fondre les deux dessins en **un seul canevas** à zoom continu (la carte isométrique et la carte marine restent deux rendus). C'est le raffinement d'après. Le gain du jour : l'enfant ne voit plus deux cartes, mais un monde avec un bouton pour reculer et un pour entrer.

### Le branchement

- `App.svelte` : « Le monde » = **un lieu unique** tenant les deux vues à un **niveau de zoom** partagé, au lieu de `Carte` / `Ocean` jointes par `voirLOcean` / `voirLaCarte`. Garde la place des deux.
- `Carte.svelte` reçoit un **« dézoomer »** (vers l'océan, sur l'archipel courant) ; `Ocean.svelte` garde `auVoirLaCarte` mais présenté comme un **zoom avant** (« entrer »), pas « changer d'écran ».
- Rien ne change à la **progression**, aux **cartes**, aux **états d'étape** : que la **navigation**.

### Vérification (partie B)

Banc Playwright : entrer dans « Le monde » → **carte** ; dézoomer → **océan sur l'archipel de l'île** regardée ; de l'océan, entrer dans une île jouable → **carte** à cette île ; quitter puis revenir → on **retrouve l'endroit** ; la recherche est joignable des deux côtés. Captures.

---

## Les règles (rappel, pour A et B)

- **Rien en ligne sans l'accord de Jérôme.** On ne touche pas à l'île 3D (bac à sable V3).
- On ne change **ni la progression, ni les cartes, ni les clés** (clés jamais renommées). Pas de score, de verrou, de chrono. Le jeu marche hors ligne. Commentaires en français. Dater avec `git log`. `npm test` à la racine au vert, testeur-élève passé. Branche(s) + journal dans `journal/` + PR.

## Le journal

Dans `journal/2026-12-??-calculatrice-partout.md` (et, si tu sépares, `…-un-seul-monde.md`) : où la calculatrice est montée désormais, comment `DefiDuMoule` s'y fond, les contextes éventuellement masqués ; puis le lieu « Le monde » unifié, le zoom avant/arrière, la place partagée. Mets `ARCHITECTURE.md` et `V2-PLAN-DE-REFONTE.md` à jour. Et **tes questions** s'il en reste.

---

## Ce que cette tranche NE finit PAS (et pourquoi) — la fin de la V2

Jérôme a demandé « tout ce qu'il faut pour finir la V2 ». Deux morceaux **ne sont pas mécanisables** aujourd'hui, ils ne sont pas dans cette tranche :

- **V2-E « une seule application »** (dissoudre l'ancienne appli Algèbre : gestes et problèmes en séries d'entraînement, dragon au nid, salle d'arcade, `/exercices` retiré ; 5 séances). Le plan lui-même (note du 20/12) dit qu'il faut **d'abord structurer l'entraînement (l'Olympiade dans l'appli)** — une petite réflexion de conception à faire avec Jérôme **avant** de l'écrire. C'est le dernier gros morceau structurel. *Proposition : on fait cette réflexion ensemble, puis V2-E tient en une tranche.*
- **V2-G les images** : la chaîne est prête et le **catalogue est sourcé** (`CATALOGUE-IMAGES.md`), mais il attend que **Jérôme choisisse** les images à garder. Dès son feu vert, j'écris la tranche d'intégration.

Et deux chantiers **au fil de l'eau** (jamais « en une tranche », par nature) : **V2-I la première** (P6-P7, au nouveau moule — contenu, étalé) et le **reste de l'administration du parent** (V2-F : codes, devoirs, rapport des testeurs — le tableau de bord, lui, est fait).

**Donc le chemin vers « V2 finie »** : cette tranche (calculatrice + un seul monde) → une courte réflexion sur l'entraînement → V2-E → tes choix d'images (V2-G) → et la première/l'admin se complètent à leur rythme.
