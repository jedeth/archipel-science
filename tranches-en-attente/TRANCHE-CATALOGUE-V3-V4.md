# TRANCHE — Faire entrer le catalogue des notions de la V3 et de la V4

*Écrit par claude.ai le 24/12/2026, depuis `main` à `6993e55`. « Lis TRANCHE-CATALOGUE-V3-V4.md et fais-le ». Rien en ligne sans l'accord de Jérôme. Une branche, un journal, une PR. Mis à jour le 25/12 : les documents sont déjà dans le dépôt, le patch ne porte plus que le code.*

*Cette tranche ne remplace pas `PROCHAINE-TRANCHE.md` (les réglages du parent, la dernière de la V2). Les deux ne touchent pas aux mêmes fichiers : l'ordre est libre.*

## 1. Ce que c'est

Jérôme a demandé le 24/12 d'élargir la V3 à tout le lycée général (maths, physique, chimie) et à la physique appliquée des voies professionnelle et technologique, puis de préparer la V4, de la terminale à la licence. claude.ai a catalogué **419 notions**, toutes en talons :

| Lot | Talons |
|---|---|
| V3 — le lycée général complété (programmes de maths du BO du 2 avril 2026) | 114 |
| V3 — la physique appliquée, voies professionnelle et technologique | 107 |
| V4 — de la terminale à la licence | 198 |

Avec eux : 21 filières (13 → 34), 29 ponts (94 → 123), deux noms courts.

**Le travail est fait et vérifié** dans une copie du dépôt. Les documents et les sources sont déjà dans le dépôt (`V3-PLAN.md`, `audits/V3-CATALOGUE-DES-NOTIONS.md`, `audits/V4-OCEAN-DES-NOTIONS.md`, `audits/catalogue-v3-v4/`). Le code arrive en un fichier : `tranches-en-attente/catalogue-v3-v4.patch`. Ta part : l'appliquer, vérifier, regarder deux écrans, ouvrir la PR.

Si `audits/catalogue-v3-v4/` n'existe pas, arrête-toi et dis-le à Jérôme : il manque le ZIP des documents du 25/12.

## 2. Appliquer

```
git switch main
git pull
git log --oneline 6993e55..HEAD -- jeu-physique/src/notions jeu-physique/src/parcours/parcours.test.js
git switch -c catalogue-v3-v4
git apply --index tranches-en-attente/catalogue-v3-v4.patch
```

- Si la troisième commande liste des commits, ces fichiers ont bougé depuis `6993e55` : essaie `git apply --index --3way`, et règle les conflits en gardant les deux côtés.
- Si `git apply` bute sur les fins de ligne : `git apply --index --ignore-whitespace`.
- Une fois le patch appliqué, **retire-le du dépôt dans la même PR**, avec ce brief (`git rm`) : ils ont servi.

Le patch change 8 fichiers, tous dans `jeu-physique/src/` :

- `notions/talons.js` (+419 talons, 691 en tout), `notions/sortes.js`, `notions/filieres.js`, `notions/ponts.js`, `notions/noms-courts.js` ;
- trois essais mis à jour : `notions/filieres.test.js`, `notions/notions.test.js`, `parcours/parcours.test.js`.

## 3. Vérifier

| Commande | Attendu |
|---|---|
| `node audits/catalogue-v3-v4/outils-valider.mjs` | 419 notions, 419 identiques à la carte, 0 défaut |
| `node audits/catalogue-v3-v4/outils-documents.mjs` puis `git status` | aucun fichier modifié : les catalogues sont bien ceux des lots |
| `npm test` à la racine | 66, 679 et 4 847 verts |
| `npm --prefix jeu-physique run build` | le jeu se construit |

Les outils ont été écrits sous Linux. Ils passent par `fileURLToPath` et `pathToFileURL`, mais ils n'ont jamais tourné sous Windows : s'ils butent, corrige-les et dis-le au journal.

La carte doit dire : 1 526 notions, 0 défaut au contrôle, **33 inversions de niveau, pas une de plus**.

## 4. Regarder deux écrans

claude.ai n'a pas d'écran : ces deux points n'ont été vérifiés que par le calcul.

1. **Douze silhouettes dans l'album.** Onze rangées gagnent une silhouette grise en bout de rangée, une douzième en change. La liste est dans `audits/V3-CATALOGUE-DES-NOTIONS.md` § 7. Regarde-en trois, dont « Partie entière, densité de ℚ » et « Acides et bases de Lewis », les deux noms les plus longs.
2. **La ligne « On la retrouve en… »** s'allonge sur 68 briques. Ouvre celle de `conduction-convection-rayonnement` (13 filières) à la largeur d'un téléphone.

Fais une capture de chacun pour la PR. **Ne change pas l'affichage** : si la ligne déborde, dis-le, Jérôme décidera.

## 5. Ce que la tranche ne fait pas

- Aucune étape, aucune carte, aucun exercice, aucun parcours.
- Aucune notion existante déplacée ou renommée. Les déplacements de niveau que suggère le programme de 2026 sont listés dans le catalogue § 3 : ils attendent Jérôme.
- Rien dans `olympiade/`, rien en ligne.

## 6. Le journal et la PR

`journal/2026-12-24-catalogue-v3-v4.md` : ce qui est entré, les chiffres du § 3, les deux captures, et ce qui t'a surpris. Dans la PR, rappelle les deux choses qui se voient (§ 4) : Jérôme doit les accepter avant de fusionner.

## 7. Si quelque chose cloche

Un essai rouge, un défaut au contrôle, un talon dont le nom te paraît faux : ne corrige pas en silence. Une notion corrigée dans `talons.js` doit l'être aussi dans son lot, puis `outils-documents.mjs` relancé. Note-le au journal, pour que claude.ai le reprenne.
