# Installer Archipel science sur le PC (Windows), et y travailler

*Écrit le 16/12/2026 par Claude Code sur le serveur (tranche U-1 de `USINE-A-CONTENU.md`), à la
demande de Jérôme. Depuis ce jour, le travail se fait sur le PC de Jérôme. Le serveur ne reçoit
plus que des mises en ligne (`journal/2026-12-16-concordance-et-passage-en-local.md`). Les
commandes sont écrites pour **PowerShell**. La recette de l'appli et du compte de test a été
essayée sur le serveur, sous Linux, le 16/12 ; **rien de ce document n'a encore tourné sous
Windows** (voir le § 11).*

## La règle du travail en local

1. **Les branches partent de `main`**, à jour (`git switch main`, `git pull`, puis
   `git switch -c <tranche>`).
2. **Une tranche par branche.**
3. **`npm test` vert** à la racine avant de pousser.
4. **Une PR sur GitHub**, et **la fusion par Jérôme**.
5. **La mise en ligne se fait depuis le serveur, à la demande de Jérôme**, selon
   `UN-SEUL-DEPOT.md` (§ 6) :
   - mettre le clone servi à jour, puis reconstruire le jeu (`npm run build`) ;
   - puis reconstruire le conteneur, quand l'appli a changé (`docker compose up -d --build`).

   Depuis la route A, un changement de l'appli demande aussi le build du jeu, **avant** le
   conteneur. Revenir à une version d'avant la route A passe d'abord par
   `npm run hors-ligne:arret` (`journal/2026-12-15-appli-hors-ligne.md`).
6. **Jamais les comptes des enfants, jamais de mot de passe dans le dépôt.**

## Ce qu'on ne copie JAMAIS du serveur

Le PC part de **données vides**. On ne copie jamais du serveur vers le PC :

| Quoi | Où, sur le serveur | Pourquoi |
|---|---|---|
| `olympiade/.env` | `/home/molina/APK_math_physique/olympiade/.env` | il contient `SESSION_SECRET` : avec lui, on fabrique une session valable sur le vrai site |
| le dossier des données | `/opt/algebre/data` | les comptes des enfants (hachages des mots de passe, secret du second facteur du parent, appareils de confiance), leurs progressions, leurs devoirs, le journal du jeu |
| les sauvegardes | `/opt/molina/backups/archipel_*.tar.gz`, la copie sur Object Storage, `/root/sauvegardes-olympiade/` | ce sont les mêmes données, archivées |
| les fichiers de mots de passe | `/root/algebre-comptes-enfants.txt`, `/root/algebre-compte-test.txt` | les mots de passe des comptes du site |
| les clés de connexion au serveur | la clé SSH du PC, le jeton de `gh` du serveur | elles ouvrent le serveur ou GitHub ; elles restent où elles sont |

Sur le PC, on crée son propre secret de session (§ 5) et ses propres comptes de test (§ 6), qui
ne valent que sur le PC.

## 1. Ce qu'il faut installer, une fois

| Outil | Version | Comment (avec `winget`, dans un PowerShell) | Vérifier |
|---|---|---|---|
| Git | récent | `winget install Git.Git` | `git --version` |
| Node | **24.12.0** (`.nvmrc`), celle du serveur et des essais de GitHub | `winget install Schniz.fnm`, puis `fnm install 24.12.0` et `fnm default 24.12.0` ; ou l'installeur de nodejs.org, version 24 | `node --version` → `v24.12.0` |
| Python | **3.12** | `winget install Python.Python.3.12` | `python --version` |
| Blender | **5.1**, sur le PATH | `winget install BlenderFoundation.Blender`, puis ajouter son dossier (`C:\Program Files\Blender Foundation\Blender 5.1`) à la variable PATH | `blender --version` |
| ffmpeg | récent, sur le PATH | `winget install Gyan.FFmpeg` | `ffmpeg -version` |
| Google Chrome | récent | `winget install Google.Chrome` | les essais du navigateur le trouvent seuls (§ 8) |
| Playwright et son Chromium | pour Python | après Python : `pip install playwright pillow pyyaml`, puis `python -m playwright install chromium` | `python -c "import playwright"` |
| Claude Code | dans VS Code | l'extension Claude Code de VS Code | ouvert à la racine du dépôt |

Fermer et rouvrir PowerShell après les installations, pour qu'il voie le nouveau PATH.

## 2. Cloner le dépôt

Une fois, avant le clone : demander à Git de garder les fins de ligne du dépôt (celles du
serveur). Sans cela, Git pour Windows réécrit les fins de ligne à la sortie du dépôt, et des
essais qui comparent des fichiers signe à signe peuvent échouer à tort.

```powershell
git config --global core.autocrlf input
```

Puis :

```powershell
cd $HOME\Documents
git clone https://github.com/jedeth/archipel-science.git
cd archipel-science
```

Le dépôt est privé : au premier `git clone`, Git ouvre le navigateur pour se connecter à GitHub.

## 3. Installer les bibliothèques

À la racine du dépôt :

```powershell
npm ci --prefix jeu-physique
npm ci --prefix olympiade
```

`commun/` n'a pas de bibliothèque. La racine non plus : son `package.json` ne fait qu'appeler les
deux dossiers.

## 4. Lancer les essais

**Les trois suites**, à la racine :

```powershell
npm test
```

C'est la commande à faire passer au vert avant toute PR. Le 16/12, sur le serveur, elle comptait
53 essais dans `commun/`, 798 dans l'appli et 4 012 dans le jeu. Une suite à la fois :
`npm run test:commun`, `npm run test:olympiade`, `npm run test:jeu`.

**Les essais en Python**, que GitHub lance aussi :

```powershell
cd blender; python -m unittest discover -s tests -t .; cd ..
cd jeu-physique\essais\testeur; python -m unittest discover -s . -p "test_*.py"; cd ..\..\..
```

## 5. Lancer les deux morceaux

**Le jeu seul, pour développer** : Vite le sert et recharge la page à chaque fichier enregistré.

```powershell
cd jeu-physique
npm run dev
```

Adresse : http://localhost:5173/. Il n'y a pas de compte : ce que le jeu garde reste dans le
navigateur.

**L'appli et le jeu ensemble, comme en ligne** : l'appli (le serveur Node de `olympiade/`) sert
la page de connexion, les comptes, la page du parent, et le jeu assemblé sous `/jeu-physique/`.

```powershell
cd jeu-physique
npm run build
cd ..\olympiade
$env:SESSION_SECRET = "secret-du-pc"
$env:JEU_PHYSIQUE = (Resolve-Path ..\jeu-physique\dist).Path
node serveur.js
```

Adresse : http://localhost:3000/connexion. Arrêt : `Ctrl+C`.

- **Les données** : sans Docker, l'appli lit et écrit `olympiade\data\` dans le clone. Dans un
  clone neuf, ce dossier est **vide** (deux `.gitkeep`) : c'est le dossier local vide du PC.
  `OLYMPIADE_DATA` ne sert qu'à Docker, qui n'est pas utilisé sur le PC : le
  `docker-compose.yml` est celui du serveur et dépend du réseau de son Traefik.
- **Attention à `git add`** : `olympiade/.gitignore` écarte `comptes.json`, `appareils.json` et
  `journal/`, mais pas `progression/` ni `devoirs/`. Ne jamais ajouter `olympiade/data/` à un
  commit.
- **`SESSION_SECRET`** : n'importe quel texte, propre au PC. Jamais celui du serveur.
- **Après un changement du jeu**, refaire `npm run build` : l'appli sert le jeu assemblé, pas
  les sources. La copie hors ligne (son service worker) peut aussi s'installer sur `localhost`, sur un appareil rattaché. Pour
  retirer cette copie du navigateur : `npm run hors-ligne:arret` dans `jeu-physique`, puis
  recharger la page.

## 6. Un compte de test local

Dans `olympiade`, l'appli arrêtée ou non :

```powershell
node outils\compte.js creer test eleve
node outils\compte.js classe test 2nde
```

Le mot de passe est demandé deux fois, sans écho. Il ne vaut que sur le PC et ne s'écrit nulle
part. Les classes possibles sont `CM1`, `CM2`, `6e`, `5e`, `4e`, `3e`, `2nde`, `1re` et `Tle`.

Un élève qui se connecte depuis un nouvel appareil doit donner un **code d'autorisation**. On le
demande au même outil, avec le même `SESSION_SECRET` que l'appli :

```powershell
$env:SESSION_SECRET = "secret-du-pc"
node outils\compte.js code test
```

Le code vaut dix minutes. Ensuite, sur http://localhost:3000/connexion : `test`, le mot de passe,
puis le code. D'autres commandes : `node outils\compte.js lister`, `node outils\compte.js
remettre-a-neuf test` (le compte repart de zéro), `node outils\compte.js creer parent-pc parent`
(un parent, pour la page du parent).

## 7. Le hors-ligne et l'installation (H1, H2, H3)

La route A est fusionnée dans `main` depuis le 16/12 (PR #66) et **en ligne depuis le 20/12**
(`b8f6875`). Elle comprend H1, la copie pour jouer sans réseau, et H3 : jouer sans réseau, et tout
part au retour. `npm run build` fabrique la copie hors ligne (`dist/sw.js`). La conception est dans
`olympiade/docs/superpowers/specs/2026-12-15-route-a-jeu-hors-ligne-design.md`.

**H2, l'installation, est faite le 20/12** (branche `pre-version-v2`, construite sur le serveur ;
`journal/2026-12-20-pre-version-v2.md`) :
- **l'icône B** : ses sources sont dans `jeu-physique/outils/icone/`. `tirer_les_png.py` y dessine
  les PNG dans `jeu-physique/public/icones/` (192, 512, la découpable 192 et 512 pour Android,
  l'apple-touch 180, et 32 pour l'onglet). On ne le relance que si l'icône change ;
- **le manifeste** : `jeu-physique/public/manifest.webmanifest`. Il donne le nom « Archipel
  science », le nom court « Archipel », `start_url` et `scope` à `/` (l'appli entière), `standalone`
  et la couleur du fond. `src/hors-ligne/manifeste.test.js` le relit avec les icônes ;
- **l'appli le sert sans connexion** (`/jeu-physique/manifest.webmanifest`,
  `/jeu-physique/icones/…`). Le navigateur le demande sans cookie ; le reste du jeu reste gardé ;
- **le bouton « Installer le jeu sur cet appareil »**, dans « Le monde », sur un appareil rattaché
  dont la copie est prête. Android et PC seulement : Safari ne propose pas d'installer par un
  bouton. Une fois installé, le jeu demande au navigateur de garder sa copie
  (`navigator.storage.persist`) ;
- le manifeste et les icônes entrent dans la copie hors ligne d'eux-mêmes : `fabriquer.mjs` y met
  tout `dist/`. Il y avait 268 fichiers, il y en a 277.

Les bancs (Linux, sur le serveur) :
- `jeu-physique/essais/jouer_hors_ligne.py` joue sans réseau ;
- `installer.py` (H2) essaie l'installation ;
- `pre-version.py` joue le chemin d'un enfant, de bout en bout.

Ils lancent le vrai serveur de l'appli sur des données jetables (`essais/serveur_hors_ligne.mjs`).
L'installation se voit sur deux photos de `essais/captures/` : `installer-bouton.png` et
`installer-ecran-d-accueil.png`.

**Pour mettre la pré-version en service** : `MISE-EN-SERVICE.md`.

## 8. Les essais du navigateur (`jeu-physique/essais`)

Ces scripts jouent un épisode de bout en bout, dans Chrome, à la taille d'un téléphone. Ils
lancent eux-mêmes un serveur local pour le jeu assemblé (http://localhost:4174/) : ils ne
touchent jamais le site en ligne. Leur mode d'emploi est dans `jeu-physique/essais/LISEZ-MOI.md`.

```powershell
cd jeu-physique
npm run build
cd essais
python jouer_v3.py
```

Ils trouvent Google Chrome tout seuls. Pour prendre un autre Chrome (par exemple le Chromium de
Playwright), il faut donner son chemin :

```powershell
$env:CHROME = "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

Les photos d'écran vont dans `jeu-physique\essais\vues\`, que Git ignore.

## 9. Le testeur-élève, contre l'adresse locale

Le testeur (`TESTEUR-ELEVE.md`, `jeu-physique/essais/testeur/LISEZ-MOI.md`) joue une île comme un
élève de 15 ans, par un banc qui pilote un Chrome connecté au compte `test`. Le banc vise
l'adresse donnée par `ARCHIPEL_ADRESSE`, par défaut le site en ligne. **Sur le PC, il doit viser
l'appli locale** (§ 5), avec le compte `test` local (§ 6) :

```powershell
cd jeu-physique
npm run testeur -- fin-de-3e $HOME\testeur-eleve
$env:ARCHIPEL_ADRESSE = "http://localhost:3000"
python $HOME\testeur-eleve\banc.py ouvrir
```

Le banc demande le mot de passe du compte `test` local, sans l'afficher.

**Ce n'est pas encore prêt pour Windows.** Plusieurs pièces sont écrites pour le serveur Linux :
- le banc (`banc.py`) se sert d'une prise Unix et des droits de Linux ;
- le lanceur (`lancer.py`) porte les chemins du serveur (`/home/molina`, `/root/.claude`) et
  remet le compte à neuf dans le conteneur.

Les faire tourner sur le PC, directement ou sous WSL, c'est la tranche **U4** de
`USINE-A-CONTENU.md`. D'ici là, le testeur ne joue que sur le serveur.

## 10. Blender et ffmpeg

Le kit de figures 3D est dans `blender/` (son mode d'emploi : `blender/LISEZ-MOI.md`, et
`AGENT-BLENDER.md` § 3 bis pour le travail sur le PC). Blender se lance en mode batch, depuis
le dossier `blender` :

```powershell
cd blender
blender --background --python 01_ressort.py
```

L'image arrive dans `blender\rendus\01_ressort.png`. Claude Code lancera Blender ainsi pour la
première fois avec la tranche U0 de `USINE-A-CONTENU.md`. ffmpeg assemble les boucles animées de
Blender en WebP (`AGENT-BLENDER.md`) ; pour U0, il suffit qu'il réponde à `ffmpeg -version`.

## 11. Ce qui n'a jamais tourné sous Windows

- les trois suites d'essais. `UN-SEUL-DEPOT.md` § 10 l'avait déjà relevé : le motif de
  `test:commun` et les fins de ligne de `commun/titres-du-jeu.js` sont prévus pour Windows, mais
  n'y ont jamais été essayés ;
- l'appli lancée par `node serveur.js`, et `outils/compte.js` (le mot de passe sans écho) ;
- les bancs hors ligne (`jouer_hors_ligne.py`, `installer.py`, `pre-version.py`), le banc du testeur et son lanceur (§ 7 et § 9) ;
- les boucles animées du kit Blender. Jérôme a rendu les images fixes sur son PC, à la main ; Claude Code n'y a jamais lancé Blender.

Si un essai échoue sur le PC et pas sur GitHub, c'est d'abord une question de Windows : on le
note dans la tranche U0.

## 12. Ensuite

Le prompt de la tranche **U0** (`USINE-A-CONTENU.md` § 3) installe l'usine. Il vérifie l'outillage,
fait tourner le site en local, donne des yeux à Claude Code (des captures avec Playwright) et
essaie Blender. Le coller dans Claude Code, ouvert à la racine du dépôt, une fois les §§ 1 et 2
faits : U0 installe lui-même les bibliothèques (§ 3) et dit ce qui manque de l'outillage.

Un point du prompt U0 a vieilli : son étape 5 parle de la branche `figures-blender` et de la
tranche B0. B0 est faite : la branche a été fusionnée le 13/12 (PR #61), puis supprimée. Il n'y a
rien à rebaser.
