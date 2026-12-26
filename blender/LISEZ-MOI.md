# Les figures en 3D, fabriquées avec Blender

Quinze scripts Python. Chacun fabrique une figure en trois dimensions pour une carte du jeu :
une image fixe, ou une petite boucle animée. Blender fait le dessin, le script lui dit quoi dessiner.

> **À savoir avant de commencer.** Ces scripts ont été écrits sur le serveur, qui n'a pas
> Blender. Le 03/12/2026, les trente images fixes sont sorties sans erreur sous Blender 5.1.1
> et Windows, avec la lumière par défaut. Ce qui n'a pas encore été vu : les boucles animées
> et leur durée de rendu. Sur une autre machine, commencer quand même par `00_essai.py`.

> **Depuis le 26/12/2026 : l'usine des figures** (`TRANCHE-FIGURES-3D.md`). Les figures
> neuves (16 et suivantes) et les figures du kit refaites au format du jeu passent par une
> file, `figures.json`, que `fabriquer.py` fait tourner seule. Voir le § 8, à la fin.

## 1. Ce qu'il faut

- **Blender**, version 4.2 ou plus récente (https://www.blender.org/download/). Les scripts
  sont écrits pour marcher de la 3.6 à la 5.
- Rien d'autre : Blender apporte son propre Python.

## 2. Premier essai

Ouvrir PowerShell dans ce dossier (`blender/`), puis donner un nom court à Blender. Le chemin
dépend de la version installée, par exemple `Blender 5.1` à la place de `Blender 4.2` :

```powershell
Set-Alias blender "C:\Program Files\Blender Foundation\Blender 4.2\blender.exe"
blender --version
blender --background --python 00_essai.py
```

L'image arrive dans `rendus/00_essai.png`. On doit y voir, sur un fond crème sans ligne
d'horizon : une boule blanche, une grise, une rouge, une boule d'acier, un cube de verre et un
ressort avec sa masse dorée.

| Ce qu'on voit | Ce qu'il faut faire |
|---|---|
| Image presque toute blanche | Lumière trop forte : ajouter `-- --lumiere 0.4` |
| Image sombre et grise | Lumière trop faible : ajouter `-- --lumiere 2` |
| Une erreur en rouge | Copier les dix dernières lignes et me les donner |

Le nombre qui donne une belle image ici vaut pour toutes les autres figures.

## 3. Rendre une figure

Tout ce qui est avant `--` est pour Blender. Tout ce qui est après est pour le script.

```powershell
blender --background --python 02_pendule.py                          # une image fixe
blender --background --python 02_pendule.py -- --animation --essai   # la boucle, en brouillon
blender --background --python 02_pendule.py -- --animation           # la boucle, pour de bon
blender --python 02_pendule.py                                       # dans la fenêtre de Blender
```

Dans la fenêtre, la barre d'espace joue la boucle et on peut tourner autour de la figure.
**Attention : le script vide la scène avant de construire la sienne.** Le lancer dans un
Blender neuf, jamais dans un fichier où il y a du travail à garder.

### Depuis l'onglet Scripting de Blender

Ouvrir un script par Texte, Ouvrir puis le bouton de lecture ne marche pas : Blender ne sait
plus où est le dossier `commun/`. À la place, onglet Scripting, Nouveau, coller ceci en
changeant le dossier et le nom de la figure, puis le bouton de lecture :

```python
import os, runpy, sys
import bpy
dossier = r"C:\chemin\vers\figures-blender"
sys.path.insert(0, dossier)
sys.argv = ["blender", "--"]                  # les options se mettent après "--"
bpy.context.scene["figure_molina"] = "ok"     # autorise à vider un fichier .blend enregistré
runpy.run_path(os.path.join(dossier, "02_pendule.py"), run_name="__main__")
```

Sans la ligne `figure_molina`, le script refuse de vider un fichier `.blend` déjà enregistré.
C'est voulu : il ne doit jamais effacer un travail par accident. F12 rend ensuite l'image.

Les images fixes arrivent dans `rendus/`, les boucles dans un sous-dossier, une image PNG par
instant : `rendus/02_pendule/02_pendule_0001.png`, `0002`, et ainsi de suite.

### Les options communes

| Option | Effet |
|---|---|
| `--animation` | toute la boucle, une image par instant |
| `--essai` | brouillon : image deux fois plus petite, une image sur quatre |
| `--lumiere 0.5` | multiplie la force de toutes les lampes |
| `--taille 1920x1080` | la taille de l'image, en pixels |
| `--instant 0.3` | pour l'image fixe : le moment de la boucle, de 0 à 1 |
| `--images 48` | le nombre d'images de la boucle |
| `--transparent` | sans décor, fond transparent, pour poser l'image sur une carte |
| `--moteur cycles` | plus lent, mais le verre et les ombres sont plus justes |
| `--echantillons 128` | plus de passes par image : plus lisse, plus long |
| `--couleurs agx` | un rendu plus « photo » ; par défaut les couleurs du jeu sortent telles quelles |
| `--blend` | enregistre aussi la scène dans un fichier `.blend`, pour la retoucher à la main |
| `--video` | essaie d'écrire directement un MP4 (peu sûr : préférer `--animation` puis ffmpeg) |
| `--sortie un_dossier` | range les images ailleurs que dans `rendus/` |

`blender --background --python 02_pendule.py -- --help` affiche la notice de la figure.

### Tout rendre d'un coup

```powershell
blender --background --python tout.py -- --essai              # toutes les images, en brouillon
blender --background --python tout.py -- --seulement 02,07,15 --animation
```

Si une figure plante, les autres sortent quand même. Le bilan à la fin dit laquelle.

## 4. Les quinze figures

Une seconde de boucle fait 24 images.

| N° | Script | Ce qu'on voit | Pour les cartes | Options propres | Boucle |
|---|---|---|---|---|---|
| 01 | `01_ressort.py` | Deux ressorts, deux masses : la plus lourde oscille plus lentement | Le message codé · Peser un astronaute | `--solo` | 96 images |
| 02 | `02_pendule.py` | Un pendule ; deux pendules d'horloge ; une vague de douze pendules | Le lustre de Pise · L'horloge qui retarde | `--mode simple`, `horloge` ou `vague`, `--amplitude 20` | 96 à 288 |
| 03 | `03_cercle_et_ressort.py` | Une bille qui tourne en rond, vue de côté, bouge comme un ressort | Les lunes de Jupiter | | 96 |
| 04 | `04_clou_de_galilee.py` | Le fil bute sur un clou, la bille remonte à la même hauteur | Le clou de Galilée | `--depart 40` | 72 |
| 05 | `05_berceau_de_newton.py` | Cinq billes d'acier, une part, une repart | Le carambolage | | 36 |
| 06 | `06_marteau_et_plume.py` | Sur la Lune, le marteau et la plume tombent ensemble | Le marteau et la plume | `--astre lune` ou `terre` | selon l'astre |
| 07 | `07_cuve_a_ondes.py` | Deux pointes frappent l'eau, les ronds se croisent | Deux ondes au même endroit | `--sources 1`, `--dephasage 180`, `--ecart 2`, `--longueur 0.7` | 36 |
| 08 | `08_molecule.py` | Une molécule du Chimiodex qui tourne sur elle-même | Les neuf molécules du Chimiodex | `--molecule h2o`, `--toutes`, `--style compact` | 120 |
| 09 | `09_liaison_ressort.py` | H–Cl et D–Cl vibrent : même ressort, l'atome lourd va plus lentement | La liaison-ressort · L'hydrogène lourd | `--exageration 2.5` | 140 |
| 10 | `10_etats_de_la_matiere.py` | Trois boîtes de grains : solide, liquide, gaz | Solide, liquide, gaz · Les grains qui gigotent | | 144 |
| 11 | `11_gateau.py` | Un gâteau coupé en parts, quelques parts sortent | Les parts du gâteau, étapes 1 à 5 | `--parts 8`, `--prises 3`, `--compare 4:2`, `--pizza` | 120 |
| 12 | `12_trois_pour_remplir.py` | Trois cônes d'eau remplissent le cylindre ; cône, boule, cylindre | Trois pour remplir · La boule dans la boîte | `--mode cone` ou `archimede` | 288 ou 144 |
| 13 | `13_cone_coupe.py` | Un plan coupe un cône : cercle, ellipse, parabole, hyperbole | Le cône coupé | `--coupe cercle`, `ellipse`, `parabole` ou `hyperbole` | 192 |
| 14 | `14_puissances_de_dix.py` | Un cube, une barre de 10, une plaque de 100, un cube de 1000 | Compter les zéros | | 144 |
| 15 | `15_phases_de_la_lune.py` | La Lune vue de la Terre pendant un mois ; le schéma vu de l'espace | Le croissant | `--vue terre` ou `espace` | 96 |

Chaque script commence par un texte qui dit **ce qui est exact** et **ce qui est arrangé**
dans la figure. C'est la première chose à lire avant de s'en servir dans une carte.

## 5. Faire une vidéo avec les images

Blender écrit des images. Pour en faire un fichier que le jeu sait lire, il faut **ffmpeg**
(https://ffmpeg.org) sur le PC :

```powershell
# Un MP4, lisible partout
ffmpeg -framerate 24 -i rendus/02_pendule/02_pendule_%04d.png -c:v libx264 -pix_fmt yuv420p -crf 18 02_pendule.mp4

# Un WebP animé qui boucle, pratique dans une page
ffmpeg -framerate 24 -i rendus/02_pendule/02_pendule_%04d.png -loop 0 -quality 80 02_pendule.webp
```

Avec `--essai`, une image sur quatre est rendue : les numéros sautent (0001, 0005, 0009).
Pour assembler un brouillon, remplacer `-framerate 24 -i …%04d.png` par
`-framerate 6 -pattern_type glob -i "rendus/02_pendule/*.png"` (sous Windows, le plus simple
est de rendre la boucle entière en petit : `-- --animation --taille 600x450`).

## 6. Comment c'est rangé

| Fichier | Rôle | A besoin de Blender |
|---|---|---|
| `00_essai.py` à `15_….py` | une figure par fichier | oui |
| `tout.py` | lance toutes les figures | oui |
| `commun/atelier.py` | tout ce qui parle à Blender : matières, lampes, caméra, rendu | oui |
| `commun/geometrie.py` | fabriquer des formes : boule, cylindre, ressort, tube | non |
| `commun/physique.py` | les lois du mouvement : pendule, ressort, chute, ondes | non |
| `commun/molecules_donnees.py` | la forme des molécules, recopiée du Chimiodex par `fabriquer_molecules.py` | non |
| `tests/` | les essais, et un aperçu grossier sans Blender | non |

Une figure s'écrit toujours de la même façon : une fonction `construire(opts)` pose le décor,
les lampes, la caméra et les objets, puis rend une fonction `poser(u)` qui met chaque objet à
sa place pour l'instant `u` de la boucle, de 0 à 1. Pour en écrire une seizième, le plus
simple est de recopier `04_clou_de_galilee.py`, qui est courte.

## 7. Vérifier sans Blender

Avec le Python de tous les jours, depuis ce dossier :

```powershell
python -m unittest discover -s tests -t .       # les essais
python -m tests.apercu 02_pendule.py --mode vague   # un aperçu grossier, dans apercus/
python -m tests.apercu --tout
```

Les essais vérifient les calculs, que chaque script va jusqu'au bout dans toutes ses variantes,
et que la fin de chaque boucle retombe sur son début. L'aperçu demande Pillow
(`pip install pillow`). Il montre le cadrage et les couleurs à plat : ni ombres, ni verre, ni
reflets. Il sert à voir si la figure tient dans l'image, pas à juger si elle est belle.

## 8. L'usine des figures (depuis le 26/12/2026)

Le brief est `TRANCHE-FIGURES-3D.md`, à la racine du dépôt. L'idée : le PC fabrique seul,
Jérôme trie ensuite sur son téléphone, dans la planche.

### Le format du jeu : `--jeu`

Toute figure du kit accepte `--jeu` : 1280 × 800 (le format du dessin des cartes), fond
transparent, au moins 6 % de marge autour de la figure, et Cycles par défaut. Au lieu du décor
crème, un sol invisible ne garde que les ombres (un « attrape-ombre ») : la figure reste posée
sur la page. Au format du jeu, le soleil est plus large et le ciel plus fort, pour que cette
ombre reste légère. Cycles calcule sur la carte graphique (Intel Arc, par oneAPI) ; si le
pilote lâche (« DEVICE_LOST », vu sur les figures 10 et 12), `fabriquer.py` refait la figure
sur le processeur (`FIGURES_SUR_LE_PROCESSEUR=1`).

`--recul 1.1` éloigne la caméra de 10 % (une figure trop serrée) ; `--glb` exporte aussi le
modèle, pour les figures « à tourner ». `atelier.socle()` pose un socle rond quand le sol fait
partie de l'idée (le sol gris de la Lune, figure 06).

### Les légendes

**Aucun mot n'est dessiné dans l'image** : le jeu posera les légendes, lisibles, traduisibles,
lues à voix haute. Le script dit où : `atelier.legende("la plume", plume, decalage)` (un point
ou un objet). À l'instant de l'image fixe, l'atelier calcule leur place depuis la caméra
(`geometrie.projeter`, vérifiée contre celle de Blender le 26/12) et l'écrit à côté de l'image :
`<figure>.legendes.json`, `[{ "legende": "la plume", "x": 0.64, "y": 0.31 }]`, x depuis la
gauche, y depuis le haut, de 0 à 1.

### La file et la fabrique

`figures.json` : une ligne par sortie (id, script, options, cartes, sorties, état, avis, tri). L'« état » est
celui de l'usine ; le « tri » est la décision de Jérôme (`garder`, `changer : …`, `jeter`), que l'usine ne touche pas.
`fabriquer.py`, lancé par le Python ordinaire :

```powershell
py -3.12 fabriquer.py                      # toute la file : seulement ce qui a changé
py -3.12 fabriquer.py --vague 1            # une vague
py -3.12 fabriquer.py --essai 17-chute5    # un brouillon à regarder (rien n'est noté)
py -3.12 fabriquer.py --refaire 17-chute5  # refaire même si rien n'a changé
py -3.12 fabriquer.py --planche            # réécrire seulement la planche
```

Un Blender par figure, avec un délai (20 min pour l'image, 90 pour la boucle) ; une figure
dont le script et les options n'ont pas changé n'est pas refaite (`rendus/empreintes.json`) ;
le WebP (Pillow pour l'image, ffmpeg pour la boucle) sous 120 Ko, 1 Mo pour une boucle,
1,5 Mo pour un `.glb` ; le contrôle de la marge et des légendes ; une ligne par figure dans
`rendus/file.log`. Le brouillon (`--essai`) écrit `rendus/essais/<id>/<id>-brouillon.png` :
la figure sur crème et sur sombre, avec un point rouge à chaque légende.

### La planche

`planche/LISEZ-MOI.md`, réécrite à la fin de chaque passage : la page que Jérôme ouvre sur
GitHub depuis son téléphone. Les aperçus (`planche/apercus/`, 800 px, 60 Ko au plus) sont
dans git ; les rendus en pleine taille, les boucles et les modèles restent dans `rendus/`, hors
de git, et se refabriquent.
