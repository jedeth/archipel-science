# L'agent Blender : des figures 3D écrites sur le serveur, dessinées sur le PC — 12/12/2026

**Statut :** décidé (le principe, par Jérôme) ; réalisé (B0, sur la branche `figures-blender`, non
fusionnée) ; proposé (les tranches B1 à B6, et les ajustements de Claude Code ci-dessous)
**Participants :** Jérôme (décision), Claude sur claude.ai (le document), Claude Code (la lecture)

## Le besoin

Reprendre le kit de figures 3D de la branche `figures-blender` (2 et 3/12, en pause depuis) et le
faire entrer dans le jeu. Le document : `/opt/algebre/docs/reflexion/AGENT-BLENDER.md` (rédigé sur
claude.ai après relecture du dépôt à `a86142a`, hors du dépôt pour l'instant).

## Ce qui est décidé

- **L'agent Blender est le deuxième des trois agents, après le testeur.**
- **Il écrit des scripts Python et ne dessine jamais sur le serveur** : le serveur n'a pas de carte
  graphique. Les figures sont dessinées par le Blender du PC de Jérôme (5.1.1), puis renvoyées au
  serveur. **Pourquoi** : le kit se teste déjà sans Blender (un faux Blender), et le rendu demande une
  carte graphique.
- **Aucune carte nouvelle** : une figure illustre une carte qui existe. Le gel des cartes n'est pas
  touché.
- **Rien n'entre dans le jeu sans l'accord de Jérôme** : le colis arrive en quarantaine, il est
  vérifié, puis le bâtisseur le fait entrer sur une branche.

## Ce que la lecture de Claude Code a vérifié ou ajusté (à valider par Jérôme)

- Vérifié : la branche ne touche qu'au dossier `blender/` (32 fichiers) ; elle part du 02/12
  (`212b8f4`), `main` a 424 commits de plus. Les 54 essais passent (un est sauté quand le dossier est
  copié seul : il compare les molécules à `chimiodex/donnees/molecules.yaml`, qui est sur `main`).
  Les dix-neuf cartes visées par les quinze figures existent toutes sur `main`. Three.js 0.187,
  six gravures (457 Ko), MathLive chargé à la demande : conformes au document.
- **B0 : fusionner `main` dans la branche plutôt que la rebaser.** La branche est poussée ; un rebase
  obligerait à réécrire GitHub. Sans conflit possible, la branche n'ajoutant que `blender/`. Dans
  l'intégration continue : installer Python et PyYAML (l'essai des molécules en a besoin), 36 s
  d'essais en plus.
- **Le chemin aller manque** : le document décrit le retour (le colis), pas comment les scripts
  arrivent sur le PC. Si le PC a un clone du dépôt, le script du PC commence par récupérer la branche
  (`git pull`) ; sinon, il les télécharge. C'est aussi ce qui permet l'« empreinte git » de la fiche du
  colis.
- **Une figure change aussi quand `commun/` change** : l'empreinte qui décide quoi redessiner doit
  couvrir le script, les fichiers de `commun/` et les options de rendu, pas le script seul.
- **Le format des boucles se décide sur des mesures** : 96 à 288 images en WebP animé risquent de
  dépasser 1,5 Mo ; un MP4 est en général bien plus léger et boucle sur un téléphone. B1 mesure les
  deux sur deux ou trois boucles.
- **Où se pose une figure** : les cartes visées sont de trois sortes. Les épisodes (pendule,
  liaison-ressort, cône coupé) ont déjà leurs gravures dans `CarteSouvenir.svelte`, avec leur crédit
  dans `jeu-physique/CREDITS-IMAGES.md`. Les étapes des îles et les cartes de l'océan (« Trois pour
  remplir », « Le croissant ») passent par le générateur des cartes. B3 commence par les épisodes ;
  chaque figure acceptée a sa ligne dans `CREDITS-IMAGES.md`.
- **Une clé à part pour l'envoi** : le serveur porte aussi la production d'un autre projet. Le script
  du PC n'utilise pas la clé avec laquelle Jérôme administre le serveur, mais une clé réservée au dépôt
  du colis, sans shell. À régler en B2.
- **La définition de l'agent**, comme pour le testeur : installée dans `/root/.claude/agents/`, avec
  une copie dans le dépôt. « Seulement `blender/` » reste une consigne : le bâtisseur le vérifie sur le
  diff de chaque branche de l'agent.

## Les réponses de Jérôme (12/12/2026)

- **Le PC n'a ni clone du dépôt, ni git, ni ffmpeg.** Conséquences, proposées par Claude Code :
  - **le chemin aller passe par le serveur** : le bâtisseur y prépare le dossier `blender/` à
    télécharger, avec un petit fichier qui dit de quel commit il vient ; le script du PC commence par
    le récupérer, par la même connexion SSH que l'envoi du colis (la clé à part : lire au départ,
    déposer à l'arrivée). La fiche du colis prend la version dans ce fichier, pas dans git ;
  - **ffmpeg s'installe une fois sur le PC en B1** (`winget install ffmpeg`, la réponse du § 9) :
    Blender sait écrire une vidéo seul (`--video`), mais le kit le dit peu sûr.
- **B0 tout de suite, à côté du testeur** : décidé. Fait le 12/12 : `main` fusionnée dans
  `figures-blender` (sans rebase) ; les 54 essais passent, aucun sauté (l'essai des molécules trouve
  le fichier du jeu) ; un second travail, `figures`, dans `.github/workflows/essais.yml` (Python 3.10,
  la version du serveur, et PyYAML) ; `AGENT-BLENDER.md` ajouté à la racine du dépôt. Les deux entrées
  du journal (le testeur, l'agent Blender) partent avec cette branche.

## La PR #61 (13/12/2026)

- **Poussée et ouverte le 13/12**, à la demande de Jérôme. Le travail `figures` passe sur GitHub du
  premier coup, en 26 secondes.
- **L'essai de l'appli « relecture E2, (c) » échouait au hasard sur GitHub** (4 réponses au lieu de 5),
  3 fois sur 4 (PR #60 et #61), jamais sur le serveur. Cause : quatre réponses hors ligne enregistrées
  dans une boucle tombaient parfois dans la même milliseconde ; identiques en tout (date, verdict,
  code, temps), elles n'en faisaient plus qu'une. Avec une horloge figée, l'ancienne version échoue
  de la même façon (3 au lieu de 5). **Décidé par Jérôme** : corriger l'essai, pas l'appli (un enfant
  ne répond jamais deux fois dans la même milliseconde), dans la PR #61, en commit séparé
  (`5761c7e`) : l'essai attend deux millisecondes entre deux réponses. **Pourquoi dans la même PR** :
  une seule fusion, et la PR repasse au vert.

## Questions ouvertes

- **Valider les tranches B1 à B6 et les ajustements.** — Jérôme.
- **Fusionner la PR #61.** — Jérôme.
- **Les questions du § 9 du document** : Claude Code est d'accord avec les réponses proposées.
  — Jérôme.

## Suite

- B1, quand Jérôme le dira : il installe ffmpeg et lance le rendu des boucles en brouillon sur son
  PC ; l'agent lit le bilan et les durées.
