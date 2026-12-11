# Tranche « carte des notions » — registre d'exécution

> Exécutée le 11/12/2026 par Claude Code, d'après la conception
> `olympiade/docs/superpowers/specs/2026-12-11-carte-des-notions-design.md` et le plan
> `olympiade/docs/superpowers/plans/2026-12-11-carte-des-notions-plan.md`. Branche
> `carte-des-notions`, dossier de travail `/home/molina/archipel-carte`, partie de `main` à `a86142a`.
> Source des données : la livraison préparée par Jérôme avec claude.ai le 10/12, rangée hors git dans
> `/opt/algebre/docs/reflexion/livraison-claude-code/livraison/`. **Rien n'est en ligne, et rien ne
> change pour les enfants.**

## Les décisions de Jérôme (11/12), dans l'ordre où il les a prises

1. L'arcade aura sa propre porte (« Ma séance » reste à partir de la 2nde).
2. Les changements de niveau des audits : oui. Puis, après explication : 27, sans `niveaux-d-energie`.
3. Un domaine « mesure » pour les incertitudes.
4. Les talons et les parcours : « toute notion de seconde est jouée, sauf les talons, listés à part ».
5. Les inversions de niveau : ne pas changer la carte, les lister comme avertissements, les corriger en
   phase 3 avec lui.
6. Les sortes : les quatre propositions de claude.ai.
7. La forme (quatre questions, toutes « Recommandé ») : talons dans un fichier à part ; sortes dans une
   table à part ; l'essai connaît la liste exacte des inversions ; briefs à la racine, audits dans
   `audits/`.

## Les chiffres

| | Au départ (`main`) | Après le code | Après la relecture |
|---|---|---|---|
| Essais de `commun/` | 42 | 42 | 42 |
| Essais de l'appli | 727 | 727 | 727 |
| Essais du jeu | 3 410 | 3 432 (7 pour les sortes, 4 pour les talons, 3 pour les trous, 2 pour l'invisibilité, 6 pour les niveaux et les inversions) | 3 434 (la brume, un talon pris comme préalable ; et dans deux essais existants, aucun gabarit ne vise un talon) |
| Notions de la carte | 790 | 947, dont 157 talons | 947 |
| Inversions de niveau | 34 (non vues) | 33, listées par `avertir()` | 33 |
| Fichiers neufs | — | `sortes.js` 373 lignes, `talons.js` 416, `sortes.test.js` 79 | 374, 417, 82 |
| Fichiers changés | `notions.js` 189, `parcours.js` 98, `notions.mjs` 83 | 253, 117, 124 | inchangés |

## Ce qui a été fait

| Commit | Contenu |
|---|---|
| `49a0f8b` | Documents d'état : E3 en ligne depuis le 11/12 (PR #55) |
| `611cfb9` | Conception et plan |
| `5dad99b` | Tâche 1, les sortes : `sortes.js` (la table livrée, décisions en tête, « // ? » devenus « expérience »), `sortes.test.js` (livré, complété), `sorte` posée sur chaque notion, trois règles de contrôle |
| `8625cb2` | Tâche 2, les talons : `talons.js` (fabriqué à partir des trois fichiers d'audit, commentaires gardés), domaine `mesure`, sortes des talons, `talon` sur chaque notion, deux règles de contrôle, `trousDuParcours`, l'essai d'invisibilité dans la recherche |
| `46bca21` | Tâche 3, les 27 niveaux et `avertir()` avec la liste exacte des 33 inversions |
| `aaaa051` | Tâche 4, l'outil `npm run notions` |
| `88c2fb6` | Tâche 5, `NOTIONS.md`, les deux briefs à la racine, les trois rapports dans `audits/` |
| `ba1e1f2` | Les correctifs de la relecture (onze mineurs) |
| (ce commit) | Ce registre ; l'état de la plateforme, le recadrage et la reprise de l'appli |

## Écarts au plan et à la conception

1. **Les inversions sont rangées dans l'ordre de la carte**, pas triées comme le disait le plan : le
   différentiel d'une correction future se lit mieux.
2. **Un essai s'est trompé avant le code** (tâche 3) : il supposait la fonction exponentielle en
   terminale ; elle est en première. Remplacée par les primitives (terminale).
3. **Les déplacements vérifiés une deuxième fois dans le texte des audits** : `strategie-de-synthese`
   est « gardée » par l'audit du lycée (pas en terminale) et descendue en U1 par celui de la prépa. Les
   deux sont compatibles ; le déplacement fait est celui de la prépa.
4. **L'alerte de la livraison sur le fichier de verrou est périmée** : `npm ci` passe dans `olympiade/`
   et dans `jeu-physique/` (fait pour ce dossier de travail).
5. Les documents d'état (`ETAT`, `CHANTIERS`, `REPRISE`) et ce registre sont écrits après la relecture,
   pour dire ce qui a été relu (le relecteur l'a signalé comme manquant, à juste titre au moment où il lisait).
6. Pas de banc dans le navigateur : aucun écran ne change. Ce que la recherche montre est tenu par
   ses essais (l'index, et chaque nom de talon tapé).

## Les mutants

| Fichier | Mutants | Tués |
|---|---|---|
| `notions.js`, `sortes.js` (les sortes) | 6 : chacune des trois règles retirée, `sorte` non posée, une clé rangée deux fois, une cinquième sorte permise | 6 |
| `notions.js`, `parcours.js`, `recherche.js`, `talons.js` (les talons) | 8 : sans dispense, sans la règle du talon touché, `talon` toujours faux, la promesse sans exception, les trous sans la classe, sans la discipline, la recherche qui montre les talons, un talon de la mesure resté en « signal » | 8 |
| `notions.js`, `physique.js` (niveaux et inversions) | 5 : `>=`, `<`, un niveau oublié, les talons ignorés par `avertir()`, `niveaux-d-energie` déplacé quand même | 5 (le niveau oublié relancé avec la vraie ligne : le mutant visait d'abord un nom inexact). Le message du commit `46bca21` dit « six » : c'est cinq |
| Après la relecture (les trois essais ajoutés) | 3 : un gabarit qui vise un talon, la règle du talon touché étendue à la brume, `avertir()` qui ignore un talon pris comme préalable | 3, chacun d'abord survivant dans la copie du relecteur |

En tout, 22 mutants faits à la main, 22 tués.

## L'outil, commande par commande (sorties relues)

| Commande | Ce qu'elle dit |
|---|---|
| `npm run notions` | 947 notions, dont 157 talons ; deux tableaux par discipline et cycle (tout, puis les talons : 2de 6 + 2 + 2, C4 2 en chimie) ; 553 sur la carte, 236 dans la brume, 1 sans rien (`entiers`, le socle) ; aucun défaut ; 33 avertissements |
| `npm run notions -- controle` | « Aucun défaut. », puis les 33 inversions ; code de sortie 0 |
| `npm run notions -- talons` | 157 talons par cycle (C4 2, 2de 10, …, U2 29) ; les trous des deux parcours : 6 et 4 |
| `npm run notions -- notion incertitude-type` | sa ligne avec `mesure`, `objet`, `[talon]`, « C'est un talon… », ses « avant » de proche en proche, aucune étape |
| `npm run notions -- cherche incertitude` | les quatre talons des incertitudes, domaine `mesure` |

Deux talons de chimie sont du **cycle 4** (`corps-pur-melange`, `tests-chimiques`) : ce sont des trous
du collège, donc de Saul, pas seulement du lycée.

## La relecture

Un relecteur neuf (Opus), sans mes conclusions : le diff `a86142a..HEAD`, la conception, le plan, la
livraison. Il a écrit ses propres scripts et mutants (14, dont 12 tués) dans une copie.
**Aucun constat Important.** Ce qu'il a vérifié juste : les 157 talons identiques à la livraison,
dans le même ordre, commentaires compris, sauf `signal` → `mesure` pour les six de la mesure ; les
947 sortes (les 790 d'origine et celles des talons, chacune sous la bonne section, la sorte écrite
sous chaque talon égale à celle de la table) ; les 27 niveaux conformes aux tableaux des audits ;
aucune autre ligne des données changée ; les inversions (33, aucune avec un talon) ; les règles du
contrôle, `avertir()`, `notionsNonCouvertes`, `trousDuParcours` ; les essais qui abîment un objet le
remettent dans un `finally` ; l'invisibilité (seuls `recherche.js` et `liens-de-l-ocean.js` lisent la
carte pour l'enfant, et les deux passent par les étapes de la carte ; aucun écran ne lit `sorte` ni
`talon`) ; ce qui change de visible (les cinq fiches de recherche annoncées) ; l'outil ; les chiffres
des nouveaux textes ; les en-têtes Reçoit / Renvoie.

Ses douze mineurs, et ce qui en a été fait :

| # | Constat | Suite |
|---|---|---|
| 1 | Un gabarit de l'Olympiade ou de « Ma séance » pouvait viser un talon sans qu'un essai le voie (`determinant-deux-vecteurs` est justement un trou de seconde sur les vecteurs) | **corrigé** : l'essai des gabarits (vecteurs et fonctions) l'exige ; le mutant du relecteur, vu tué |
| 2 | Mutant survivant : la règle du talon touché étendue à la brume | **corrigé** : un essai, une étape factice dans la brume ; mutant tué |
| 3 | Mutant survivant : `avertir()` qui ignore un talon pris comme préalable | **corrigé** : un essai, la température qui suppose un talon de première ; mutant tué |
| 4 | « Seul le cycle change » des 27 déplacements : tenu par aucun essai | **consigné** (vérifié par script par le relecteur et par moi ; le différentiel de `46bca21` montre 27 lignes, un champ chacune) |
| 5 | L'exemple de talon promis dans `sortes.test.js` manquait | **corrigé** |
| 6 | `instrument ?` resté dans `talons.js` (`age-de-la-terre`) ; deux expériences historiques sans la marque | **corrigé** |
| 7 | Deux commentaires disaient plus que le code (`talons.js`, `recherche.test.js`) | **corrigé** |
| 8 | L'en-tête de `vocabulaire.js` ignorait `talons.js` | **corrigé** (et `sortes.js`) |
| 9 | En-têtes des audits : `strategie-de-synthese`, et les fichiers `talons-*.js` non copiés | **corrigé** |
| 10 | « (P, C, L, S) » dans le brief, alors qu'il dit « remplacés partout » | **corrigé** : « (P, C, L, U) » |
| 11 | Chiffres périmés dans `NOTIONS.md` (759 notions, 374 et 430 étapes) et dans l'état (790) | **corrigé** : 947 dont 157 talons, 540 et 297 étapes |
| 12 | Registre et documents d'état absents de la branche ; le plan dit la liste « triée » | **fait** dans ce commit ; l'ordre est un écart consigné (écart 1) |

Après les correctifs : 42, 727 et 3 434 essais, tous verts.

## Points mineurs consignés

1. Aucun essai ne garantit que les 27 déplacements n'ont changé que le cycle (constat 4).
2. L'en-tête de `NOTIONS.md` (4 décembre) dit encore que « rien dans le jeu ne la lit » : c'est faux
   depuis le 7 décembre (les lanternes, la recherche). Antérieur à la tranche, non corrigé.
3. `classeDeLEtape` change pour `escaliers7` et `carbone7`, `carbone9`, `carbone10` (de Tle à 1re) :
   aucun écran ne s'en sert aujourd'hui.
4. Le pont proposé par l'audit des maths de `tangente` vers `methode-newton` attend la phase 3.
5. L'audit de l'informatique n'est pas fait (le brief le dit).
