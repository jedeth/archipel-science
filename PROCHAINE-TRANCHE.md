# PROCHAINE TRANCHE — Les derniers fils de la V2

*Écrit par claude.ai le 25/12/2026, 18 h, depuis `main` à `74bb4c2` (PR #118). « Lis PROCHAINE-TRANCHE.md et fais-le ». Rien en ligne sans l'accord de Jérôme. Une branche, un journal, une PR.*

*Vérifie d'abord que ce fichier est le bon : son titre est « Les derniers fils de la V2 » et il part de `74bb4c2`.*

## Où on en est

La PR #118 (les réglages du parent) est fusionnée. claude.ai l'a relue sur `74bb4c2` :

| Quoi | Résultat |
|---|---|
| `npm test` à la racine | 66, 689 et 4 849, tous verts |
| le défaut rejoué sur un vrai serveur, données jetables, par un scénario écrit à part | 27 sur 27 : les quatre réglages restent, dans les deux sens, par la copie et par `PUT` ; aucune réponse perdue |
| `reglages.py` | 19/19 |
| `retrait.py` | 37/37 |
| `npm run build` | le jeu se construit, 239 fichiers hors ligne |

Beau travail sur la garde : l'essai qui lit les routes du parent et refuse une clé hors de la liste.

Le site en ligne est encore à `2f595f4` : la correction n'y est pas. **Cette tranche est la dernière avant la mise en ligne qui clôt la V2.** Elle est petite, exprès.

## 1. La carte « Ma séance » des portes dit le programme de la classe

Ta question du 25/12. Réponse de claude.ai, à confirmer par Jérôme dans la PR : **on la corrige**, on ne retire pas les portes (elles restent en menu secondaire, décision J11 du 19/12).

- `src/portes/Portes.svelte`, ligne 39 : « Dix exercices de vecteurs, choisis pour toi… » est écrit en dur.
- La carte dit désormais ce qu'« Aujourd'hui » dit pour la même classe : « Les puissances » en 4e, « Les vecteurs » en 2de, « La course aux maths » en CE2. Une seule source pour les deux écrans, pas une copie de la phrase.
- Sans classe connue (un parent qui joue pour lui) : une phrase qui ne nomme aucun chapitre.
- `reglages.py` ou `retrait.py` le vérifie pour trois classes.

## 2. Aucun message pendant que l'élève tape

Ta question du 23/12 (`journal/2026-12-23-case-vide.md`) : dans une réponse à plusieurs cases, le message s'affiche dès que la première case est remplie, avant que l'élève ait atteint la seconde.

- **Regarde d'abord si c'est encore vrai** sur `main`. Si une tranche l'a déjà réglé, dis-le au journal et passe.
- Sinon, la règle : **le jeu ne juge qu'une réponse rendue.** Aucun message tant que l'élève n'a pas validé. Une case vide n'est toujours pas une faute.
- Un banc joue le cas : deux cases, la première remplie, rien ne s'affiche ; validée, le message vient.

## 3. Les documents du 25/12

Jérôme a dézippé à la racine `docs-depuis-la-pr-117.zip`. Seul `PROCHAINE-TRANCHE.md` en est entré dans le dépôt, avec la PR #118.

- Fais `git status`. Si ces fichiers sont là, non suivis, **ajoute-les tels quels dans cette PR** : `AUDIT-DEPUIS-LA-PR-117.md`, `V3-PLAN.md`, `V3-ARCHITECTURE.md`, `V3-VISION.md`, `CARTES-DE-NOTION-SECONDE-2026.md`, `TRANCHE-FIGURES-3D.md`, `CATALOGUE-IMAGES.md`, `audits/V3-CATALOGUE-DES-NOTIONS.md`, `audits/V4-OCEAN-DES-NOTIONS.md`, `audits/catalogue-v3-v4/`, `tranches-en-attente/`.
- `V2-RESTE-A-FAIRE.md` : prends la version du 25/12 à 18 h, que Jérôme a posée avec ce brief.
- S'ils n'y sont pas, dis-le à Jérôme et continue : ce n'est pas bloquant.
- **Ne lance aucune des tranches de `tranches-en-attente/`** : elles sont de la V3.

## 4. La recette de la V2

Avant de clore, on rejoue tout.

- Lance **tous les bancs** de `jeu-physique/essais/` (61 scripts), sur le jeu construit.
- Au journal, un tableau : le banc, son bilan, et pour un échec la cause en une ligne.
- Un banc qui échoue parce qu'il décrit un écran retiré depuis (l'ancienne appli, le dragon) : mets-le à jour ou retire-le, et dis lequel.
- Un banc qui échoue pour une vraie régression : corrige si c'est petit, sinon arrête-toi et dis-le. **Rien ne se corrige en silence.**

## 5. Les notes

- `ETAT-DE-LA-PLATEFORME.md` : la branche, et l'état « V2 prête à être close ».
- `V2-PLAN-DE-REFONTE.md` § 4 : l'état de chaque chantier, d'après `V2-RESTE-A-FAIRE.md`.
- `ARCHITECTURE.md` si un rôle de fichier change.

## Ce que la tranche ne fait pas

- Rien de la V3 : ni le catalogue, ni les cartes de notion, ni le kit des îles.
- Rien sur la page du parent. Les souvenirs de l'ancienne appli y restent (records, dragon, chute libre) ; un devoir fait en retard reste « fait » ; l'arcade n'y a pas de ligne.
- Le record de l'ancienne appli n'est pas repris dans la salle d'arcade.
- Rien en ligne.

## La vérification

- `npm test` vert à la racine ; `npm --prefix jeu-physique run build`.
- La carte des portes, lue pour trois classes et sans classe.
- Le tableau de la recette, complet.
- Les captures de la carte des portes, à la largeur d'un téléphone.

## Le journal et la PR

`journal/2026-12-25-derniers-fils-de-la-v2.md`. Dans la PR, en tête : ce que Jérôme doit regarder (la carte des portes), et le bilan de la recette en une ligne.

## Ensuite, pour mémoire

1. Jérôme met en ligne (`MISE-EN-SERVICE.md` : le jeu d'abord, puis le conteneur) et vérifie `/api/etat`.
2. Chaque garçon fait son essai (`V2-RESTE-A-FAIRE.md`, « L'essai de clôture »).
3. Une dernière petite tranche, « La clôture » : ce que l'essai aura trouvé, `HISTOIRE.md` jusqu'à ce jour, et l'étiquette `v2.0` sur le commit en ligne.
