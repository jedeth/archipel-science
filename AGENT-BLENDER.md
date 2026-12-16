# L'agent Blender : des figures 3D écrites sur le serveur, dessinées sur le PC, rendues au jeu

Rédigé le 12/12/2026 par Claude (claude.ai, projet « Archipel science »), à la demande de Jérôme, après relecture du dépôt à `a86142a` et de la branche `figures-blender`.
**Décidé par Jérôme le 12/12/2026** : l'agent Blender est le deuxième des trois agents, après le testeur (`TESTEUR-ELEVE.md`). Il **écrit des scripts Python**, ne dessine jamais sur le serveur (pas de carte graphique), et les figures sont dessinées par le Blender du PC de Jérôme, puis renvoyées dans l'application. Le détail des tranches est une proposition à valider.
**Ajouté au dépôt le 12/12/2026, avec la tranche B0** (faite en fusionnant `main` dans la branche, sans la rebaser). La lecture de Claude Code, ses sept ajustements et les réponses de Jérôme sont dans `journal/2026-12-12-agent-blender.md`.

Ce chantier **ne crée aucune carte** : une figure illustre une carte qui existe déjà. Le gel des cartes (`CHANTIERS-…` § 3) n'est donc pas touché.

---

## 1. D'où l'on part

**Le kit existe, et il marche.** La branche `figures-blender` (2 et 3/12, en pause depuis, sur décision de Jérôme) contient :
- quinze figures (`01_ressort.py` à `15_phases_de_la_lune.py`) et un essai (`00_essai.py`), chacune liée à des cartes du jeu ;
- une bibliothèque commune : `commun/atelier.py` (tout ce qui parle à Blender), `commun/geometrie.py`, `commun/physique.py` (pendule, ressort, chute, ondes), `commun/molecules_donnees.py` (recopiée du Chimiodex) ;
- **un faux Blender** (`tests/faux_bpy.py`) : les scripts se testent avec le Python ordinaire, sans Blender. **54 essais, qui passent** (relancés le 12/12) ;
- un aperçu grossier sans Blender (`tests/apercu.py`), pour vérifier le cadrage ;
- `tout.py`, qui rend toutes les figures d'un coup, et dont le bilan dit laquelle a planté.

**Ce qui a été vu** : le 03/12, sous Blender 5.1.1 et Windows, les trente images fixes sont sorties sans erreur.
**Ce qui n'a pas encore été vu** : les boucles animées, et leur durée de rendu.

**Une règle déjà là, à garder** : chaque script commence par un texte qui dit **ce qui est exact** et **ce qui est arrangé** dans la figure.

**Côté jeu** : Three.js 0.187 est déjà là. Il sert à des objets fabriqués dans le code (`Molecule3D.svelte`, `Paillasse3D.svelte`, la lampe de M4). Le jeu ne charge encore **aucun modèle** venu d'ailleurs. Les images du jeu tiennent dans `public/images/` (six gravures historiques, 460 Ko). Il n'existe **aucune route** pour envoyer un fichier au serveur.

## 2. Le partage du travail

| Où | Qui | Ce qui s'y fait |
|---|---|---|
| le serveur | l'agent | écrire et corriger les scripts ; les tester avec le faux Blender ; faire l'aperçu ; préparer la commande à lancer |
| le PC de Jérôme | Blender 5.1.1, lancé par **une seule commande** | dessiner les figures nouvelles ou changées ; assembler les boucles ; préparer le colis ; l'envoyer |
| le serveur | Claude Code, le bâtisseur | recevoir le colis en quarantaine ; le vérifier ; une fois accepté par Jérôme, le faire entrer dans le jeu, sur une branche |

L'agent **ne lance jamais Blender**, et ne touche **qu'au dossier `blender/`**.

## 3. Trois sortes de sorties

| Sortie | Format | Pour quoi faire | Ordre proposé |
|---|---|---|---|
| **images et boucles** | PNG ; boucle en WebP animé (et MP4 si besoin) | illustrer une carte, comme une gravure | 1 (le kit sait déjà le faire) |
| **modèles à tourner** | glTF binaire (`.glb`) | une figure que l'enfant tourne au doigt dans le jeu ; le cône coupé, puis l'île du cube | 2 |
| **objets à imprimer** | 3MF ou STL, en millimètres | un objet posé sur le bureau ; par exemple le cône et le cylindre de « Trois pour remplir », imprimés pour de vrai, à remplir de sable : l'expérience d'Archimède devient une brique « instrument » | 3 |

Pour l'impression, le script vérifie que l'objet est **étanche** (une surface fermée, sans trou), condition pour qu'un trancheur comme Bambu Studio l'accepte. Le tranchage reste sur le PC de Jérôme.

### 3 bis. Décision du 16 décembre 2026 : trois niveaux d'une même source

Jérôme veut de l'interaction en temps réel (comme Unity), pas seulement des suites d'images, tout en gardant l'image fixe pour l'imprimé. La règle retenue, sans second moteur :

| Niveau | Ce que c'est | Qui le fait | Où ça sert |
|---|---|---|---|
| l'image fixe | un rendu PNG de la scène (Blender, ou Three.js au moment de la fabrique, en Playwright) | le kit, comme aujourd'hui | la brique imprimée (`MOULE-DE-LA-BRIQUE.md`), la carte souvenir |
| le clip | l'animation exportée dans le `.glb` (les actions Blender deviennent des clips glTF), rejouée au doigt | l'agent (export), `Figure3D.svelte` (lecture) | la brique à l'écran : on touche, ça bouge, ça revient |
| la manipulation | le même `.glb` chargé dans Three.js (déjà dans le dépôt), avec **Rapier** (physique 3D en WebAssembly, le pendant de matter.js des ateliers) pour recalculer les positions en temps réel | le bâtisseur | l'atelier : on tire la masse, le ressort répond, Hooke se vérifie |

Une seule scène Blender, trois usages. Les clips exportés sont rejoués, pas calculés ; le recalcul vient de Rapier dans la page. Pas d'Unity, de Godot ni de Babylon : lourds sur téléphone, et un second moteur à côté de Three. `<model-viewer>` (une balise qui affiche un `.glb` et le fait tourner) est une solution de repli acceptable pour une carte sans manipulation.

**Quand Blender plutôt que le SVG au cran 3** : Claude le propose carte par carte, Jérôme tranche. Les cas qui le méritent : un volume ou une matière que le trait ne dit pas (la balance de torsion de Coulomb, le régulateur à boules de Watt, la colonne à distiller, l'échangeur à contre-courant, le moteur asynchrone, l'orbite autour de Gargantua) ; ce qui se manipule (le ressort, le pendule, le plan incliné de Galilée). Le reste reste en SVG.

Conséquence sur les tranches : B4 (le premier `.glb` à tourner) devient **B4 : le `.glb` avec son clip, lu par `Figure3D.svelte`**, et une tranche **B7 : Rapier dans l'atelier, sur le ressort** s'ajoute après B6.

## 4. La boucle de retour : le colis

**Un seul geste pour Jérôme**, depuis le dossier `blender/` de son PC :

```powershell
.\envoyer.ps1
```

Ce que fait ce script, écrit par l'agent :
1. il repère les figures dont le script a changé depuis le dernier envoi (empreinte de chaque script, gardée dans un petit fichier local) ;
2. il les fait dessiner par Blender, en arrière-plan ;
3. il assemble les boucles en WebP animé avec ffmpeg ;
4. il écrit la **fiche du colis**, `colis.json` : pour chaque fichier, la figure, la ou les cartes, la version du script (empreinte git), les options de rendu, la date, la taille, l'empreinte SHA-256 ;
5. il envoie le colis au serveur **par `scp`**, dans un dossier de quarantaine (`/home/molina/figures-arrivee/<date>/`).

**Pourquoi `scp` et pas une route du jeu** : une route qui reçoit des fichiers est une nouvelle porte d'entrée sur le serveur, à protéger et à auditer, comme les routes l'ont été le 08/12. `scp` passe par la connexion SSH que Jérôme utilise déjà. Une route viendra plus tard si l'envoi doit se faire sans PC.

**À l'arrivée**, un script du bâtisseur vérifie le colis : la fiche est complète, les empreintes correspondent, les extensions sont permises (`png`, `webp`, `mp4`, `glb`, `3mf`, `stl`), les tailles respectent le budget (§ 5). Il écrit un bilan. **Rien n'entre dans le jeu sans l'accord de Jérôme.**

## 5. Ce que le jeu reçoit

- Les fichiers acceptés vont dans `jeu-physique/public/figures/`, sur une branche, par le bâtisseur.
- **Un budget de taille**, pour que le jeu reste léger sur un téléphone : 300 Ko pour une image, 1,5 Mo pour une boucle, 2 Mo pour un modèle. Au-delà, le colis est refusé avec la raison.
- Deux composants, à écrire par le bâtisseur :
  - `Figure.svelte` : une image ou une boucle sur une carte, avec un texte alternatif et la ligne « ce qui est arrangé » ;
  - `Figure3D.svelte` : un modèle `.glb` chargé par Three.js, que l'on tourne au doigt, chargé à la demande pour ne pas alourdir les autres pages (comme MathLive).

## 6. La commande de figure

Une figure se commande avec une fiche courte, écrite par Jérôme, par le bâtisseur ou plus tard par le concepteur des îles. L'agent ne dessine rien qui n'a pas été commandé.

```markdown
## Commande : <nom court>
- Pour la carte : <clé de la carte>
- Ce qu'on doit voir : <une phrase>
- Ce qui doit être exact : <les grandeurs, les proportions, les lois>
- Ce qui peut être arrangé : <couleurs, épaisseurs, ralenti, exagération>
- Sorties : image | boucle | modèle | impression
- Source historique, si la figure reconstitue une expérience : <référence>
```

Les commandes vivent dans `blender/commandes/`. Une commande faite y reste, avec la date et le numéro de la figure.

## 7. Les tranches

| Tranche | Contenu | Qui | Arrêt pour Jérôme |
|---|---|---|---|
| B0 | **Remettre la branche à jour** : `figures-blender` part du 02/12 ; la rebaser sur `main`, relancer les 54 essais ; ajouter les essais Python à l'intégration continue (`ci-essais`) | le bâtisseur | — |
| B1 | **Voir les boucles** : Jérôme lance `tout.py -- --animation --essai` sur son PC ; l'agent lit le bilan et les durées, corrige ce qui a planté | Jérôme, puis l'agent | **oui** : Jérôme lance le rendu |
| B2 | **Le colis** : `envoyer.ps1`, la fiche du colis, l'envoi par `scp`, la quarantaine, le script de vérification et son bilan | l'agent (côté PC), le bâtisseur (côté serveur) | **oui** : Jérôme essaie le premier envoi |
| B3 | **Les premières figures dans le jeu** : `Figure.svelte`, et deux ou trois cartes choisies par Jérôme (par exemple le pendule, la liaison-ressort, le cône coupé) | le bâtisseur | **oui** : Jérôme accepte, puis mise en ligne |
| B4 | **Le premier modèle à tourner** : l'export `.glb` dans `commun/atelier.py`, `Figure3D.svelte`, sur le cône coupé | l'agent, puis le bâtisseur | **oui** |
| B5 | **Le premier objet imprimé** : le cône et le cylindre de « Trois pour remplir », en 3MF, à l'échelle, étanches | l'agent | **oui** : Jérôme imprime |
| B6 | **La définition de l'agent** dans `.claude/agents/figures-blender.md` (§ 8) et les commandes de figures | le bâtisseur | — |

## 8. La définition de l'agent, proposée

```markdown
---
name: figures-blender
description: Écrit et corrige les scripts Python des figures 3D d'Archipel science (dossier blender/), les teste sans Blender, et prépare le colis que Jérôme dessine sur son PC. À lancer sur une commande de figure nommée.
tools: Bash, Read, Write, Edit, Glob, Grep
---

Tu écris des figures 3D pour Blender, à partir d'une commande de blender/commandes/.

Tu ne travailles que dans le dossier blender/ du dépôt archipel-science, sur une branche. Tu ne
lances jamais Blender : le serveur n'a pas de carte graphique. Tu testes avec le faux Blender
(python -m unittest discover -s tests -t .) et l'aperçu (python -m tests.apercu).

Chaque figure suit la forme du kit : construire(opts) pose la scène et rend poser(u), qui place
les objets à l'instant u de la boucle, de 0 à 1 ; la fin de la boucle retombe sur son début.
Chaque script commence par ce qui est exact et ce qui est arrangé. Les lois du mouvement
viennent de commun/physique.py, et sont testées.

Pour une impression, l'objet est étanche et mesuré en millimètres. Pour un modèle .glb, tu
respectes le budget de taille. Tu ne dessines ni personnage connu, ni marque, ni œuvre protégée.

Tu ne touches à rien hors de blender/. Tu ne mets rien en ligne : le bâtisseur et Jérôme s'en
chargent.
```

## 9. Questions ouvertes, avec la réponse proposée

1. Quelle sortie d'abord ? → *Les images et les boucles (le kit les fait déjà), puis le modèle à tourner, puis l'impression.*
2. Le colis passe-t-il par `scp` ou par une route du jeu ? → *Par `scp` d'abord : aucune porte nouvelle sur le serveur.*
3. Les figures acceptées entrent-elles dans git ? → *Oui, sous le budget de taille du § 5. Si un jour elles pèsent trop, un dossier servi hors de git, avec la fiche du colis comme registre.*
4. ffmpeg est-il installé sur le PC de Jérôme ? → *À vérifier en B1 ; sinon, `winget install ffmpeg`.*
5. Quelle version de Blender ? → *5.1.1, celle qui a rendu les images du 03/12 ; le kit marche de la 3.6 à la 5.*

## 10. Règles qui ne changent pas

Celles de `ETAT-DE-LA-PLATEFORME.md` § 10 et des briefs précédents :
- rien en ligne sans l'accord de Jérôme ;
- aucune carte nouvelle : une figure illustre une carte qui existe ;
- aucun mot de passe ni clé dans le dépôt (la clé SSH de `scp` reste sur le PC de Jérôme) ;
- commentaires en français, pour un lecteur débutant ;
- dater avec `git log`.
