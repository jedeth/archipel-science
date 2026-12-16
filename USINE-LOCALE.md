# L'usine locale : fabriquer, photographier, regarder, sur le PC

*Écrit le 16/12/2026 par Claude Code sur le PC de Jérôme (tranche U0 de `USINE-A-CONTENU.md`,
branche `usine-locale`). Tout ce qui est dit ici a tourné sur ce PC, sous Windows 11, ce jour-là.
Rien n'est mis en ligne par l'usine : elle ne parle qu'à `localhost`.*

## 1. L'usine en trois commandes

Dans un PowerShell ouvert à la racine du dépôt.

**1. Allumer le jeu** (le serveur de développement, qui recharge la page à chaque fichier
enregistré) :

```powershell
npm run dev --prefix jeu-physique
```

Adresse : http://localhost:5173/.

**2. Photographier une page** (une carte, une étape, un atelier) :

```powershell
py -3.12 jeu-physique\essais\regarder.py "#boite1"
```

La photo arrive dans `jeu-physique\essais\captures\`. Le mode d'emploi complet est en tête de
`regarder.py` ; l'essentiel est au § 2.

**3. Dessiner une figure 3D** (Blender, sans fenêtre), depuis le dossier `blender` :

```powershell
cd blender
& "C:\Program Files\Blender Foundation\Blender 5.1\blender.exe" --background --python tout.py -- --essai --seulement 01 --sans-variantes
```

L'image arrive dans `blender\rendus\01_ressort.png` (14 secondes en brouillon, le 16/12).

## 2. Les yeux : `regarder.py`

`jeu-physique/essais/regarder.py` ouvre une page dans Chrome, à la taille d'un téléphone
(390 × 844), et en range une photo. Il réutilise `commun.py` (le serveur, le navigateur).

| Ce qu'on veut voir | La commande (depuis `jeu-physique\essais`) |
|---|---|
| une étape qui se joue | `py -3.12 regarder.py "#boite1"` |
| la fiche d'une île dans l'océan | `py -3.12 regarder.py "#ocean-ile-boite" --entiere` |
| une carte gagnée, recto puis verso | `py -3.12 regarder.py "#ocean-ile-boite" --gagnees boite1 --toucher "button.case[data-etape=boite1]" --toucher "dialog.couche button.retourner" --nom carte-boite1` |
| une page de l'appli locale | `py -3.12 regarder.py http://localhost:3000/connexion` |

- Si le serveur de développement est allumé (port 5173), le script lui parle. Sinon il lance
  lui-même le jeu assemblé (port 4174, `npm run build` d'abord) et l'arrête à la fin.
- `--toucher` touche un élément puis reprend une photo (`-2`, `-3`…) ; l'option se répète.
- `--gagnees a,b` écrit des étapes traversées dans le carnet du navigateur d'essai : leurs
  cartes sont alors gagnées, et se retournent.
- La dernière ligne dit les erreurs de la page, et l'adresse de tout fichier introuvable.
- **Les captures sont dans `jeu-physique/essais/captures/`**, que Git ignore.

Essayé le 16/12 : la carte « La machine à nombres » (lot 1, La boîte noire), recto et verso, et
l'étape `boite1`. Les trois photos sont lisibles, sans erreur de la page.

## 3. L'appli et le jeu ensemble, comme en ligne

Voir `INSTALLER-EN-LOCAL.md` § 5 et § 6 : `npm run build` dans `jeu-physique`, puis
`node serveur.js` dans `olympiade`, avec un `SESSION_SECRET` propre au PC. Adresse :
http://localhost:3000/connexion. Les données sont dans `olympiade\data\`, parties de zéro.

Le compte `test` (élève, 2nde) a été créé le 16/12 avec un mot de passe tiré au hasard, qui
n'est écrit nulle part. Pour s'en servir, Jérôme lui donne le sien :

```powershell
cd olympiade
node outils\compte.js mot-de-passe test
```

## 4. Ce qui a été installé le 16/12

| Quoi | Comment | Où |
|---|---|---|
| les bibliothèques du jeu et de l'appli | `npm ci --prefix jeu-physique`, `npm ci --prefix olympiade` | `node_modules` (hors git) |
| Playwright 1.66, PyYAML, greenlet | `py -3.12 -m pip install playwright pillow pyyaml` (Pillow y était déjà) | le Python 3.12 du PC |
| le Chromium de Playwright | `py -3.12 -m playwright install chromium` | `%LOCALAPPDATA%\ms-playwright` |

Rien d'autre : aucun droit d'administrateur, aucun téléchargement hors npm, pip et Playwright.
Le PATH de Windows n'a pas été touché.

L'outillage trouvé sur le PC : Node 24.12.0, Git 2.52 (`core.autocrlf=input`), Python 3.12 et
3.14, Blender 5.1.1, ffmpeg 9.1, Google Chrome.

## 5. Ce qui manque, et ce qui est propre à ce PC

- **`python` désigne le Python 3.14**, pas le 3.12. Les bibliothèques de l'usine sont dans le
  3.12 : il faut écrire **`py -3.12`** à la place de `python` (ou mettre le 3.12 en premier dans
  le PATH).
- **Blender et ffmpeg sont installés, mais pas sur le PATH.** On les appelle par leur chemin
  complet : `C:\Program Files\Blender Foundation\Blender 5.1\blender.exe`, et
  `%LOCALAPPDATA%\Microsoft\WinGet\Packages\Gyan.FFmpeg_…\ffmpeg-9.1-full_build\bin\ffmpeg.exe`.
  Les ajouter au PATH est un réglage de Windows, que Jérôme fait s'il le veut
  (`INSTALLER-EN-LOCAL.md` § 1).
- **Le Bash de Git ne démarrait pas** depuis Claude Code sur ce PC le 16/12 au matin (erreur de
  Cygwin au lancement). L'après-midi, il démarre : le testeur-élève s'en sert (tranche U4).
  Le travail du bâtisseur passe toujours par PowerShell.
- **`outils/compte.js creer` par un tube PowerShell échoue** (« Les deux saisies diffèrent ») :
  PowerShell termine les lignes par « retour chariot + saut de ligne », et l'outil lit alors une
  ligne vide en trop. Au clavier, il marche. À corriger un jour dans `demanderSansEcho`.
- **Le composant qui pose une image de Blender sur une carte n'existe pas.** Le
  `Figure.svelte` du dépôt (`src/episodes/moule/`) dessine les figures du moule (SVG, droite,
  grille…), pas une image venue d'un fichier. `Figure.svelte` et `Figure3D.svelte` de
  `AGENT-BLENDER.md` § 5 restent à écrire : tranche B3. L'image `01_ressort.png` n'a donc pas
  été mise en face d'une carte.
- **Rien à rebaser** : la branche `figures-blender` a été fusionnée le 13/12 (PR #61) puis
  supprimée. Le kit est dans `blender/`, sur `main`.

## 6. Les essais sous Windows

| Suite | Le 16/12 sur le PC |
|---|---|
| `npm test` à la racine | **vert** : `commun` 53, appli 791 et 7 sautés, jeu 4 012 |
| le kit de figures (`blender/tests`) | **vert** : 54 |
| le banc du testeur (`jeu-physique/essais/testeur`) | le 16/12 au matin, 11 échecs sur 51 (chemins du serveur, prise Unix, `os.getuid`) ; **vert depuis la tranche U4, le 16/12 après-midi : 68**, et le testeur joue sur le PC contre un serveur local (`essais/testeur/LISEZ-MOI.md` §§ 8 et 9) |

Au premier lancement, 13 essais échouaient sous Windows, tous écrits pour Linux ; aucun ne
montrait un défaut du code. Ils sont rendus portables sur cette branche :

- des chemins attendus écrits avec « / » (`compte.test.js`, `sac.test.js`), et un chemin tiré
  de l'adresse du fichier, qui donnait `C:\C:\…` (`sessions-et-en-tetes.test.js`) : corrigés ;
- les droits 600 et 700, que Windows n'a pas (`droits-des-fichiers.test.js`, une ligne de
  `deposer.test.js`), et `sauvegarde.sh`, qui a besoin de `sh` : **sautés sous Windows
  seulement**. Ils tournent toujours sur GitHub et sur le serveur, où vivent les données.

## 7. Ensuite

La tranche **U1** : M0 de `MOULE-DE-LA-BRIQUE.md` (les polices, `Brique.svelte`, la première
carte au nouveau moule sur `boite`), fabriquée et corrigée en boucle avec `regarder.py`.
