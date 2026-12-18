# Prochaine tranche

*La boîte aux lettres entre claude.ai (qui conçoit) et Claude Code sur le PC (qui construit). Écrit par claude.ai, recopié par Jérôme depuis le Projet. Règle : Claude Code le lit en premier à chaque séance ; il y trouve les réponses aux questions de son dernier journal, puis la tranche à faire ; ses bilans vont dans `journal/`, que claude.ai lit sur GitHub. Ce fichier est réécrit à chaque tranche ; son histoire est dans git.*

*Version du 18 décembre 2026, 15 h 30, après la fusion de la PR #88 (P4b), `main` à `388da1d`. La chimie de première est **finie**. Tranche : **V2-C, « Aujourd'hui » — premier pas** : l'écran qui compose la journée de l'enfant. Chantier de structure, pas de contenu. **Additif : on ne retire aucune porte**, on ajoute un accueil.*

## 0. Les réponses au journal de P4b

Les sept cartes et étapes sont faites, la chimie de première est finie. Les **cinq corrections** que Claude Code me renvoie sont toutes justes : je les prends en partie A, en tête, parce qu'elles sont rapides et qu'elles touchent des cartes déjà au propre.

1. **Le résumé de `douzaine8`** (166 > 160) → remplacer, mot pour mot, par : « Pour trouver une concentration inconnue, on verse goutte à goutte un réactif connu jusqu'à l'équivalence, où les deux sont en proportions exactes. » (147 signes.)
2. **Le volume molaire de `douzaine10`** → « 25 °C » devient « 20 °C » (le monde dit 24,0 L/mol à 20 °C) : dans le résumé (« environ 24 L à 20 °C ») et dans la règle (« Dans les conditions ordinaires (20 °C, pression atmosphérique), Vm ≈ 24 L/mol »).
3. **La pastille de `douzaine8`** → « Gay-Lussac décrit la burette en 1824 ; en 1832, il dose ainsi l'argent des monnaies. »
4. **La pastille de `rouille6`** → « Lavoisier explique en 1777 combustion et calcination par l'oxygène ; qu'il s'agisse d'un échange d'électrons ne se comprendra qu'après leur découverte, en 1897. »
5. **L'espace insécable entre un nombre et son unité** (« 24 L », « 25 °C », « 120 MJ ») → le mettre dans la fabrique (`aLaFrancaise` de `fabriquer.mjs`), **pour toutes les cartes**, comme les espaces fines de l'autre jour : une espace (ordinaire ou fine) entre un nombre et une unité ou un symbole devient insécable. Retirer alors la correction à la main faite dans `lycee-13.js`, devenue inutile. Un essai de la fabrique le vérifie.

## 1. La tranche : V2-C, « Aujourd'hui » — premier pas (branche `aujourd-hui`, partie de `main`)

Le but : donner à l'enfant, en ouvrant l'appli, **sa journée composée pour lui** — pas une carte du savoir, mais 1 découverte + 1 entraînement + 3 révisions, et un devoir en bas s'il y en a un. La maquette est décidée (canevas Design « Aujourd'hui », `V2-PLAN-DE-REFONTE.md` § 3.1). **Ce premier pas est additif** : on construit l'écran et on le branche comme accueil, **sans retirer les trois portes** (S'entraîner, Découvrir, Réviser) ni « Ma séance » — on verra si elles disparaissent une fois que tu auras vu « Aujourd'hui » marcher (c'est la décision J11, encore ouverte).

### Partie A : les cinq corrections de chimie (§ 0)

Rapide, en premier, pour partir sur une chimie au propre. `npm run build` ensuite (la fabrique a changé), et `brique.py` **avec un build frais** (le journal de P4b note que sans `--dev` il sert `dist/` tel quel : rebâtir d'abord).

### Partie B : le compositeur de la journée (`src/seance/aujourdhui.js`, module pur testé)

Une fonction `journeeDe(enfant, { progression, revision, maintenant, devoir })` qui rend `{ decouverte, entrainement, revisions, devoir }`, à partir de ce qui existe déjà — elle ne joue rien, elle choisit :

- **La découverte** : la **prochaine étape non traversée** du parcours de l'enfant (sa classe), lue sur `parcours.js` (l'ordre des étapes) et `progression.svelte.js` (`traverses`). Un enfant a deux parcours (maths, physique-chimie) : on **alterne un jour sur deux** (une clé « dernière discipline vue » dans la progression), et on saute une étape dont les prérequis ne sont pas traversés. Aucune étape en préparation (cachée) n'est proposée.
- **L'entraînement** : une **séance « Ma séance »** (`seance.js`, `Seance.svelte`), déjà adaptative sur les compétences fragiles (`adaptatif.js`, `reunirReponses`). Le compositeur ne refait pas la séance : il la désigne, sur la compétence la plus fragile du moment.
- **Les trois révisions** : les **cartes dues** aujourd'hui, lues sur la boîte (`revision/boite.js` → `commun/boite-a-cartes.js`), au plus trois, dans l'ordre de la boîte. S'il y en a moins de trois, on en montre moins ; s'il n'y en a pas, la section ne s'affiche pas.
- **Le devoir** : `devoir` est passé tel quel (une série posée par le parent). **Pour ce premier pas, il n'y a pas encore de compositeur de devoir côté parent** : `devoir` vaut `null`, donc la 4e ligne ne s'affiche pas (le cas normal que Jérôme a voulu). On laisse le champ dans la signature pour plus tard.

Essais (`aujourdhui.test.js`) : la découverte est bien la prochaine non traversée ; l'alternance maths/PC ; au plus trois révisions ; rien d'imposé (une journée sans révision due est valide) ; une étape cachée n'est jamais proposée.

### Partie C : l'écran (`src/accueil/Aujourd-hui.svelte`)

L'écran de la maquette, dans le langage des briques (Bricolage Grotesque + Literata), **repris du canevas Design « Aujourd'hui »** (je peux te montrer ses planches si un doute) :

- en haut, la date et une ligne neutre (sans prénom) ;
- **Découvrir** : la carte de la prochaine étape (nature, île, titre), un bouton « Commencer » qui l'ouvre comme un épisode ;
- **S'entraîner** : la compétence du jour, un bouton qui lance « Ma séance » ;
- **Revoir** : les trois briques dues en vignette, un toucher ouvre la révision (`Revision.svelte`, V2-A) ; la ligne « jamais obligé » ;
- **le devoir en bas** : seulement si `devoir` n'est pas `null` (donc jamais pour ce premier pas) ;
- en bas, les **trois lieux** : Aujourd'hui (actif), Le monde (la carte de l'océan existante), Mon album (l'album existant). Ce sont des liens vers ce qui existe, pas des écrans neufs.

Accessibilité comme les autres écrans ; pas de score, pas de verrou, pas de chrono. `prefers-reduced-motion` respecté.

### Partie D : le branchement (additif)

Dans `App.svelte`, « Aujourd'hui » devient l'**accueil par défaut d'un compte enfant** (`#aujourd-hui` l'ouvre aussi). **Les portes et « Ma séance » restent joignables** (par exemple « Le monde » les contient, ou un petit lien « tout voir ») : on ne retire rien. Un réglage simple (ou le raccourci de développement) permet de revenir à l'ancien accueil, le temps de la bascule. Rien n'est mis en ligne : Côme joue toujours la version du 11 d'ici à ta décision.

## 2. Essais, captures, journal

`npm test` vert (le compositeur, la fabrique corrigée, les cartes de chimie retouchées) ; `brique.py` **sur un build frais** (les cartes de chimie, les espaces insécables nombre-unité) ; captures : l'écran « Aujourd'hui » d'un compte de test (avec des révisions dues, puis sans), sur téléphone et sur PC ; une découverte alternant maths/PC sur deux jours (horloge simulée). **Regarde-les avant le journal.** Journal `2026-12-18-aujourd-hui.md` (ou daté du lendemain), PR, pas de mise en ligne. Mets `ARCHITECTURE.md` à jour (le dossier `accueil/`, le compositeur `seance/aujourdhui.js`).

## 3. Ce qui n'est pas dans ce premier pas

Le retrait des trois portes (décision J11, après que Jérôme a vu « Aujourd'hui ») ; le compositeur de devoir côté parent (repensé à part) ; le tableau de bord du parent (V2-F) ; la dissolution de l'ancienne appli (V2-E). Ce premier pas pose l'écran et le compositeur ; le reste de V2-C suit.

## 4. Ce qui attend Jérôme

- Valider P4b (les sept cartes de chimie) sur le PC.
- Regarder « Aujourd'hui » sur un compte de test, et dire : **les trois portes disparaissent-elles** (elles deviennent inutiles), ou restent-elles en menu secondaire ? (décision J11).
- Après : finir V2-C (le devoir, la bascule), puis V2-F (le parent) — ou revenir au contenu (P3, P5).

## 5. À la fin

Le bilan dans `journal/`, un commit (ou plusieurs, lisibles), la PR, la rubrique « Questions à Jérôme ».
