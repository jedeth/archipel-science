# Le catalogue des notions de la V3 et de la V4 (26/12/2026)

Branche `catalogue-v3-v4`, ouverte depuis `main` `7346950` (la PR #119 fusionnée). Brief de claude.ai du 24/12,
mis à jour le 25/12 (`tranches-en-attente/TRANCHE-CATALOGUE-V3-V4.md`, retiré avec son patch par cette PR : ils ont
servi). Fait **sur le serveur**, à la demande de Jérôme, dans `/home/molina/archipel-suite`, à côté du clone servi.
Rien en ligne.

## 1. Ce qui est entré

- **419 talons** : 114 pour le lycée général (V3), 107 pour la physique appliquée des voies professionnelle et
  technologique (V3), 198 de la terminale à la licence (V4). Par discipline : 151 en maths, 179 en physique, 89 en
  chimie. La carte passe de 1 107 à **1 526 notions**, dont 691 talons (272 avant).
- **21 filières** (13 → 34), **29 ponts** (94 → 123), deux noms courts.
- Huit fichiers de `jeu-physique/src/`, dont trois essais. Aucun n'avait bougé depuis `6993e55` : le patch s'est
  appliqué tel quel. Aucune étape, carte ou parcours ; aucune notion déplacée ni renommée.

## 2. La vérification

| Commande | Résultat |
|---|---|
| `outils-valider.mjs` | 419 notions, 419 identiques à la carte, 0 défaut |
| `outils-documents.mjs`, puis `git status` | aucun document modifié |
| `npm test` à la racine | `commun` 66, appli 689, jeu 4 850 : tous verts, aucun sauté |
| `npm --prefix jeu-physique run build` | le jeu se construit ; copie hors ligne, 239 fichiers |
| `npm run notions` | 1 526 notions, aucun défaut, 33 inversions de niveau |

- Les 33 inversions sont **les mêmes** qu'avant le patch, ligne à ligne (`notions.mjs controle` sur les deux versions).
- Node 24.12.0, celui de `MISE-EN-SERVICE.md`. Les dépendances du dossier étaient déjà là et conformes aux deux
  `package-lock.json` : rien n'a été installé.
- Les bancs de `jeu-physique/essais/` n'ont pas été rejoués : le brief ne le demande pas.

## 3. Les deux écrans

Il y avait un navigateur sur le serveur (le Chromium de Playwright, déjà installé) : les captures sont faites, sur le
jeu assemblé, à 390 et 360 px de large. **Rien ne déborde**, ni la page, ni la boîte, ni les textes.

**Les silhouettes.** Avant et après le patch comparés par le calcul : onze rangées en gagnent une, une douzième en
change, exactement la liste du catalogue V3 § 7. Trois regardées : « Partie entière, densité de ℚ » et « Acides et
bases de Lewis » (les plus longues) tiennent sur deux lignes, comme « Simuler des échantillons » (celle qui change).

![Trois silhouettes de l'album](2026-12-26-catalogue-v3-v4/silhouettes.png)

**« On la retrouve en… »** À gauche, `conduction-convection-rayonnement` (13 filières, 390 px) : quatre lignes. À
droite, `rouille6`, « Le voleur d'électrons » (11 filières, 360 px) : trois lignes, sur un verso déjà plein.

![La ligne « On la retrouve en… »](2026-12-26-catalogue-v3-v4/on-la-retrouve-en.png)

## 4. Ce qui m'a surpris

1. **La brique aux 13 filières ne s'ouvre pas directement.** `chaud5` est une ancienne carte, et l'ancien moule n'a
   pas cette ligne. On ne la voit qu'en glissant par les tenons : depuis `vite7`, « Exothermique ou endothermique »,
   puis « Le mélange », puis le tenon du haut. La plus longue ligne qui s'ouvre depuis l'album est celle de `rouille6`.
2. **Je ne retrouve pas les « 68 briques ».** Je compte 83 notions existantes hors talons dont les filières changent ;
   46 cartes dont c'est la notion principale ; 19 d'entre elles au moule de la brique. Le chiffre est dans le
   catalogue V3 § 7 : laissé tel quel, pour claude.ai.
3. **La ligne tient, mais se lit mal** : « Bac pro, groupement 1, Bac pro, groupement 2… » répète le mot et mêle la
   virgule du nom à celle de la liste. Rien n'est changé, comme le brief le demande.
4. Vu en passant, d'avant cette tranche : quand on glisse d'une brique à l'autre, le titre de la boîte reste celui
   de la première (« Le carburant » au-dessus de « La cuillère brûlante »).
5. `V3-PLAN.md`, `V2-RESTE-A-FAIRE.md`, `AUDIT-DEPUIS-LA-PR-117.md` et le catalogue V3 § 10 citent encore le brief et le patch
   retirés. Seul `tranches-en-attente/LISEZ-MOI.md` est mis à jour.

## À reporter dans l'état

`ETAT-DE-LA-PLATEFORME.md` et `ARCHITECTURE.md` ne sont pas touchés : une autre branche peut s'ouvrir sur le PC. La
ligne à ajouter au tableau des branches de `ETAT-DE-LA-PLATEFORME.md` :

> | `catalogue-v3-v4` | ouverte le 26/12 sur le serveur depuis `7346950` (brief de claude.ai du 24/12) : 419 talons de la V3 et de la V4 (1 526 notions, dont 691 talons), 34 filières, 123 ponts ; aucune étape, aucune carte ; 66, 689 et 4 850 essais verts ; journal `2026-12-26-catalogue-v3-v4.md` |

Et, là où l'état les donne, les chiffres de la carte des notions : 1 107 → 1 526 notions, 272 → 691 talons,
94 → 123 ponts, 13 → 34 filières.

## Questions à Jérôme

1. **Les douze silhouettes** et **la ligne allongée** te vont-elles ? Ce sont les deux choses que les enfants verront ;
   le brief demande ton accord avant la fusion.
2. **Raccourcir la ligne** (« Bac pro (groupements 1 à 6), STI2D, CAP… ») dans une prochaine tranche ?
