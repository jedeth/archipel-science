# Plan — tranche E2 ter, la valeur exacte et la case vide

> Conception : `../specs/2026-12-11-valeur-exacte-case-vide-design.md`.
> Dossier de travail `/home/molina/archipel-valeur-exacte`, branche `valeur-exacte-case-vide`.
> Chaque tâche en TDD : l'essai d'abord, le voir échouer, puis le code. Commentaires en français,
> pour un débutant (« Reçoit / Renvoie »). Un commit par tâche, en français (`git commit -F`).
> Quelques mutants à la main. Essais : `npm test` à la racine. Le jeu n'est assemblé que dans le
> dossier de travail, **jamais dans le clone servi**. Comptes d'essai du banc seulement.

## Tâche 1 — La valeur exacte, dans `jugerUneSaisie`

`jeu-physique/src/olympiade/gabarits.js` :

- `enFractions(ecriture)` (exportée, pure) : chaque nombre à virgule `\d+\.\d+` réécrit en
  fraction entre parenthèses, zéros de tête retirés (`0.05` → `(5/100)`, `4.24` → `(424/100)`).
- `chiffresApresLaVirgule(ecriture)` (exportée, pure) : le plus grand nombre de chiffres après la
  virgule dans l'écriture, 0 s'il n'y a pas de virgule.
- `exacte = (a, b) => \`simplify((${a})-(${b}))\`` : la commande de la comparaison exacte.
- `jugerUneSaisie` range chaque case (exacte, approchée, fausse : conception § 3) et rend le
  nouveau verdict `« approchee »`. Son commentaire d'en-tête le dit ; celui de `TOLERANCE` aussi.

Essais (`gabarits.test.js`) : le faux Giac apprend `simplify((a)-(b))` (il rend `0` quand l'écart
calculé en JavaScript est nul à 10⁻¹⁵ près, l'écart sinon) ; `enFractions` et
`chiffresApresLaVirgule` ; 3,5 et −3,5 justes (couple), 1,25 juste pour 5/4, 9,0 juste pour 9 ;
4,24, 4,2, 4,3 et 4,242640687 approchées pour √18 ; 0,333333333 approchée pour 1/3 ; 4,5 fausse ;
un couple avec une case approchée et l'autre juste → approchée ; une case approchée et l'autre
fausse → faux ; une erreur connue tapée en décimale exacte reste nommée. L'essai actuel « 4,24
est faux » devient « 4,24 est approchée ». Aucune commande `simplify` pour une réponse sans
virgule.

## Tâche 2 — Le message de ce qui est à reprendre

`gabarits.js` : `MESSAGES_ILLISIBLE` gagne `approchee` ; `MESSAGE_PANNE` ; `jugerDesChamps` rend
`raison: "approchee"` avec le verdict approché ; `messageAReprendre(jugement)` (conception § 4).

Essais : chaque verdict et chaque raison ; juste et faux rendent `null` ; une raison inconnue
donne le message général.

## Tâche 3 — « Ma séance » et l'Olympiade s'en servent

- `seance/Seance.svelte` : `messageAReprendre` remplace les deux tests (illisible, panne).
- `olympiade/Olympiade.svelte` : une réponse à reprendre ne compte pas ; `avertissement` passé à
  `SaisieMath`, remis à `null` par `preparer()` et quand une réponse est comptée ; `occupe` rendu
  à `false` avant de sortir ; le commentaire de `jugerLaSaisie` corrigé.

Vérification : `npm test`, `npm run build` dans le dossier de travail (sans nouvel avertissement
du compilateur).

## Tâche 4 — Le vrai Giac et le banc

- Dans le dossier de brouillon : le vrai Giac lancé dans Node, sur les commandes que la tâche 1
  envoie (tableau dans le registre).
- Le banc navigateur d'E2 bis, réduit et adapté : téléphone 390 px, vrai serveur (données
  jetables, compte `banc`), vrai Giac. Séance : 4,24 pour une distance → le message, la question
  ouverte, rien d'enregistré ; puis √ juste. Une décimale exacte jugée juste (un milieu en
  x,5). Olympiade : une fraction vide → le message, aucun résultat ; puis la bonne réponse comptée.
  Aucune erreur de console, aucune requête hors du serveur. Captures lues.

## Tâche 5 — Relecture neuve, correctifs, registre, documents

- Relecteur neuf sur le diff ; chaque Important reproduit par un essai avant d'être corrigé,
  chaque Minor consigné.
- Registre d'exécution `2026-12-11-valeur-exacte-case-vide-registre-execution.md`.
- `CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md` (ligne E2 ter), `ETAT-DE-LA-PLATEFORME.md` (§ 5, § 9),
  `olympiade/REPRISE.md` (150 lignes au plus) ; le registre d'E2 bis renvoie à celui-ci pour ses
  points mineurs 1 et 2.

## Tâche 6 — Arrêt

Sur la demande de Jérôme : la branche poussée, la demande de fusion ; la fusion par lui ; la mise
en ligne avec son accord (`npm run build` dans `jeu-physique/` du clone servi).
