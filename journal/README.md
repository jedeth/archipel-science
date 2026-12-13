# Journal des décisions — Archipel science

Le seul fichier à lire en début de session. Une ligne par entrée, la plus récente en haut ; on
n'ouvre une entrée que si le sujet du jour la concerne. Ce journal commence le 12/12/2026. Ce qui
précède est dans `ETAT-DE-LA-PLATEFORME.md` (la carte d'entrée du dépôt), dans
`CHANTIERS-DECOUVERTE-ET-ENTRAINEMENT.md` (le plan en cours, accepté le 10/12) et dans les
registres d'exécution (`olympiade/docs/superpowers/plans/*-registre-execution.md`).

## Entrées

- **12/12/2026** — [L'agent Blender : des figures 3D écrites sur le serveur, dessinées sur le PC](2026-12-12-agent-blender.md) — décidé par Jérôme : le deuxième agent, après le testeur ; il écrit les scripts, le Blender du PC dessine (`AGENT-BLENDER.md`) ; le PC n'a ni git ni ffmpeg. Réalisé : B0, à côté du testeur (branche `figures-blender` remise à jour, ses essais sur GitHub ; PR #61, fusionnée le 13/12), et la correction de l'essai de l'appli qui échouait au hasard sur GitHub. Proposé : les tranches B1 à B6, et les ajustements de Claude Code (fusionner `main` plutôt que rebaser, le chemin aller des scripts, l'empreinte qui couvre `commun/`, le format des boucles mesuré, les épisodes d'abord, une clé à part pour l'envoi).
- **12/12/2026** — [Le testeur : un élève de 15 ans qui joue les îles avant Côme](2026-12-12-testeur-eleve.md) — décidé par Jérôme : le principe (`TESTEUR-ELEVE.md`, à la racine du dépôt depuis le 13/12) ; validés le 13/12 : les tranches T1 à T6 et les ajustements de Claude Code (appareil autorisé une fois, banc interactif, indépendance contrôlée, le distrait des îles, la boîte noire en étalonnage). Réalisé le 13/12, sur la branche locale `testeur-sac` : T1, le sac (`npm run sac`, profil `fin-de-3e` : 276 notions) ; T2, le banc (`jeu-physique/essais/testeur/banc.py`, un Chrome qui reste ouvert et que le testeur pilote commande par commande) et le dossier du testeur (`/home/molina/testeur-eleve/`, `npm run testeur`), essayés sur un serveur d'essai, puis le banc ouvert sur le site en ligne par Jérôme (appareil « Linux · Chrome ») ; T3, la définition de l'agent, qui joue dans **une séance à lui** partie de son dossier (un sous-agent recevrait `CLAUDE.md`, la reprise et la mémoire du projet : vérifié), enfermée par ses permissions et une garde, et contrôlée après coup (`lancer.py`, `controler.py`). Suite : T4, le premier passage (La boîte noire, l'appliqué).
- **12/12/2026** — [L'intégration continue fusionnée ; la semaine 2 préparée](2026-12-12-semaine-2-et-integration-continue.md) — réalisé : PR #59 fusionnée (les trois suites passent sur GitHub). Décidé : la semaine 2 de la découverte, ce sont les sept étapes de maths de seconde du 09/12. Relecture faite (`decouverte/les-sept-de-seconde.md`) ; les treize corrections et le rythme (3, 2, 2), acceptés par Jérôme, faits ; les réels, la balance et la logique gelés dans le registre. Le tout sur la branche `decouverte-semaine-2` (l'ancienne `apres-boite-noire`) : PR #60, fusionnée le 12/12, **en ligne le 13/12** (`npm ci` et build du jeu, les sept étapes rejouées). Les documents d'après sont sur la branche locale `apres-semaine-2`, devenue `testeur-sac` le 13/12. Le 13/12, les cinq branches fusionnées et leurs dossiers de travail supprimés.
- **12/12/2026** — [La découverte commence : la boîte noire](2026-12-12-la-boite-noire-lancee.md) — décidé : Côme joue « La boîte noire » cette semaine, en même temps que le pilote. Relecture de Claude (`decouverte/la-boite-noire.md`) ; les dix corrections, acceptées par Jérôme (option A pour le freinage), et la scène gelée des ateliers dans le registre (proposée par Claude, gardée par Jérôme) : PR #58, fusionnée et en ligne le 12/12. Côme peut jouer l'île. La branche `apres-e4` devient `decouverte-boite-noire`.
- **12/12/2026** — [E4 en ligne, documents à jour, comment reprendre](2026-12-12-e4-en-ligne-et-reprise.md) — réalisé. E4 est en ligne (PR #57, image `avant-e4`). Les documents et ce journal sont sur la branche locale `apres-e4` (devenue `decouverte-boite-noire` le 12/12). Prochaine étape : l'arrêt du pilote.
- **11/12/2026** — [La tranche E4 : la page du parent](2026-12-11-e4-page-du-parent.md) — réalisé : quatre états, date d'acquisition, dernier rappel, « Ma séance » sur la page ; approche A (le rejeu dans l'appli) ; M4, la chasse dit « Ce calcul… ».

## Questions ouvertes

- **Noter dans l'historique les compétences créditées par chaque réponse ?** C'est la limite d'E4 en algèbre (registre d'E4, point 1). — Jérôme.
- **La boîte noire jouée par Côme** (trois séances de trois étapes), la grille remplie, puis la validation carte par carte (`decouverte/la-boite-noire.md` § 5 et § 6). — Jérôme.
- **Les retours du pilote** : Côme joue une semaine « Ma séance » ; ce que montre la page du parent décidera de la phase 2. — Jérôme.
- **Les retours d'essai d'E2, E2 bis et E3** (compte `test`). — Jérôme.
- **La semaine 2 jouée par Côme** (les sept étapes de seconde, en ligne depuis le 13/12, après La boîte noire), la grille remplie, puis la validation (`decouverte/les-sept-de-seconde.md` § 5 et § 6). — Jérôme.
- **Supprimer l'ancien jeu** gardé dans `/home/molina/dist-jeu-avant-semaine-2`, une fois la semaine 2 jouée (les branches fusionnées et leurs dossiers sont supprimés depuis le 13/12). — Jérôme.
- **Le testeur : les questions du § 11 de `TESTEUR-ELEVE.md`** (serveur, remise à neuf avant chaque élève, rapport commité, `fin-de-4e` plus tard) : Claude Code est d'accord avec les réponses proposées. — Jérôme.
- **L'agent Blender : valider les tranches B1 à B6 et les ajustements** (`2026-12-12-agent-blender.md`). — Jérôme.
- **Relire le lot 5** (huit cartes du lycée). — Jérôme.
- **Le sort de `/opt/algebre`, l'archivage du dépôt `assistant-pedago-famille`, le nom du dossier du clone.** — Jérôme.
