# Le ménage des branches — 20/12/2026

**Statut :** réalisé (le 20/12 au soir ; rien à commiter : des branches supprimées)
**Participants :** Jérôme (décidé, une demande à la fois), Claude Code (fait, sur le serveur)

## Le besoin

Après la mise en ligne de la PR #100 et l'essai réussi sur son téléphone, Jérôme a demandé :
« supprime la branche installable-partout », puis « supprime manifeste-page-parent aussi », puis
« supprime aussi les autres branches déjà fusionnées », puis « pousse essai-3d sur GitHub ».

## Ce qui est fait

- **Douze branches supprimées sur GitHub**, toutes fusionnées : `installable-partout`,
  `manifeste-page-parent`, `aujourd-hui`, `ce2-au-cm`, `charges-et-p5`, `course-aux-maths`,
  `mon-album`, `parent-f1`, `pre-version-v2`, `premiere-p3`, `seance-commune`,
  `synchro-serveur-intermittent`. **Pourquoi** : leur travail est dans `main`, elles ne servaient plus.
- **Sur le serveur**, les branches locales `installable-partout`, `manifeste-page-parent` et
  `pre-version-v2`, et deux vieilles références de l'ancien dépôt `algebre`
  (`algebre/main`, `algebre/chantier-3-journal-du-jeu`), dont le dépôt n'est plus relié.
- **La vérification avant chaque suppression** : aucun commit hors de `main`, ou seulement des
  commits dont l'équivalent y est (`git cherry`) ; aucune PR ouverte sur la branche. Un seul cas
  d'équivalent : `ca4aaaa` (les chiffres des bancs de la PR #99), entré dans `main` sous `b84b376`.
- **`essai-3d` poussée sur GitHub** (`9f36d22`, les modèles moléculaires en 3D du 18/11), sans PR.
  **Pourquoi** : elle n'existait que sur le serveur ; c'est sa copie de secours. Avant de la pousser :
  huit fichiers (l'écran d'essai, `Molecule3D.svelte`, `molecules.js` et ses essais, la consigne
  `JOUR-1-ESSAI-3D.md`), ni secret ni gros fichier. Le dépôt est public : elle l'est aussi.

Sur GitHub, il reste `main` et `essai-3d`. Sur le serveur, les mêmes, plus `notes-en-attente`, une
branche locale jamais poussée qui garde cette note jusqu'à la prochaine tranche.

## Ce qui a été écarté

- **Supprimer `essai-3d`.** **Pourquoi** : elle n'est pas fusionnée, et Jérôme la garde pour plus
  tard (« non on garde essai 3d c'est pour plus tard », 15/12). Elle reste hors de tout ménage.

## À savoir

- **Le clone servi et le dossier de travail partagent leurs branches** : `/home/molina/APK_math_physique`
  (le clone servi, sur `main`) et `/home/molina/archipel-suite` (le dossier de travail) sont deux
  dossiers d'un même dépôt git (`git worktree list`). Une branche supprimée dans l'un l'est dans
  l'autre.

## Questions ouvertes

- **Que faire d'`essai-3d`** (la reprendre dans le jeu, ou la laisser comme trace) — Jérôme, quand il
  y reviendra.

## Suite

- Cette note, et celle de la mise en ligne de la PR #100, partent avec la prochaine tranche
  (pas de branche ni de PR pour des documents seuls).
