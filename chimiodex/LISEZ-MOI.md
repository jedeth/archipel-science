# Les données du Chimiodex

La **source unique** des cartes de chimie C, H, O, N : les mêmes fichiers servent aux planches à imprimer et à la zone du jeu (`ZONE-CHIMIODEX.md`, section 6). Le 25 novembre 2026 : 49 cartes.

| Fichier | Cartes | Contenu |
|---|---|---|
| `donnees/lignees.yaml` | 16 | les lignées de H, O, C, N : Base, Niveau 1 (Lewis), Niveau 2 (géométrie), Légendaire ; recto et verso |
| `donnees/molecules.yaml` | 9 | les molécules de départ : H₂, O₂, N₂, H₂O, NH₃, CH₄, CO₂, CH₃OH, C₂H₆ ; une face |
| `donnees/molecules-evolution.yaml` | 9 | les lignées de l'eau, du méthane et du CO₂, trois niveaux chacune |
| `donnees/systeme.yaml` | 15 | neuf réactions, trois catalyseurs, trois énergies ; recto et verso |
| `illustrations/` | 49 | un SVG par carte, tiré tel quel de l'archive |

## Le format

C'est celui du générateur de planches (`generateur-chimiodex` sur le serveur, hors dépôt) : `jeu` en tête, puis une liste `cartes` avec `pastilles`, `coin`, `nom`, `sous_titre`, `illustration`, `stats`, `capacites`, `verso`. Le générateur imprime ces fichiers tels quels, en 70 × 98 mm.

Chaque carte porte en plus un bloc **`chimie`**, que le générateur ignore et que le jeu lira :

- élément : `symbole`, `numero`, `gants` ;
- molécule : `formule`, `atomes`, `points` (= `doublets` liants), `recette`, `condition`, et `geometrie` + `liaisons` pour la 3D (positions en ångströms, écrites à la main, approchées) ;
- réaction : `equation`, `reactifs`, `produits`, `energie`, `duree`, `condition` ;
- catalyseur : `symbole`, `masse`, `rend_possible` ; énergie : `se_gagne`, `se_depense`, `sert_a`, `cout`.

## Les deux programmes

```
python3 extraire.py /chemin/vers/8-Canevas-artifact donnees illustrations   # refait tout depuis l'archive
python3 verifier.py donnees                                                 # contrôle les données
```

`extraire.py` lit les 80 fichiers HTML de l'archive et reconnaît chaque bloc à son style. Il n'a besoin que de Python et de PyYAML. Les choix faits à la main sont dans `CHOIX_DE_JEROME`, en bas du programme, pour survivre à une nouvelle extraction : aujourd'hui, le carbone de base s'appelle **Don Carbonio** (Côme, 25 novembre 2026), et non Carbonara comme dans l'archive.

`verifier.py` vérifie ce qu'un relecteur vérifierait : identifiants uniques, illustrations présentes, règle de Lavoisier sur chaque réaction, conservation des points, recette qui donne la formule, points égaux aux doublets liants, géométrie 3D où chaque atome engage tous ses gants, catalyseur qui rend possible une réaction existante.

## Ce qui reste

- Les versos des molécules n'existent pas dans l'archive (cartes à une face) : à écrire quand la boîte à cartes en aura besoin.
- Les cartes 630 × 880 de l'archive (molécules) s'impriment pour l'instant avec le gabarit « lycée » du générateur : la recette et la pastille des points ne s'y voient pas. Un gabarit `molecule` est à ajouter au générateur.
- La carte du glucose n'existe pas : l'atelier des formules donne sa formule dans une phrase, en attendant la décision (`ZONE-CHIMIODEX.md`, section 9, point 4).

## Le jeu lit ces fichiers

Depuis le 26 novembre 2026, le jeu lit ces quatre fichiers **tels quels**, au moment de l'assemblage (`lireLeYaml` dans `jeu-physique/vite.config.js`, fiche « yaml » d'`OUTILS.md`). Rien n'est recopié : corriger une carte ici la corrige dans le jeu au prochain `npm run build`.

- `jeu-physique/src/lib/chimiodex.js` range les cartes (éléments, molécules, réactions) et porte les règles : compter les gants, juger un assemblage, juger un bilan.
- `jeu-physique/src/lib/chimiodex-cartes.js` prépare l'affichage des 49 cartes, recto et verso, pour le composant `CarteChimiodex.svelte` : pastilles, titres, chiffres, capacités, fiche de révision. Son test vérifie que chaque carte a de quoi remplir ses deux faces.
- `jeu-physique/src/lib/chimiodex-illustrations.js` va chercher le dessin d'une carte dans `illustrations/`, par le nom écrit dans le champ `illustration`. Son test vérifie que les 49 dessins existent et qu'aucun ne contient de programme.
- `jeu-physique/src/lib/chimiodex.test.js` contrôle ces données du côté du jeu : chaque molécule tient debout (formule, atomes, recette et points disent la même chose), chaque réaction respecte Lavoisier, et le sentier de l'île passe une fois par chaque molécule et chaque réaction.

Un fichier YAML mal écrit arrête donc l'assemblage, et une carte incohérente fait échouer les tests : c'est voulu.
