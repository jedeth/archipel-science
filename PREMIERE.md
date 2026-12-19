# La première : audit des îles du lycée et préparation des contenus

*Archipel science — 15 décembre 2026, 18 h 30. Rédigé par Claude (claude.ai, projet « Archipel science ») à la demande de Jérôme : « audite les îles du lycée existant dans le dépôt et prépare le travail pour créer les contenus correspondants au niveau première ». Brief pour l'instance de Claude Code, sur le modèle de `SECONDE.md` (6-10 décembre). Dépôt lu à `a86142a` du 11/12, puis **réaccordé le 16/12 au matin sur `main` à jour (`d4a7f8a`)** : entre-temps Claude Code a construit le collège entier et la seconde, et fait entrer les talons du lycée et de la prépa dans `talons.js`.*

> **Rien n'entre dans le dépôt sans l'accord de Jérôme.** Les deux parcours livrés (`premiere-maths.js`, `premiere-physique-chimie.js`) sont de la préparation, comme ceux de seconde l'étaient le 6 décembre ; ils passent le contrôle `controlerLesParcours()` à un défaut près, connu et expliqué (§ 2.3). Le gel des cartes jouables tient : ce brief dit quoi construire et dans quel ordre, il ne construit rien.

## 1. L'audit : où en est le lycée sur l'archipel

Compté dans le dépôt avec `classeDeLEtape` (la classe d'une étape est le cycle de sa notion principale) et `etapesDeLIle` (une étape « se joue » quand elle est construite) :

| Classe | Étapes dessinées | Se jouent | À construire | Notions de la carte sans étape |
|---|---|---|---|---|
| Seconde | 99 | 81 | 18 | 0 |
| **Première** | **84** | **18** | **66** | **1** (`beer-lambert`, en brume ; accrochée à `douzaine9` dans la branche) |
| Terminale (+ expertes) | 87 | 7 | 80 | non compté |
| Tout l'archipel | 582 | 374 | 208 | — |

*(Chiffres du 16/12 sur `main` à `d4a7f8a` ; ceux du 15/12 sur `a86142a` étaient : seconde 39 sur 89, première 16 sur 80, archipel 258 sur 540. En un jour, Claude Code a construit 116 étapes, dont les deux premières de La pente.)*

Trois constats :

1. **La première est déjà dessinée.** Les notions de première de la carte (24 maths, 15 physique, 13 chimie, 29 informatique) ont toutes leur étape dans le catalogue de l'océan, sur des îles qui existent. Le travail n'est pas d'inventer des îles, c'est de **construire 64 étapes déjà dessinées**, en ateliers, comme les 24 de seconde l'ont été entre le 8 et le 10 décembre.
2. **Ce qui se joue en première se joue par accident** : les 18 étapes construites (pente1 et pente2 depuis le 14/12) sont celles du Ressort (7, les premiers épisodes faits à la main), du Poids de l'air, de Pousser-tirer, du Chaud et du froid, des Dés, des Escaliers et du Laboratoire, parce que ces îles ont été construites pour le collège ou la seconde. Aucune île n'a été construite *pour* la première.
3. **Les talons de première n'ont pas d'étape, par construction** : 31 talons de première dans les audits du 10-11/12 (11 maths, 13 physique, 7 chimie), plus le fil mesure. Ils entrent dans la carte des notions en branche (livraisons `audit-*`), et il faut leur dessiner une étape avant qu'un parcours puisse les toucher.

### 1.1 Les 64 étapes de première à construire, île par île

| Île | Étapes | Ce qu'elles touchent |
|---|---|---|
| La pente | pente3, pente4, pente5, pente6 | nombre dérivé, fonction dérivée, signe, optimisation — **la dérivation** (pente1 et pente2 se jouent depuis le 14/12) |
| La grande roue | roue2 → roue7 | radian, cercle trigonométrique, valeurs remarquables, cos² + sin², périodicité, amplitude-période-phase |
| Les escaliers | escaliers6, escaliers9 | suite géométrique, récurrence |
| La boule de neige | boule5 | fonction exponentielle |
| La balance | balance9 | somme et produit des racines |
| La carte au trésor | tresor8, tresor9 | produit scalaire, équation de cercle |
| Les dés | des7, des10 | probabilités conditionnelles (les trois portes), espérance et variance |
| La chute | chute6 | accélération |
| Le chaud et le froid | chaud9 | travail et chaleur |
| Le circuit | circuit11 | le capteur (pont diviseur) |
| L'aimant | aimant10 | champ électrique (**devenu `charges1`** le 19/12, sur l'île neuve « Les charges » : voir § 3, P5) |
| Le grand tableau | tableau11 | électronégativité |
| La douzaine du chimiste | douzaine7, douzaine8, douzaine10 | tableau d'avancement, titrage, volume molaire |
| La rouille et la pile | rouille6, rouille7 | oxydant-réducteur, demi-équations |
| Les chaînes de carbone | carbone2 → carbone5 | alcanes, isomères, formules, groupes caractéristiques |
| Le chou rouge | chou8 | couple acide-base |
| Vite ou jamais | vite7 | énergie de combustion |
| *Informatique (NSI 1re, hors de ce brief)* | 29 étapes : Le cadenas (3), La machine toute nue (4), Le python (3), La vitrine (4), Le grand classeur (2), Le carnet de clients (4), La colonne vertébrale (4), Le plus court chemin (2), La lettre en morceaux, Le robot, Le perroquet savant | **à auditer avec le programme de NSI** avant de construire |

Soit **35 étapes de maths et physique-chimie** à construire, et 29 d'informatique qui attendent leur audit.

### 1.2 Les mondes d'atelier disponibles

Treize mondes à curseur existent (`src/ateliers/mondes/`) : circuit, aimant, optique, matière, nombres, puissances, balance, fonctions, réels, logique, repère, hasard, python. La seconde a été construite avec eux. Pour la première, deux mondes manquent à mon avis, à discuter avec Jérôme avant la tranche P3 :

- **un monde « pente »** : une courbe, une loupe qui zoome jusqu'à ce qu'elle soit droite, le nombre lu, reporté sur une seconde courbe. C'est l'idée même de l'île (son champ `jeu` le dit) et c'est ce que le monde « fonctions » ne fait pas. Il sert aussi à la Boule de neige (boule5 : la courbe qui est sa propre pente) et à la Chute (chute6).
- **un monde « roue »** : un cercle de rayon 1, un point qui tourne, le sinus lu comme une hauteur et reporté dans le temps. L'épisode ep4 du Ressort le fait déjà à la main : à généraliser plutôt qu'à recopier six fois.

Le reste se construit avec l'existant : balance (balance9), repère (tresor8, tresor9), hasard (des7, des10), matière (tableau11, douzaine*, carbone*), circuit (circuit11), aimant (aimant10), logique.

## 2. Les deux parcours de première, livrés

Même format que la seconde, même contrôle, deux champs de plus (`aCreer`, `routesAVenir`), expliqués en tête de chaque fichier.

### 2.1 `premiere-maths.js`

12 chapitres dans l'ordre du programme de spécialité (2019) : suites · second degré · dérivation locale · dérivation globale · exponentielle · trigonométrie · produit scalaire · géométrie repérée · probabilités conditionnelles · variables aléatoires · algorithmique · logique. **44 étapes sur 17 îles, 18 se jouent, 26 à construire, 8 à créer** pour les talons (`balance10` signe du trinôme, `pente12`-`pente13` dérivées de référence et produit-quotient, `boule11` relation fonctionnelle de l'exponentielle, `compas13` Al-Kashi, `tresor13` vecteur normal, `des12` probabilités totales, `des13` variable aléatoire). Contrôle : **0 défaut**.

### 2.2 `premiere-physique-chimie.js`

13 chapitres dans l'ordre du programme (2019) : suivi d'un système · structure et polarité · entités organiques · synthèse · interactions et champs · fluide au repos · mouvement · énergie électrique · énergie mécanique · énergie chimique · ondes mécaniques · images et couleurs · modèles de la lumière. **59 étapes sur 19 îles, 28 se jouent, 31 à construire, 24 à créer** (les 20 talons de première de l'audit PC, le fil mesure, et trois notions de terminale que le programme met en première, § 4).

### 2.3 Le seul défaut du contrôle

`beer-lambert` est en première sur la carte sans aucune étape dessinée (elle est dans `etapes-en-brume.js`, `empreinte1`). Le parcours ne peut pas la toucher. Deux sorties : dessiner `empreinte1` dans le catalogue (l'île des empreintes existe en brume, c'est la spectroscopie) ou l'accrocher à `douzaine9` (dosage par la couleur) en deuxième notion. **Je recommande la seconde** : Beer-Lambert est exactement le dosage par la couleur, et l'île des empreintes garde la spectroscopie IR et la RMN pour la terminale.

## 2 bis. Ce qui est fait sans Jérôme, dans la branche `premiere-et-metiers` (16/12, sur `main` à `d4a7f8a`)

La branche du 15 au soir (`premiere-et-talons`, sur `a86142a`) a été **refaite le 16 au matin** sur `main` à jour, dans la convention du dépôt (les talons vivent dans `talons.js` avec `talon: true`, les audits dans `audits/`) : Claude Code y avait déjà fait entrer les 157 talons du lycée et de la prépa le 11/12, et donné une étape à onze d'entre eux le 14. **4 012 essais du jeu verts, 798 de l'appli verts.** Rien en ligne.

| Ce que la branche apporte | Ce que le jeu en voit |
|---|---|
| `premiere-maths.js`, `premiere-physique-chimie.js` dans `src/parcours/`, exportés, dans **`PARCOURS_EN_PREPARATION`** ; `controlerLesParcours()` les contrôle ; `beer-lambert` accrochée à `douzaine9` ; `parcours.test.js` étendu | **Rien** : `PARCOURS` (ce que lisent la page des chapitres et les lanternes) ne change pas. Jérôme les y fera passer quand assez d'étapes de première se joueront. |
| les **133 talons** des deux audits du 15/12 dans `talons.js` (métiers 44, sciences appliquées 90 moins `effet-de-serre`, qui existait déjà avec son étape depuis le 14/12) ; les domaines `materiaux` (physique) et `procedes` (chimie) ; `reacteurs-continus` en `procedes` ; les quatre déplacements en U1 (`viscosite`, `echantillonnage`, `quantification`, `amplificateur` ; `regression` est en Tle sur la carte, pas en U3 : rien à déplacer) ; les sortes des 133 dans `sortes.js` ; `audits/AUDIT-FILIERES-TECHNIQUES.md` et `audits/AUDIT-SCIENCES-APPLIQUEES.md` | Rien : un talon n'a pas d'étape. La carte passe de 974 à **1 107 notions** (278 talons). |
| `filieres.js` et son essai (13 filières, 327 notions) | Rien : information seulement. |
| `PREMIERE.md`, `MOULE-DE-LA-BRIQUE.md`, `USINE-A-CONTENU.md`, `V2-PLAN-DE-REFONTE.md`, `HISTOIRE.md` à la racine ; `AGENT-BLENDER.md` § 3 bis et la mise à jour du 15/12 de `CARTOGRAPHIE-BRIQUES-ET-ASSISTANT.md` | — |

Les clés `aCreer` des parcours ont été renumérotées là où Claude Code avait pris la clé entre-temps (`balance10`, `tresor13`, `tri12`, `tri13`, `circuit14`, `carbone12`, `chaud14`, `rayon15`, `pousser12`, `tambour8`, `ciel13`, `compas13`, `des12`) ; `photon`, `effet-photoelectrique` et `niveaux-d-energie` ont déjà leurs étapes dessinées dans la brume (`grains1` à `grains3`) : à sortir de la brume, pas à créer.

**Ce qui n'a pas été fait sans lui** : construire une étape de première (carte, fiche, monde d'atelier) dépend du moule de la brique (`MOULE-DE-LA-BRIQUE.md`, décidé le 16) et se fait devant l'écran, par l'usine (`USINE-A-CONTENU.md`).

## 3. Le plan de travail, en tranches

Comme en seconde : une tranche = un lot cohérent, en branche, `npm test` vert, une photo de la région, relecture de Jérôme, fusion, mise en ligne par lui.

| Tranche | Contenu | Prérequis | Taille |
|---|---|---|---|
| **P0** | **fait** (§ 2 bis, branche `premiere-et-metiers`) : les deux parcours en préparation, `beer-lambert` sur `douzaine9`, contrôle à 0 | la relecture de Jérôme, la fusion | — |
| **P1 — la dérivation** | monde « pente » ; pente3 → pente6 (pente1 et pente2 se jouent depuis le 14/12) ; chute6 (même monde) ; cartes + fiches | P0 | 3 séances |
| **P2 — la trigonométrie** | monde « roue » ; roue2 → roue7 ; cartes + fiches | P0 | 3 séances |
| **P3 — l'algèbre et les probabilités** | escaliers6, escaliers9, boule5, balance9, tresor8, tresor9, des7, des10 (mondes existants) | P0 | 3 séances |
| **P4 — la chimie de première** | tableau11, douzaine7, douzaine8, douzaine10, rouille6, rouille7, carbone2 → carbone5, chou8, vite7 (monde matière, + balance pour le titrage) | P0 | 4 séances |
| **P5 — la physique de première** | chaud9, circuit11, aimant10, chute11, pousser4, tambour2-3-5-7, rayon11, rayon14 (ces six dernières sont de seconde ou terminale sur la carte, reprises par le programme de première) | P0 | 4 séances |
| | **Fait le 19/12** (PROCHAINE-TRANCHE.md du 19/12, journal `2026-12-19-charges-et-p5.md`) : chaud9 et circuit11 construites ; **`pousser4` laissée en terminale** (la 2e loi de Newton, décision 1 du § 4) ; le champ électrique (`aimant10`) part sur une **île neuve, « Les charges »** (L'Étincelle), où il devient `charges1`, construit ; `charges2` (la loi de Coulomb, ex-aCreer `aimant13`) et `charges3` (une charge dans un champ uniforme, ex-`aimant11`, terminale) attendent ; les ondes électromagnétiques passent d'`aimant12` à `aimant10`. Les sept autres étapes de P5 se jouaient déjà depuis la seconde. | | |
| **P6 — les talons** | les 32 étapes `aCreer` : dessinées dans le catalogue, déclarées dans `etapes.js`, puis construites ; les talons entrent dans `notions/*.js` au même moment (livraisons `audit-*`) | les audits en branche | 6 séances |
| **P7 — l'informatique** | audit NSI de première, puis les 29 étapes | un audit à faire ici | à chiffrer |

Ordre conseillé : P0, puis **P1 et P4 en parallèle** (la dérivation est le cœur de la première en maths ; la chimie de première est presque entièrement à construire et son monde existe). P2 ensuite, P3 et P5 au fil de l'eau, P6 quand les audits auront été fusionnés. **Jamais plus vite que la relecture** : à une tranche validée par semaine, la première maths-PC est jouable en deux mois.

## 4. Décisions à prendre (Jérôme)

1. ~~Les niveaux que le programme contredit.~~ **Décidé le 17/12 : oui, suivre le programme** — descendre `photon`, `effet-photoelectrique`, `niveaux-d-energie` (à sortir de la brume), `spectroscopie-infrarouge` et `rendement` en première ; laisser le reste en terminale (dont la 2e loi de Newton). Règle : le cycle est le niveau où la notion est jouable au plus tôt, pas celui du programme. À appliquer aux cycles PC quand on construit ces étapes ; ne bloque pas P1.

   *(Rédaction d'origine, pour mémoire.)* **Les niveaux que le programme contredit.** La carte place en terminale ce que le programme de première demande : `photon`, `effet-photoelectrique`, `niveaux-d-energie` (modèle particulaire, en première depuis 2019), `spectroscopie-infrarouge` (première), `rendement` de synthèse (première), `deuxieme-loi-newton` (le programme de première fait Δv ∝ ΣF sans la nommer : à laisser en terminale, je pense). Et l'inverse : `couple-acide-base` et `capacite-thermique` sont en première sur la carte et en terminale au programme ; `loi-de-hooke`, `pendule-horloge` sont en première parce que le Ressort a été écrit avant la carte. Je propose : **descendre photon, effet photoélectrique, niveaux d'énergie, spectroscopie IR, rendement en première ; laisser le reste**, et noter que le cycle d'une notion est le niveau où elle est *jouable au plus tôt*, pas celui du programme.
2. **`beer-lambert` sur `douzaine9`** (§ 2.3) plutôt que dessiner l'île des empreintes.
3. ~~Deux mondes nouveaux (pente, roue) ?~~ **Décidé le 17/12 : oui, deux mondes.** P1 construit « pente » ; « roue » viendra avec La grande roue. Et : **cartes de première au moule de la brique**, confirmé. — Rédaction d'origine : **Deux mondes nouveaux** (pente, roue) ou tout faire avec « fonctions » ? Je tiens pour les deux mondes : la loupe qui redresse une courbe est l'image de la dérivée, et aucun monde ne la donne.
4. **Les refs** : les deux parcours appliquent la décision du 15/12 (public lycée : Interstellar, Dr Stone, Steins;Gate, Le Problème à trois corps ; culture scientifique réelle : NASA, ESA, CERN, CNRS, James-Webb, LIGO, Ariane, RTE). Elles n'ont pas été recoupées avec le catalogue du 5/12 ni avec les univers déjà pris sur l'archipel : à faire par Claude Code en P0, qui a les deux listes. Les anecdotes marquées « à vérifier » le sont au sens de CADRAGE.md : rien n'entre dans une carte avant vérification.
5. **La première technologique et professionnelle** : ce brief couvre la spécialité générale. STI2D, STL, ST2S et les bacs pro ont leurs propres programmes de première ; les filières du 15/12 (`filieres.js`) disent déjà où chaque brique se retrouve, mais aucun parcours de première technologique n'est écrit. À décider après la générale.

## 5. Ce que Claude Code doit lire avant P0

`SECONDE.md` (la méthode), `src/parcours/parcours.js` (le contrôle), `seconde-physique-chimie.js` (la règle des refs et de l'histoire, en tête), `CARTES-POKEMON.md` et `CADRAGE.md` (ce qu'une carte doit porter), les livraisons `audit-maths-lycee` et `audit-physique-chimie-lycee` (les talons, au format exact), et la mise à jour du 15/12 de `CARTOGRAPHIE-BRIQUES-ET-ASSISTANT.md` (le moule de la carte est à refaire : **les cartes de première peuvent attendre le nouveau moule** si Jérôme préfère ne pas en écrire 60 dans l'ancien ; les ateliers et les fiches, eux, n'attendent pas).

## 6. Règles qui ne changent pas

Celles des briefs précédents : rien en ligne sans l'accord de Jérôme ; clés et identifiants : on ajoute, on ne renomme jamais ; commentaires en français ; dater avec `git log` ; jamais les comptes des enfants ; les talons restent invisibles aux enfants tant qu'ils ne sont pas validés ; `npm test` vert avant toute demande de relecture.
