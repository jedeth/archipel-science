# L'audit du 25 décembre : ce qui est en place depuis la PR #117, et ce qui a été pensé depuis

*Écrit par claude.ai le 25/12/2026, à la demande de Jérôme : « depuis la PR 117, peux-tu auditer ce qui est en place et ce que tu as cogité depuis, et me préparer un ZIP de tous les documents pour que je le mette sur le dépôt ». Tout ce qui est marqué « vérifié » l'a été ce jour-là, sur une copie neuve de `main`.*

## 1. En bref

- **Rien n'a bougé dans le dépôt depuis la PR #117** : `main` est à `6993e55`, fusionné le 23/12 au soir.
- **Le site en ligne tourne sur ce code** : le serveur répond et annonce `2f595f4`, le commit d'avant les notes de la PR #117.
- **Tout ce qui a été pensé depuis est resté dans le projet claude.ai** : un plan, une architecture, deux catalogues, 26 cartes, trois tranches prêtes. Ce ZIP le fait entrer dans le dépôt.
- **Trois tranches attendent Claude Code**, dans cet ordre : les réglages du parent, le catalogue des notions, les cartes de notion.

## 2. Ce qui est en place

| Quoi | État | Vérifié le 25/12 |
|---|---|---|
| `main` | `6993e55`, PR #117 (`notes-en-attente`) | aucun commit depuis |
| Ce que la PR #117 a changé | trois fichiers de notes : le journal de la mise en ligne, son sommaire, `ETAT-DE-LA-PLATEFORME.md` | aucun code |
| Les essais sur `main` | 66 (commun), 679 (appli), 4 847 (jeu) | tous verts |
| Le site en ligne | `https://algebre.etabl-ia.fr/api/etat` répond : en ligne, version du 23/12, commit `2f595f4` | oui |
| Le défaut connu en ligne | une vieille copie de l'ancienne page efface les réglages du parent (lecture à voix haute, chapitre du moment) | reproduit le 23/12 ; non corrigé |

L'état chantier par chantier de la V2 est dans `V2-RESTE-A-FAIRE.md`. Il reste une petite PR, sa mise en ligne, et un essai par chaque garçon.

## 3. Ce qui a été pensé depuis la PR #117

| Document | Ce que c'est | Né d'une demande du |
|---|---|---|
| `PROCHAINE-TRANCHE.md` | la dernière tranche de la V2 : les réglages du parent ne s'effacent plus | 23/12, 23 h 45 |
| `V3-PLAN.md` | le plan de travail de la V3 : ce qui était prévu, plus le lycée général et la physique appliquée | 24/12, 1 h |
| `audits/V3-CATALOGUE-DES-NOTIONS.md` | 114 notions pour le lycée général (programmes de maths de 2026), 107 pour la physique appliquée des voies pro et techno | 24/12, 1 h |
| `audits/V4-OCEAN-DES-NOTIONS.md` | 198 notions de la terminale à la licence, les îles proposées, la perspective de la V5 | 24/12, 1 h |
| `audits/catalogue-v3-v4/` | les trois lots, les ponts, les filières, et les outils qui les contrôlent et fabriquent les deux catalogues | 24/12 |
| `V3-ARCHITECTURE.md` | six étages qui séparent les notions, le contenu, les activités, les vues, les matériaux et le jeu ; le choix de la vue selon l'appareil ; three.js ou Godot | 24/12, 14 h 48 |
| `CARTES-DE-NOTION-SECONDE-2026.md` | les 26 cartes de seconde à relire | 24/12, 16 h 30 |
| `V2-RESTE-A-FAIRE.md` | l'état de la V2, tenu à jour | 23/12, mis à jour le 25/12 |

## 4. Ce que Jérôme a décidé depuis la PR #117

| Quand | Décision |
|---|---|
| 24/12, 1 h | La V3 garde tout ce qui était prévu, et s'étend à tout le lycée général (maths, physique, chimie, toutes options) et à la physique appliquée des voies professionnelle et technologique. |
| 24/12, 1 h | D'abord le catalogue des notions ; les parcours et les cartes se construisent ensuite à partir de lui. |
| 24/12, 1 h | La V4 va de la terminale à la licence ; la V5 visera la maîtrise. |
| 24/12, 14 h 48 | La visualisation doit être découplée des notions ; l'appareil choisit son affichage ; l'île 3D se généralise ; une ludification plus poussée viendra après la 3D. |
| 24/12, 16 h 31 | Une notion peut avoir sa carte de résumé avant d'avoir son étape jouable. |
| 24/12, 16 h 34 | Une carte lue entre dans l'album en gris, « lue, pas encore jouée ». |
| 24/12, 16 h 34 | Une carte grise n'entre pas en révision avant d'être jouée. On commence par les 26 cartes de seconde. |

## 5. Les tranches en attente, dans l'ordre

| Ordre | Tranche | Où | Vérifié le 25/12 |
|---|---|---|---|
| 1 | **Les réglages du parent** (la dernière de la V2) | `PROCHAINE-TRANCHE.md` | le brief seul ; rien n'est construit |
| 2 | **Le catalogue des notions** : 419 talons, 21 filières, 29 ponts | `tranches-en-attente/TRANCHE-CATALOGUE-V3-V4.md` et son patch | sur `main` neuf : le patch s'applique, 419 notions identiques à leurs lots, 0 défaut, les trois suites vertes |
| 3 | **Les cartes de notion** | `tranches-en-attente/TRANCHE-CARTES-DE-NOTION.md` et son fichier de 26 cartes | les 26 clés existent une fois le catalogue entré ; les 26 formules s'affichent |
| à part | **Le kit des îles en 3D** du 22/12 | `tranches-en-attente/iles-3d-kit-v3.zip` | posé sur le `main` d'aujourd'hui : 83 essais Blender passent, contre 63 sans lui |

La tranche 3 a besoin de la 2. La 1 est indépendante des deux autres.

## 6. Ce que l'audit a trouvé

1. **`PROCHAINE-TRANCHE.md` du dépôt est une tranche déjà faite** (les corrections et le retrait, PR #115 et #116). Celle des réglages du parent n'avait jamais été copiée. Le ZIP la remplace : c'est le seul fichier existant qu'il écrase.
2. **Quinze documents du projet n'étaient pas dans le dépôt.** Le ZIP en apporte onze. Quatre n'y sont pas : `ILES-3D-KIT.md`, `ATELIER-DES-PROMENADES.md`, `CHANTIER-NAVAL-INFORMATIQUE.md`, `CHANTIER-NAVAL-SUITE.md`. Ils datent d'avant la PR #117 et je n'en ai pas de copie exacte dans mon espace de travail. Ils sont dans le projet claude.ai.
3. **`HISTOIRE.md` du dépôt date du 16/12.** Le projet en a une version du 22/12, qui s'arrête elle-même au 22/12. Je ne l'ai pas mise dans le ZIP : elle est à récrire jusqu'à aujourd'hui.
4. **Le kit des îles en 3D n'est pas sur `main`.** Il avait été livré en fichier le 22/12. Il est joint à part : il remplace deux fichiers de l'explorateur, c'est donc du code, pas un document.
5. **Pour vingt et un documents présents des deux côtés, le dépôt est aussi récent que le projet, ou plus récent** (`ARCHITECTURE.md`, `ENTRAINEMENT-4E-MATHS.md`, `MER-INTERIEURE-PRO-TECHNO.md`, `PREMIERE.md`, `V2-PLAN-DE-REFONTE.md`…) : Claude Code les tient à jour. Ils ne sont pas dans le ZIP, pour ne rien écraser. **Pour ceux-là, c'est le dépôt qui fait foi.** J'ai comparé les dates, pas les textes. Un cas reste douteux : `MOULE-DE-LA-BRIQUE.md`, modifié dans le projet deux heures après sa dernière version du dépôt, le 16/12.
6. **Une erreur dans `V3-VISION.md`** (§ 3) : il dit que les molécules en 3D sont faites avec three.js. Elles sont en SVG. Three.js sert à la paillasse de la ligne de l'eau et à la lampe. Le document est joint tel qu'il est dans le projet ; `V3-ARCHITECTURE.md` § 2 donne le bon relevé.
7. **Le patch du 24/12 est remplacé.** Il posait 22 fichiers, documents compris. Celui du ZIP ne porte que le code (8 fichiers) ; les documents entrent par le ZIP. Le fichier `catalogue-v3-v4.patch` envoyé le 24/12 est à jeter.
8. **`V3-PLAN.md` ne connaissait ni l'architecture ni les cartes de notion**, décidées douze heures après lui. Il est mis à jour.
9. **Les programmes** : celui de maths de seconde a changé à la rentrée 2026. Les parcours du dépôt suivent encore celui de 2019. C'est le premier chantier de la V3 (`V3-PLAN.md`, V3-1).

## 7. Ce qui attend une réponse de Jérôme

**L'architecture** (`V3-ARCHITECTURE.md` § 10) :
1. Les six étages : ce découpage convient-il ?
2. Three.js d'abord, Godot en essai borné sur un seul établi ?
3. Sur téléphone, l'île survolée plutôt que marchée ?
4. L'établi pilote : le ressort, ou un atelier déjà bien formé comme l'aimant ?
5. La ludification : lesquelles des cinq pistes, et les trois règles (pas de score, pas de verrou, pas de chrono visible) tiennent-elles toutes ?

**Le plan** (`V3-PLAN.md` § 6) :
6. L'ordre des chantiers, la seconde de 2026 en premier ?
7. Les quatre archipels neufs de l'océan appliqué, et leurs noms.
8. La relecture de la physique des métiers, écrite de ma connaissance et non des référentiels.
9. Les douze silhouettes de l'album et la ligne des filières qui s'allonge sur 68 briques.
10. Les déplacements de niveau que demande le programme de 2026.

**La V4** (`audits/V4-OCEAN-DES-NOTIONS.md` § 10) :
11. Une ou deux maquettes de licence pour recouper la troisième année.
12. La maîtrise : bac + 4 ou bac + 5 ?
13. Faut-il faire travailler les démonstrations, ou seulement les calculs et les modèles ?

**Les cartes** :
14. La relecture des 26 cartes de seconde : un oui par carte, ou ce qu'il faut changer.

**Plus anciennes** :
15. Les chapitres en cours de Côme et de Saul.
16. Les souvenirs de l'ancienne appli sur la page du parent (records, dragon, chute libre).

## 8. Ce que je n'ai pas pu vérifier

- **Aucun écran.** Les silhouettes de l'album, la ligne des filières, la paillasse en 3D sur un téléphone : tout cela n'est vérifié que par le calcul.
- **Le serveur**, au-delà de ce qu'il annonce : je n'ai lu que `/api/etat`.
- **Les outils du catalogue sous Windows** : écrits et essayés sous Linux.
- **Les sources de trois repères d'histoire** des cartes de seconde, et de tous ceux des catalogues : ils viennent de ma mémoire et sont marqués comme tels.
- **La troisième année de licence** : il n'existe pas de programme national.

## 9. Le ZIP

À dézipper à la racine du clone. Il contient 28 fichiers : 27 nouveaux, et un seul qui en remplace un, `PROCHAINE-TRANCHE.md`. Il ne touche à aucun fichier du jeu ni de l'appli.

| Dossier | Contenu |
|---|---|
| la racine | cet audit, `V3-PLAN.md`, `V3-ARCHITECTURE.md`, `V3-VISION.md`, `V2-RESTE-A-FAIRE.md`, `PROCHAINE-TRANCHE.md`, `CARTES-DE-NOTION-SECONDE-2026.md`, `TRANCHE-FIGURES-3D.md`, `CATALOGUE-IMAGES.md` |
| `audits/` | les deux catalogues, et `catalogue-v3-v4/` avec leurs sources et leurs outils |
| `tranches-en-attente/` | les deux tranches prêtes avec leurs fichiers, le kit des îles, et un `LISEZ-MOI.md` qui donne l'ordre |

`V3-VISION.md`, `TRANCHE-FIGURES-3D.md` et `CATALOGUE-IMAGES.md` sont plus anciens que la PR #117 : ils manquaient au dépôt et les nouveaux documents les citent. `V3-VISION.md` a été recopié depuis le projet ; les deux autres sont les fichiers d'origine.
