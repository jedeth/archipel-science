# L'île du Ressort, en 3D : le cadeau de Noël

Une maquette jouet, **hors du jeu** : l'île du Ressort modelée dans Blender, et un petit
explorateur web où l'on marche dedans. Le brief est `CADEAU-ILE-3D.md`, à la racine du dépôt ; le
bilan est dans `journal/2026-12-21-cadeau-ile-3d.md`. Rien de ce dossier n'entre dans
`jeu-physique/` ni ne va en ligne.

Un sentier monte de la plage au sommet en faisant un tour et demi autour de la montagne. Dix
stations le jalonnent, de la sensation (le gros ressort de la plage) à l'analytique (le monolithe
du sommet, où est gravée l'équation x″ + ω²x = 0).

## 1. Fabriquer l'île : une commande

Depuis la racine du dépôt, dans PowerShell :

```powershell
powershell -File blender\iles\rendre.ps1
```

Environ 10 secondes. La commande sort :

- `blender\iles\sortie\ile_ressort.png` : la vue d'ensemble, en 1600 × 1000 ;
- `blender\iles\sortie\ile_ressort.glb` : la scène, d'environ 1 Mo, avec une copie dans
  `blender\iles\explorateur\`, que l'explorateur charge.

Deux variantes : `-Essai` (une image deux fois plus petite) et `-GlbSeul` (la scène sans l'image).
Ces fichiers se refabriquent : git les ignore.

Blender est cherché à `C:\Program Files\Blender Foundation\Blender 5.1\blender.exe`, sinon sur le
PATH. La commande revient à :

```powershell
& "C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" --background --python blender\iles\ile_ressort.py
```

## 2. Se promener

```powershell
powershell -File blender\iles\promenade.ps1
```

La commande lance un petit serveur local et ouvre le navigateur sur http://localhost:8000. Pour
arrêter : `Ctrl+C`. À la main, cela revient à :

```powershell
cd blender\iles\explorateur
py -3 -m http.server 8000
```

Puis ouvrir http://localhost:8000. Sur ce PC, prendre `py`, pas `python` : `python` ouvre le
Microsoft Store. Une page ouverte en double-cliquant le fichier (`file://`) ne peut pas charger le
GLB, d'où le serveur.

**Il faut le réseau** la première fois : Three.js 0.187, la version du jeu, vient de jsdelivr.

| Touche | Effet |
|---|---|
| clic | entrer dans l'île (la souris est alors captée) |
| souris | regarder |
| `Z` `Q` `S` `D`, `W` `A` `S` `D` ou les flèches | marcher (les touches sont lues par leur place sur le clavier) |
| `Maj` | courir |
| `Espace` | sauter |
| `R` | revenir au ponton |
| `Échap` | sortir (rendre la souris) |

On apparaît au bout du ponton, face à la montagne. Au-dessus de chaque station flotte un
panonceau avec son numéro et son nom. Près d'une station, son nom, ce qu'elle évoque et son
niveau s'affichent en bas de l'écran. Il n'y a ni score ni chrono : on se promène.

## 3. Ce qu'il y a dedans

- `ile_ressort.py` : le script Blender. En tête : ce qui est exact (les deux formules gravées, les
  ressorts selon `commun/physique.py`, les perles du val de l'énergie, placées à intervalles de
  temps égaux par la vraie loi du mouvement) et ce qui est arrangé (le relief, les couleurs, la
  taille des repères). Les réglages arrangés sont au début du fichier. La liste des dix stations
  (`STATIONS`) passe dans le GLB : l'explorateur la lit là, il n'en a pas de copie.
- `explorateur/index.html` et `explorateur/explorateur.js` : l'explorateur. Pas de moteur
  physique : le sol est trouvé par un rayon lancé vers le bas, contre tout ce qui s'appelle
  `sol_…` dans le GLB (le terrain, le ponton, les dalles), et deux rayons lancés devant le
  promeneur l'arrêtent contre les arbres, les rochers et les stations. `?essai` dans l'adresse
  ouvre l'île sans clic et donne `window.ile` aux essais automatiques.
- `rendre.ps1` et `promenade.ps1` : les deux commandes.
- Les essais sans Blender : `blender/tests/test_ile_ressort.py`, avec le faux Blender du kit
  (`cd blender; py -3 -m unittest discover -s tests -t .`).
