# Tranche E2 ter — la valeur exacte et la case vide — registre d'exécution

> Exécution du 11/12/2026, d'après la conception
> `docs/superpowers/specs/2026-12-11-valeur-exacte-case-vide-design.md` et le plan
> `2026-12-11-valeur-exacte-case-vide-plan.md`, validés le jour même par Jérôme (« oui, je
> valide, commite et exécute jusqu'au bout »).
> Branche `valeur-exacte-case-vide` (depuis `main` `02c8e84`), dossier de travail
> `/home/molina/archipel-valeur-exacte`, **pas encore poussée**.
> TDD, mutants, le vrai Giac dans Node, banc dans le navigateur avec le vrai serveur, puis
> relecture neuve. **Seul le jeu change**. **Rien en ligne** : la fusion et le build dans le
> clone servi attendent l'accord de Jérôme (tâche 6).

## Les chiffres

| | Avant | Après |
|---|---|---|
| Essais `commun/` | 42 | 42 |
| Essais de l'appli | 727 | 727 |
| Essais du jeu | 3 342 | 3 360 (107 fichiers) |
| dont `gabarits.test.js` | 39 | 57 |
| Mutants à la main | | 20, tous tués |
| Avertissements du compilateur | 4 (`Olympiade.svelte`, d'avant) | les mêmes 4, aucun nouveau |

## Ce qui a été fait

1. `9abf294` — conception et plan.
2. `c392fce` — **la valeur exacte** dans `jugerUneSaisie` (`gabarits.js`) : chaque case est rangée
   exacte, approchée ou fausse ; une case à virgule tout près de l'attendu est vérifiée par Giac
   sans arrondi (`simplify`, chaque nombre à virgule réécrit en fraction par `enFractions`) ;
   nouveau verdict `« approchee »`. `chiffresApresLaVirgule`, `exacte`.
3. `1a7323e` — **la phrase de ce qui est à reprendre**, en un seul endroit : `messageAReprendre`,
   `MESSAGE_PANNE` (sorti de `Seance.svelte`), la raison `« approchee »` dans `jugerDesChamps`.
4. `6fe34df` — **les deux écrans** s'en servent. Dans l'Olympiade, une case vide, une lettre, une
   écriture illisible, une valeur approchée ou une panne de Giac ne comptent plus : la phrase sous
   les cases (`avertissement` de `SaisieMath`), aucun résultat, la question reste ouverte.
5. `b25c5ad` — **les correctifs de la relecture** (plus bas).
6. `97ab207` — ce registre et les documents.
7. **« Passer cette question »**, demandé par Jérôme après la relecture (plus bas).

## Écarts au plan et à la conception

- **La borne de la valeur approchée est stricte** (relecture, Important I1) : la conception § 3
  disait « ne dépasse pas 10⁻ᵏ ». Un nombre décimal faux d'une unité sur son dernier chiffre
  (3,6 pour 3,5) n'est pas une valeur approchée : c'est faux. La conception est alignée (§ 3).
- **Au-delà de neuf chiffres après la virgule**, une case à moins de 10⁻⁹ de l'attendu sans
  l'égaler est rangée « approchee » sans comparer à 10⁻ᵏ : les nombres à virgule de l'ordinateur
  ne mesurent pas plus fin. Écrit dans le commentaire de `jugerUneSaisie` (relecture, Minor 2).
- **Le message de la valeur approchée** est `MESSAGE_APPROCHEE`, à part, et non une entrée de
  `MESSAGES_ILLISIBLE` comme le disait le plan (tâche 2) : une valeur approchée n'est pas
  illisible (relecture, Minor 6).
- **La phrase s'efface au début de chaque correction**, dans l'Olympiade et aussi dans la
  séance (relecture, Minor 8) : la même phrase deux fois de suite ne se voyait pas. Le plan ne
  touchait pas à ce comportement de la séance.
- **Un essai écrit faux, puis rectifié avant le commit** : la tâche 1 attendait « faux » pour 4,25
  pour √18 ; or 4,25 est à 0,0074 de √18, une valeur approchée à 0,01 près (par excès). Le
  commentaire qui l'accompagnait était confus ; réécrit.
- **La décimale exacte au banc** s'est jouée dans l'Olympiade (partie D, −4,5 et 2,5 pour
  (−9/2 ; 5/2)) et non dans la séance : le hasard fixé de la séance n'y amenait aucune
  demi-coordonnée. Un second hasard, trouvé par un petit script, donne à l'Olympiade un milieu et
  une distance en saisie.
- Le plan nommait 0,333333333 pour 1/3 ; les essais prennent 3,333333333 pour 10/3 (un centre de
  gravité réel).

## Les mutants

Vingt fautes faites à la main, chacune attrapée par un essai :

- **Tâche 1 (8)** :
  - `simplify` demandé même sans virgule ;
  - la réponse de Giac ignorée ;
  - une borne dix fois plus large ;
  - « approchée » malgré une case fausse ;
  - les zéros de tête gardés ;
  - le premier nombre de chiffres au lieu du plus grand ;
  - toujours la première valeur de l'attendu ;
  - `enFractions` oublié.
- **Tâche 2 (6)** :
  - la phrase de la valeur approchée perdue ;
  - la panne comptée ;
  - un verdict inconnu compté ;
  - la raison ignorée ;
  - pas de raison « approchee » ;
  - « faux » à reprendre.
- **Correctif (4)** :
  - la borne non stricte (le défaut lui-même) ;
  - la borne sans marge ;
  - l'attendu sans fractions ;
  - le message de la valeur approchée perdu.
- **« Passer » (2)** :
  - les questions passées comptées dans le total ;
  - les questions passées oubliées du bilan.

## Le vrai Giac, dans Node (hors du dépôt)

Le fichier `giacwasm.js` du jeu, lancé dans Node (`vm.runInThisContext`, pour qu'il lise notre
`Module`), sous la vraie correction du jeu (`jugerDesChamps`), dans le dossier de brouillon
(`giac-exact/vrai-giac.mjs`) :

- **41 cas écrits à la main**, tous au verdict voulu. En voici quelques-uns :
  - 1,25 pour 5/4 → juste (`simplify(((125/100))-(5/4))` → `0`) ;
  - (3,50 ; −1,0) pour (7/2 ; −1) → juste ;
  - 1,5√8 pour √18 → juste ;
  - 0,05 × 200/3 pour 10/3 → juste ;
  - 2,5 pour un attendu « 2.5 » → juste ;
  - 4,24, 4,25, 4,2, 4,242640687 et 4,24264068711928 pour √18 → approchée ;
  - 3,333333333 et 3,33 pour 10/3 → approchée (Giac : `-1/3000000000=-3.33333333333e-10`) ;
  - 1,3 pour 5/4 → approchée ;
  - 4,5 et 4,23 pour √18 → faux ;
  - 18,0 pour √18 → faux, erreur nommée ;
  - −3,5 pour 7/2 → faux, erreur nommée ;
  - 3,6, 3,4, 3,51 et 3,49 pour 7/2 → faux ;
  - 3,1, 2,9, 3,0001 et 2,9999 pour 3 → faux ;
  - 0,1 pour 0 → faux ;
  - 1,251, 1,249, 1,24999 et 1,25001 pour 5/4 → faux.
- **375 items tirés** (25 graines × chaque gabarit tapé, vecteurs et fonctions) : l'attendu en
  LaTeX est juste ; sa valeur à quatre décimales est juste si elle tombe juste, et approchée
  sinon ; pour les 331 qui tombent juste, la même valeur fausse d'une unité au 4ᵉ chiffre est
  fausse. **Aucun écart.**
- Vu en chemin : la fonction `exact()` de Giac change 0,333333333 en 333332121/999996364, une
  fraction *proche* ; d'où `enFractions`, fait par le jeu.

## Le banc dans le navigateur (hors du dépôt)

`banc-e2ter/banc.mjs` dans le dossier de brouillon : le vrai serveur de l'appli
(`creerApplication`, données jetables, comptes `banc` et `parent`) devant le jeu assemblé dans le
dossier de travail, le vrai Giac, un téléphone de 390 px à écran tactile, le hasard fixé.
**Aucune erreur, aucune requête hors du serveur.**

| Partie | Ce qui est joué | Constat |
|---|---|---|
| S | « Ma séance » entière au doigt ; à la distance, 10,81 pour √117 | la phrase de la valeur approchée, pas de verdict, Valider se rallume ; puis √117 juste ; 10 réponses enregistrées sur le serveur, pas 11 |
| O | L'Olympiade (vecteurs) ; au centre de gravité, 7 a/b et 1 | « Une case est restée vide. », le compteur reste à 2 / 10 ; puis la bonne réponse juste ; la série finit à 10 sur 10 |
| P | L'Olympiade, `giacwasm.js` refusé | « Je n'arrive pas à corriger pour l'instant… », Valider se rallume, les cases restent modifiables ; « Passer cette question » apparaît après la panne, jamais avant ; quatre questions passées, le compteur va de 3 / 10 à 10 / 10 ; bilan « 6 sur 6 » et « 4 questions passées » ; le stockage local garde 6, 6 et 4 |
| D | L'Olympiade, autre hasard : un milieu, une distance | −4,5 et 2,5 pour (−9/2 ; 5/2) : juste ; 6,32 pour √40 : la phrase, puis √40 juste ; 10 sur 10 |

Captures, toutes lues : la valeur approchée dans la séance et dans l'Olympiade, la fraction
vide, la panne, la décimale exacte jugée juste, la bonne réponse après la phrase, les trois
bilans. Après les correctifs de la relecture, le banc est repassé à l'identique ; les quatre
captures qui montrent une phrase ont été relues. Après « Passer cette question », le banc est
repassé une troisième fois, sans erreur : la panne avec le bouton, le bilan aux questions passées
et un bilan ordinaire ont été relus (dix captures en tout).

## La relecture

Un relecteur neuf a lu le diff, la conception, le plan et les fichiers voisins. Il a passé ses
propres cas au vrai Giac et n'a rien modifié.

- **Important I1 — un décimal faux d'une unité était jugé « approchée ».** Pour 7/2, 3,6 et 3,4
  donnaient « approchee » ; de même −0,9 pour −1, 0,1 pour 0, 3,51 pour 7/2. Le vrai Giac rend
  « 0.1 » tout rond, et la borne était « ≤ 10⁻ᵏ ». Pile sur la frontière, le verdict dépendait
  de l'arrondi : 1,251 pour 5/4 était « approchee », 1,24999 était « faux ». Résultat : un faux
  message, et une réponse fausse qui ne comptait pas.
  - **Reproduit par un essai avant d'être corrigé.** Il a d'abord fallu rendre le faux Giac
    fidèle au vrai : il écrit maintenant ses nombres avec douze chiffres, comme Giac, et rend
    donc « 0.1 » tout rond. L'essai a alors échoué : « 3,6 ; −1 » attendu faux, reçu approchée.
  - **Corrigé** : la borne devient stricte, `|écart| < 10⁻ᵏ × (1 − 10⁻⁶)`. Un essai fait rendre
    à Giac le `0.000999999999998` du vrai, pour que la marge soit tenue.
- **Minor, corrigés** :
  - l'attendu passe lui aussi par `enFractions` : un attendu « 2.5 » donnait `0.0` au vrai Giac,
    et 2,5 n'aurait jamais été juste. Aucun gabarit n'en a aujourd'hui. Essai ajouté ;
  - le message de la valeur approchée est à part (`MESSAGE_APPROCHEE`) ;
  - commentaires rectifiés : la base huit devient « par prudence » (le Giac du jeu lit « 010 »
    comme 10), « si et seulement si » est nuancé, 3,333333333 pour 10/3 ;
  - la phrase s'efface puis revient à chaque correction (les deux écrans) ;
  - la limite du faux Giac est écrite dans son commentaire.

## Après la relecture : « Passer cette question »

Demandé par Jérôme le 11/12, en réponse au point mineur 1 ci-dessous.

- **Dans l'Olympiade, après une panne de Giac**, le bouton « Passer cette question » apparaît
  sous le pavé. Il reste jusqu'à la question suivante, même si l'élève réécrit sa réponse. Avant
  toute panne, il n'y est pas : une case vide ou une valeur approchée se réécrivent, elles ne se
  passent pas.
- **Une question passée ne compte pas**, ni juste ni fausse. `bilanDUneSerie` la compte à part
  (`passees`) ; le total ne compte que les questions corrigées : huit corrigées et deux passées
  font un bilan « sur 8 ». Le bilan l'écrit : « 2 questions passées : Giac ne répondait pas,
  elles ne comptent pas. »
- **Si tout a été passé**, le bilan dit « Giac ne répondait pas : aucune réponse n'a pu être
  corrigée. » La série ne va pas dans le journal : la page du chapitre aurait affiché « 0/0 »
  parmi les dernières séries. Le stockage local garde le nombre de questions passées.
- Ajouté après la relecture neuve, cette partie n'a pas été relue par un relecteur neuf. Elle a
  été vérifiée par TDD, par deux mutants et par le banc (partie P).

## Points mineurs consignés

1. **Tranché par Jérôme le 11/12 — la panne durable de Giac dans l'Olympiade** (relecture,
   Minor 1). Si Giac n'avait pas pu se charger (réseau coupé), une question tapée ne pouvait
   plus être passée, et la série ne pouvait pas finir ; « Quitter » perdait la série en cours.
   Jérôme : « oui, ajoute le bouton Passer ». Fait (section suivante).
2. **Un calcul avec des décimaux est jugé sur toute la case** (Minor 3). Pour √18 :
   - 1,41 × 3 est faux : l'erreur d'arrondi, multipliée par 3, dépasse 0,01 ;
   - 1,4 × 3 et 1,414 × 3 sont « approchée ».
3. **Toute réponse de `simplify` autre que « 0 » range la case parmi les approchées**, même un
   message d'erreur de Giac. Le sens est sûr : la réponse ne compte pas.
4. **Une fraction aux grands nombres reste jugée comme avant**, sans virgule : 4242640687 sur
   1000000000 passe pour √18 (Minor 5). C'est voulu, personne ne l'écrit.
5. **Le faux Giac des essais calcule en nombres à virgule** : un nombre de seize chiffres après
   la virgule lui paraîtrait exact (Minor 7). La limite est écrite ; aucun essai ne tombe dedans.
6. **La phrase reste sous les cases pendant que l'élève réécrit**, jusqu'au Valider suivant,
   comme dans la séance.
7. **Sur le bilan de l'Olympiade, « 1 / 1 » passe sur deux lignes** quand le nom est long
   (« Le quatrième sommet d'un parallélogramme »). Vu sur les captures ; cela vient d'avant cette
   tranche.

## La mise en ligne

Pas encore. Tâche 6 : sur la demande de Jérôme, la branche poussée et la demande de fusion ; la
fusion par lui ; la mise en ligne avec son accord, `npm run build` dans `jeu-physique/` du clone
servi. Il n'y a pas de nouvelle dépendance, donc pas de `npm ci`, et l'appli ne change pas.
